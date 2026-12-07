
import assert from 'node:assert/strict';

import {
  listSchoolUsers,
  updateSchoolUser,
  setSchoolUserActive,
} from '../../server/userManagement.js';

const SCHOOL = 'sch_A';
const ADMIN = 'admin_1';
const OTHER_ADMIN = 'admin_2';
const TEACHER = 'teacher_1';

function profile(uid, role, schoolId = SCHOOL, extra = {}) {
  return {
    uid,
    fullName: uid,
    email: `${uid}@example.com`,
    role,
    schoolId,
    schoolIds: [schoolId],
    roles: { [schoolId]: [role] },
    membershipActive: { [schoolId]: true },
    active: true,
    ...extra,
  };
}

function createHarness(initialUsers = {}, options = {}) {
  const users = new Map(Object.entries(initialUsers));
  const schools = new Map(
    Object.entries(options.schools || { [SCHOOL]: { status: 'active' } }),
  );

  const auth = {
    verifyIdToken: async () => ({
      uid: ADMIN,
      schoolId: SCHOOL,
    }),
    getUser: async (uid) => ({
      uid,
      email: users.get(uid)?.email,
    }),
    getUserByEmail: async () => {
      const error = new Error('User not found');
      error.code = 'auth/user-not-found';
      throw error;
    },
    setCustomUserClaims: async () => {},
    updateUser: async () => {},
  };

  function snapshot(id, data) {
    return {
      id,
      exists: data !== undefined,
      data: () => data,
    };
  }

  function query(collection, field, operator, value) {
    return {
      get: async () => ({
        docs: [...users.entries()]
          .filter(([, item]) => {
            if (operator === 'array-contains') {
              return (item[field] || []).includes(value);
            }
            return item[field] === value;
          })
          .map(([id, item]) => snapshot(id, item)),
      }),
    };
  }

  function document(collection, id) {
    return {
      get: async () => snapshot(
        id,
        collection === 'users' ? users.get(id) : schools.get(id),
      ),
      update: async (updates) => {
        const current = users.get(id);
        if (!current) throw new Error('Document does not exist');
        users.set(id, { ...current, ...updates });
      },
      set: async (value) => {
        if (collection === 'users') users.set(id, value);
        else schools.set(id, value);
      },
      delete: async () => {
        users.delete(id);
        schools.delete(id);
      },
      collection: (name) => ({
        doc: (childId) => document(`${collection}/${id}/${name}`, childId),
      }),
    };
  }

  const db = {
    collection: (name) => ({
      doc: (id) => document(name, id),
      where: (field, operator, value) =>
        query(name, field, operator, value),
    }),
    runTransaction: async (callback) => {
      const writes = [];
      const transaction = {
        get: async (ref) => {
          if (ref && typeof ref.get === 'function') return ref.get();
          throw new Error('Unsupported transaction reference');
        },
        set: (ref, value) => writes.push(() => ref.set(value)),
        update: (ref, value) => writes.push(() => ref.update(value)),
      };

      const result = await callback(transaction);
      for (const write of writes) await write();
      return result;
    },
  };

  return {
    auth,
    db,
    users,
    schools,
    deps: { auth, db },
  };
}

const tests = [];

function test(name, fn) {
  tests.push({ name, fn });
}

test('rejects a non-admin caller', async () => {
  const h = createHarness({
    [ADMIN]: profile(ADMIN, 'teacher'),
  });

  await assert.rejects(
    listSchoolUsers('valid-token', h.deps),
    /School administrator access required/,
  );
});

test('rejects a caller whose token school differs from their live profile', async () => {
  const h = createHarness({
    [ADMIN]: profile(ADMIN, 'admin', 'sch_B'),
  });

  await assert.rejects(
    listSchoolUsers('valid-token', h.deps),
    /active school has changed/,
  );
});

test('rejects access when the school document is missing', async () => {
  const h = createHarness(
    { [ADMIN]: profile(ADMIN, 'admin') },
    { schools: {} },
  );

  await assert.rejects(
    listSchoolUsers('valid-token', h.deps),
    /school is not active/i,
  );
});

test('lists only users belonging to the administrator school', async () => {
  const h = createHarness({
    [ADMIN]: profile(ADMIN, 'admin'),
    [TEACHER]: profile(TEACHER, 'teacher'),
    outsider: profile('outsider', 'teacher', 'sch_B'),
  });

  const result = await listSchoolUsers('valid-token', h.deps);
  const ids = result.map((user) => user.id);

  assert.deepEqual(ids.sort(), [ADMIN, TEACHER].sort());
});

test('does not allow editing a user from another school', async () => {
  const h = createHarness({
    [ADMIN]: profile(ADMIN, 'admin'),
    outsider: profile('outsider', 'teacher', 'sch_B'),
  });

  await assert.rejects(
    updateSchoolUser('valid-token', 'outsider', { role: 'admin' }, h.deps),
    /does not belong to your school/,
  );
});

test('prevents demoting the last active administrator', async () => {
  const h = createHarness({
    [ADMIN]: profile(ADMIN, 'admin'),
    [TEACHER]: profile(TEACHER, 'teacher'),
  });

  await assert.rejects(
    updateSchoolUser('valid-token', ADMIN, { role: 'teacher' }, h.deps),
    /last active school administrator/,
  );
});

test('prevents deactivating the last active administrator', async () => {
  const h = createHarness({
    [ADMIN]: profile(ADMIN, 'admin'),
    [TEACHER]: profile(TEACHER, 'teacher'),
  });

  await assert.rejects(
    setSchoolUserActive('valid-token', ADMIN, false, h.deps),
    /last active school administrator/,
  );
});

test('allows demoting an administrator when another active administrator exists', async () => {
  const h = createHarness({
    [ADMIN]: profile(ADMIN, 'admin'),
    [OTHER_ADMIN]: profile(OTHER_ADMIN, 'admin'),
  });

  const result = await updateSchoolUser(
    'valid-token',
    ADMIN,
    { role: 'teacher' },
    h.deps,
  );

  assert.equal(result.role, 'teacher');
  assert.equal(h.users.get(ADMIN).roles[SCHOOL][0], 'teacher');
});

test('allows deactivating an administrator when another active administrator exists', async () => {
  const h = createHarness({
    [ADMIN]: profile(ADMIN, 'admin'),
    [OTHER_ADMIN]: profile(OTHER_ADMIN, 'admin'),
  });

  const result = await setSchoolUserActive(
    'valid-token',
    ADMIN,
    false,
    h.deps,
  );

  assert.equal(result.active, false);
  assert.equal(h.users.get(ADMIN).membershipActive[SCHOOL], false);
});

let passed = 0;
let failed = 0;

console.log('\nUser Management Security Tests\n==============================\n');

for (const item of tests) {
  try {
    await item.fn();
    passed += 1;
    console.log(`  PASS: ${item.name}`);
  } catch (error) {
    failed += 1;
    console.error(`  FAIL: ${item.name}\n       ${error.stack || error.message}`);
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
