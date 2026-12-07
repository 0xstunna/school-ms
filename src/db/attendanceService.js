import { setDocument, db } from './firebase.js';
import { collection, query, where, getDocs } from 'firebase/firestore';

const COL = 'attendance';

// New sessions use a school-scoped ID; migrated sessions keep the legacy
// deterministic ID (they are updated in place).
const scopedSessionId = (schoolId, date, classStream) =>
  `att_${schoolId}_${date}_${classStream}`;

async function findSession(date, classStream, schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to access attendance.');
  }

  const snap = await getDocs(
    query(
      collection(db, COL),
      where('schoolId', '==', schoolId),
      where('date', '==', date),
      where('classStream', '==', classStream)
    )
  );

  const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  docs.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  return docs[0] || null;
}

export const getAttendanceSession = async (date, classStream, schoolId) =>
  findSession(date, classStream, schoolId);

export const saveAttendanceSession = async (date, classStream, records, markedBy, config = {}) => {
  const { schoolId } = config;
  if (!schoolId) {
    throw new Error('schoolId is required to save attendance.');
  }

  const existing = await findSession(date, classStream, schoolId);
  const id = existing ? existing.id : scopedSessionId(schoolId, date, classStream);
  const now = new Date().toISOString();

  const docData = {
    type:         'attendance_session',
    schoolId,                               // tenant identity — immutable
    date,
    classStream,
    academicYear: config.academicYear || '',
    term:         config.term         || '',
    records,   // [{ studentId, studentName, status }]
    markedBy,
    ...(existing ? {} : { createdAt: now }),
    updatedAt: now,
  };
  await setDocument(COL, id, docData);
  return { id, ...docData };
};

export const getAttendanceForStudent = async (studentId, schoolId) => {
  if (!schoolId) {
    throw new Error('schoolId is required to read attendance.');
  }

  const snap = await getDocs(
    query(collection(db, COL), where('schoolId', '==', schoolId))
  );

  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .flatMap((session) => {
      const record = session.records?.find((r) => r.studentId === studentId);
      return record ? [{ date: session.date, classStream: session.classStream, status: record.status }] : [];
    })
    .sort((a, b) => b.date?.localeCompare(a.date || '') || 0);
};

export const getTodayStats = async (date, schoolId) => {
  if (!schoolId) {
    throw new Error('schoolId is required to read attendance.');
  }

  const snap = await getDocs(
    query(
      collection(db, COL),
      where('schoolId', '==', schoolId),
      where('date', '==', date)
    )
  );

  const sessions = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  let present = 0, absent = 0, late = 0;
  sessions.forEach((s) => s.records?.forEach((r) => {
    if (r.status === 'present') present++;
    else if (r.status === 'absent') absent++;
    else if (r.status === 'late') late++;
  }));
  return { present, absent, late, sessions: sessions.length };
};
