import { safeGet, setDocument, deleteDocument, generateId, db } from './firebase.js';
import { collection, query, where, getDocs } from 'firebase/firestore';

const COL_PAYROLL  = 'payroll';
const COL_EXPENSES = 'expenses';

async function listOwned(col, schoolId, extraFilters = []) {
  if (!schoolId) {
    throw new Error('schoolId is required to read finance records.');
  }

  const snap = await getDocs(
    query(
      collection(db, col),
      where('schoolId', '==', schoolId),
      ...extraFilters
    )
  );

  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function getOwned(col, id, schoolId) {
  if (!schoolId) {
    throw new Error('schoolId is required to access a finance record.');
  }

  const record = await safeGet(col, id);

  if (!record || record.schoolId !== schoolId) {
    throw new Error('Finance record not found in the active school.');
  }

  return record;
}

export const getPayrollEntries = async (filters = {}) => {
  const { schoolId } = filters;
  let results = await listOwned(COL_PAYROLL, schoolId);
  if (filters.staffId)      results = results.filter((p) => p.staffId      === filters.staffId);
  if (filters.academicYear) results = results.filter((p) => p.academicYear === filters.academicYear);
  if (filters.term)         results = results.filter((p) => p.term         === filters.term);
  return results.sort((a, b) => b.paymentDate?.localeCompare(a.paymentDate || '') || 0);
};

export const recordPayroll = async (data, recordedBy) => {
  if (!data.schoolId) {
    throw new Error('schoolId is required to record payroll.');
  }

  const basic      = Number(data.basicSalary) || 0;
  const allowances = Number(data.allowances)  || 0;
  const deductions = Number(data.deductions)  || 0;
  const today      = new Date().toISOString().split('T')[0];
  const id         = generateId('payroll');

  const docData = {
    type:          'payroll_entry',
    schoolId:      data.schoolId,            // tenant identity — immutable
    staffId:       data.staffId,
    staffName:     data.staffName     || '',
    academicYear:  data.academicYear,
    term:          data.term,
    month:         data.month,
    basicSalary:   basic,
    allowances,
    deductions,
    netSalary:     basic + allowances - deductions,
    paymentDate:   data.paymentDate   || today,
    paymentMethod: data.paymentMethod || 'Cash',
    notes:         data.notes         || '',
    recordedBy,
  };

  await setDocument(COL_PAYROLL, id, docData);
  return { id, ...docData };
};

export const getPayrollTotal = async (academicYear, term, schoolId) => {
  const entries = await getPayrollEntries({ schoolId, academicYear, term });
  return entries.reduce((s, e) => s + e.netSalary, 0);
};

export const getExpenses = async (filters = {}) => {
  const { schoolId } = filters;
  let results = await listOwned(COL_EXPENSES, schoolId);
  if (filters.academicYear) results = results.filter((e) => e.academicYear === filters.academicYear);
  if (filters.term)         results = results.filter((e) => e.term         === filters.term);
  if (filters.category)     results = results.filter((e) => e.category     === filters.category);
  return results.sort((a, b) => b.date?.localeCompare(a.date || '') || 0);
};

export const recordExpense = async (data, recordedBy) => {
  if (!data.schoolId) {
    throw new Error('schoolId is required to record an expense.');
  }

  const today   = new Date().toISOString().split('T')[0];
  const id      = generateId('expense');
  const docData = {
    type:         'expense',
    schoolId:     data.schoolId,             // tenant identity — immutable
    category:     data.category,
    description:  data.description.trim(),
    amount:       Number(data.amount),
    date:         data.date         || today,
    academicYear: data.academicYear,
    term:         data.term,
    notes:        data.notes        || '',
    recordedBy,
  };
  await setDocument(COL_EXPENSES, id, docData);
  return { id, ...docData };
};

export const deleteExpense = async (id, schoolId) => {
  await getOwned(COL_EXPENSES, id, schoolId);
  return deleteDocument(COL_EXPENSES, id);
};

export const getExpenseTotal = async (academicYear, term, schoolId) => {
  const expenses = await getExpenses({ schoolId, academicYear, term });
  return expenses.reduce((s, e) => s + e.amount, 0);
};
