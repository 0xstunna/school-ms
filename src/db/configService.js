import { safeGet, setDocument, updateDocument } from './firebase.js';

// ─────────────────────────────────────────────────────────────────────────────
// PER-SCHOOL CONFIGURATION
//
// Config is school-scoped: `schools/{schoolId}/config/{setup|app_config}`.
// Each school has independent setup status, school profile, academic year, and
// term. A school MUST read and write its own configuration.
//
// The top-level `config/` singleton fallback for CONFIG VALUES
// (getConfig / getGradingSettings) has been REMOVED. Silent fallback to
// another school's top-level configuration was a tenant-isolation risk: a
// school whose per-school config was missing would read a different school's
// settings. Missing school configuration now returns an explicit unconfigured
// state instead.
//
// `isSetupComplete` must always receive a schoolId. Cold boot resolves to Login;
// school onboarding is an explicit registration action rather than a global
// platform bootstrap state. Existing top-level `config/{doc}` documents are
// preserved for migration but are never read as configuration fallbacks.
// ─────────────────────────────────────────────────────────────────────────────

const COL_SCHOOLS  = 'schools';
const DOC_SETUP    = 'setup';
const DOC_APP_CFG  = 'app_config';

/** Per-school config subcollection path: schools/{schoolId}/config */
function schoolConfigPath(schoolId) {
  return `${COL_SCHOOLS}/${schoolId}/config`;
}

// ─────────────────────────────────────────────────────────────────────────────
// READ — per-school only. Missing configuration returns an explicit
// unconfigured state (null / false) rather than falling back to another
// school's top-level configuration.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns true only when the given school's per-school setup doc exists and
 * marks setup complete. It never consults a global setup flag.
 */
export const isSetupComplete = async (schoolId) => {
  if (!schoolId) throw new Error('schoolId is required to read setup status.');
  const setup = await safeGet(schoolConfigPath(schoolId), DOC_SETUP);
  return setup?.setupComplete === true;
};

/**
 * Returns the school's per-school app_config document, or null when the
 * school is not yet configured. Never falls back to top-level config/app_config.
 * Callers must handle the null (unconfigured) state explicitly.
 */
export const getConfig = async (schoolId) => {
  if (!schoolId) return null;
  const cfg = await safeGet(schoolConfigPath(schoolId), DOC_APP_CFG);
  return cfg || null;
};

// ─────────────────────────────────────────────────────────────────────────────
// WRITE — createConfig / updateConfig write to the per-school config doc.
// ─────────────────────────────────────────────────────────────────────────────

export const createConfig = async (schoolId, data) => {
  if (!schoolId) throw new Error('schoolId is required to create config.');
  const now = new Date().toISOString();
  const configData = {
    type:          'config',
    schoolId,
    schoolName:    data.schoolName,
    schoolMotto:   data.schoolMotto   || '',
    schoolAddress: data.schoolAddress || '',
    schoolPhone:   data.schoolPhone   || '',
    schoolEmail:   data.schoolEmail   || '',
    academicYear:  data.academicYear,
    currentTerm:   data.currentTerm,
    createdAt:     now,
    updatedAt:     now,
  };
  return await setDocument(schoolConfigPath(schoolId), DOC_APP_CFG, configData);
};

export const updateConfig = async (schoolId, data) => {
  if (!schoolId) throw new Error('schoolId is required to update config.');
  const updates = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await updateDocument(schoolConfigPath(schoolId), DOC_APP_CFG, updates);
  return await safeGet(schoolConfigPath(schoolId), DOC_APP_CFG);
};
