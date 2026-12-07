import { safeGet, setDocument, updateDocument, deleteDocument, generateId, db } from './firebase.js';
import { collection, query, where, getDocs } from 'firebase/firestore';

const COL = 'staff';

async function listOwnedStaff(schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to read staff.');
  }

  const snap = await getDocs(
    query(collection(db, COL), where('schoolId', '==', schoolId))
  );

  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function getOwnedStaff(id, schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to access a staff member.');
  }

  const staff = await safeGet(COL, id);

  if (!staff || staff.schoolId !== schoolId) {
    throw new Error('Staff member not found in the active school.');
  }

  return staff;
}

export const getStaff = async (filters = {}) => {
  const { schoolId } = filters;
  let results = await listOwnedStaff(schoolId);
  if (filters.status) results = results.filter((s) => s.status === filters.status);
  if (filters.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(
      (s) => s.fullName?.toLowerCase().includes(q) || s.staffNumber?.toLowerCase().includes(q)
    );
  }
  return results.sort((a, b) => a.fullName?.localeCompare(b.fullName || '') || 0);
};

export const getStaffById = async (id, schoolId) => {
  if (!schoolId) {
    throw new Error('schoolId is required to access a staff member.');
  }

  const staff = await safeGet(COL, id);

  if (!staff || staff.schoolId !== schoolId) {
    return null;
  }

  return staff;
};

export const createStaff = async (data) => {
  if (!data.schoolId) {
    throw new Error('schoolId is required to create a staff member.');
  }

  const existing = await listOwnedStaff(data.schoolId);
  const staffNumber =
    data.staffNumber?.trim() || `STF${String(existing.length + 1).padStart(3, '0')}`;

  if (existing.some((s) => s.staffNumber === staffNumber))
    throw new Error('Staff number already exists.');

  const id      = generateId('staff');
  const today   = new Date().toISOString().split('T')[0];
  const docData = {
    type:       'staff',
    schoolId:   data.schoolId,             // tenant identity — immutable
    staffNumber,
    fullName:   data.fullName.trim(),
    email:      data.email      || '',
    phone:      data.phone      || '',
    position:   data.position   || 'Teacher',
    department: data.department || '',
    salary:     Number(data.salary) || 0,
    userId:     data.userId     || null,
    status:     'active',
    joinDate:   data.joinDate   || today,
    notes:      data.notes      || '',
  };

  await setDocument(COL, id, docData);
  return { id, ...docData };
};

export const updateStaff = async (id, updates, schoolId) => {
  await getOwnedStaff(id, schoolId);

  // schoolId is immutable and must not be changed through an update payload.
  const { schoolId: _ignored, ...safeUpdates } = updates || {};
  await updateDocument(COL, id, safeUpdates);
  return safeGet(COL, id);
};

export const deleteStaff = async (id, schoolId) => {
  await getOwnedStaff(id, schoolId);
  return deleteDocument(COL, id);
};

export const getStaffCount = async (schoolId) => {
  const all = await listOwnedStaff(schoolId);
  return all.filter((s) => s.status === 'active').length;
};
