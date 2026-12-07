import { setDocument, generateId, db } from './firebase.js';
import { collection, query, where, getDocs } from 'firebase/firestore';

const COL_STRUCTURES = 'fee_structures';
const COL_PAYMENTS   = 'fee_payments';

async function listOwned(col, schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to read fee records.');
  }

  const snap = await getDocs(
    query(collection(db, col), where('schoolId', '==', schoolId))
  );

  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Find an existing structure for this school/class/year/term, whether it was
// created with the legacy ID convention or the newer school-scoped ID.
async function findStructure(schoolId, classLevel, academicYear, term) {
  const all = await listOwned(COL_STRUCTURES, schoolId);
  return all.find(
    (f) =>
      f.classLevel === classLevel &&
      f.academicYear === academicYear &&
      f.term === term
  ) || null;
}

// ── Fee Structures ────────────────────────────────────────────────────────────

export const getFeeStructures = async (filters = {}) => {
  const { schoolId } = filters;
  let results = await listOwned(COL_STRUCTURES, schoolId);
  if (filters.classLevel)   results = results.filter((f) => f.classLevel   === filters.classLevel);
  if (filters.academicYear) results = results.filter((f) => f.academicYear === filters.academicYear);
  if (filters.term)         results = results.filter((f) => f.term         === filters.term);
  return results;
};

export const upsertFeeStructure = async (data) => {
  if (!data.schoolId) {
    throw new Error('schoolId is required to save a fee structure.');
  }

  const existing = await findStructure(
    data.schoolId,
    data.classLevel,
    data.academicYear,
    data.term
  );

  // Deterministic ID: one structure per school per class per term per year.
  // Reuse an existing (possibly legacy-ID) document so old data is updated in
  // place rather than duplicated.
  const id = existing
    ? existing.id
    : `feestructure_${data.schoolId}_${data.classLevel}_${data.academicYear.replace('/', '-')}_${data.term.replace(' ', '')}`;

  const items       = data.items || [];
  const totalAmount = items.reduce((s, i) => s + Number(i.amount), 0);

  const docData = {
    type:         'fee_structure',
    schoolId:     data.schoolId,             // tenant identity — immutable
    classLevel:   data.classLevel,
    academicYear: data.academicYear,
    term:         data.term,
    items,
    totalAmount,
  };

  await setDocument(COL_STRUCTURES, id, docData);
  return { id, ...docData };
};

// ── Fee Payments ──────────────────────────────────────────────────────────────

export const getFeePayments = async (filters = {}) => {
  const { schoolId } = filters;
  let results = await listOwned(COL_PAYMENTS, schoolId);
  if (filters.studentId)    results = results.filter((p) => p.studentId    === filters.studentId);
  if (filters.academicYear) results = results.filter((p) => p.academicYear === filters.academicYear);
  if (filters.term)         results = results.filter((p) => p.term         === filters.term);
  return results.sort((a, b) => b.paymentDate?.localeCompare(a.paymentDate || '') || 0);
};

export const recordPayment = async (data, recordedBy) => {
  if (!data.schoolId) {
    throw new Error('schoolId is required to record a payment.');
  }

  // Receipt numbers are sequential per school, not globally.
  const all           = await listOwned(COL_PAYMENTS, data.schoolId);
  const receiptNumber = `RCP${String(all.length + 1).padStart(5, '0')}`;
  const today         = new Date().toISOString().split('T')[0];
  const id            = generateId('feepayment');

  const docData = {
    type:          'fee_payment',
    schoolId:      data.schoolId,            // tenant identity — immutable
    studentId:     data.studentId,
    academicYear:  data.academicYear,
    term:          data.term,
    amountPaid:    Number(data.amountPaid),
    receiptNumber,
    paymentMethod: data.paymentMethod || 'Cash',
    paidBy:        data.paidBy        || '',
    notes:         data.notes         || '',
    paymentDate:   data.paymentDate   || today,
    recordedBy,
  };

  await setDocument(COL_PAYMENTS, id, docData);
  return { id, ...docData };
};

export const getStudentBalance = async (studentId, classLevel, academicYear, term, schoolId) => {
  if (!schoolId) {
    throw new Error('schoolId is required to read a student balance.');
  }

  const [structures, payments] = await Promise.all([
    getFeeStructures({ schoolId, classLevel, academicYear, term }),
    getFeePayments({ schoolId, studentId, academicYear, term }),
  ]);
  const totalDue  = structures[0]?.totalAmount || 0;
  const totalPaid = payments.reduce((s, p) => s + p.amountPaid, 0);
  return { totalDue, totalPaid, balance: totalDue - totalPaid };
};

export const getTermFeeCollection = async (academicYear, term, schoolId) => {
  const payments = await getFeePayments({ schoolId, academicYear, term });
  return payments.reduce((s, p) => s + p.amountPaid, 0);
};
