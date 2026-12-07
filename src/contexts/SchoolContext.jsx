/**
 * SCHOOL CONTEXT
 * ==============
 *
 * Centralizes school profile (config/app_config) and grading settings
 * (config/grading_settings) so components don't need to fetch from Firestore
 * on every render. Uses Firestore persistent local cache after initial load.
 *
 * Context values:
 *   - schoolName    — from config/app_config
 *   - schoolMotto   — from config/app_config
 *   - schoolAddress — from config/app_config
 *   - academicYear  — from config/app_config
 *   - currentTerm   — from config/app_config
 *   - caWeight      — from config/grading_settings (NLSC CA weight)
 *   - examWeight    — from config/grading_settings (NLSC exam weight)
 *   - gradeBands    — from config/grading_settings (NLSC grade A–E bands)
 *   - certificateRule — from config/grading_settings (min subjects at D+)
 *   - gradingMode   — 'LEGACY' | 'NLSC' (from class config or year-based rule)
 *   - isLoading     — true while initial data is being fetched
 *
 * Behaviour:
 *   - On first render, fetches both config documents in parallel.
 *   - Values are cached in Firestore's persistent local cache (IndexedDB).
 *   - Subsequent renders read from context, no extra network calls.
 *   - Falls back to defaults if documents don't exist yet (e.g. fresh DB).
 */

import React, { useState, useEffect } from 'react';
import { getConfig } from '../db/configService.js';
import { getGradingSettings } from '../db/gradingSettingsService.js';
import { useAuth } from '../contexts/AuthContext.jsx';

// Default school profile values (fallback when Firestore docs don't exist yet)
const DEFAULT_SCHOOL = {
  schoolName:    '',
  schoolMotto:   '',
  schoolAddress: '',
  academicYear: new Date().getFullYear().toString(),
  currentTerm:   'Term 1',
};

// Default grading settings values (matching the defaults from gradingSettingsService.js)
const DEFAULT_GRADING = {
  caWeight:        0.2,
  examWeight:      0.8,
  certificateRule: { minSubjectsAtDOrAbove: 1 },
  gradeBands:      [
    { letter: 'A', min: 80, descriptor: 'exceptional', note: 'VERIFY WITH UNEB' },
    { letter: 'B', min: 65, descriptor: 'outstanding', note: 'VERIFY WITH UNEB' },
    { letter: 'C', min: 50, descriptor: 'satisfactory', note: 'VERIFY WITH UNEB' },
    { letter: 'D', min: 35, descriptor: 'basic', note: 'VERIFY WITH UNEB' },
    { letter: 'E', min: 0,  descriptor: 'elementary', note: 'VERIFY WITH UNEB' },
  ],
};

// ---------- Context creation ----------

export const SchoolContext = React.createContext({
  school:        DEFAULT_SCHOOL,
  grading:       DEFAULT_GRADING,
  isLoading:     true,
  reload:        () => {}, // no-op by default; App.jsx will override
});

// ---------- SchoolContext Provider ----------

export const SchoolProvider = ({ children }) => {
  const { activeSchoolId } = useAuth();
  const [school, setSchool] = useState(DEFAULT_SCHOOL);
  const [grading, setGrading] = useState(DEFAULT_GRADING);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false; // protect against setState unmount

    // Fetch both documents in parallel, scoped to the active school
    Promise.all([
      getConfig(activeSchoolId).then((cfg) => {
        if (!ignore) {
          setSchool({
            schoolName:    cfg?.schoolName    || DEFAULT_SCHOOL.schoolName,
            schoolMotto:   cfg?.schoolMotto   || DEFAULT_SCHOOL.schoolMotto,
            schoolAddress: cfg?.schoolAddress || DEFAULT_SCHOOL.schoolAddress,
            academicYear:  cfg?.academicYear  || DEFAULT_SCHOOL.academicYear,
            currentTerm:   cfg?.currentTerm   || DEFAULT_SCHOOL.currentTerm,
          });
        }
      }),

      getGradingSettings(activeSchoolId).then((gs) => {
        if (!ignore) {
          setGrading({
            caWeight:        gs?.caWeight        !== undefined ? Number(gs?.caWeight)        : DEFAULT_GRADING.caWeight,
            examWeight:      gs?.examWeight      !== undefined ? Number(gs?.examWeight)      : DEFAULT_GRADING.examWeight,
            certificateRule: gs?.certificateRule || DEFAULT_GRADING.certificateRule,
            gradeBands:      gs?.gradeBands      ? [...gs.gradeBands]                      : [...DEFAULT_GRADING.gradeBands],
          });
        }
      }),
    ]).catch((err) => {
      // Firestore not ready yet — keep defaults; the error is logged in App.jsx init.
      if (!ignore) {
        console.error('[SchoolContext] Firestore fetch failed, using defaults:', err);
      }
    });

    return () => { ignore = true; };
  }, [activeSchoolId]);

  // Provide the context value
  return (
    <SchoolContext.Provider
      value={{
        school,
        grading,
        isLoading,
        // reload triggers a refetch (useful after admin changes settings)
        reload: async () => {
          const cfg = await getConfig(activeSchoolId);
          const gs  = await getGradingSettings(activeSchoolId);
          setSchool({
            schoolName:    cfg?.schoolName    || DEFAULT_SCHOOL.schoolName,
            schoolMotto:   cfg?.schoolMotto   || DEFAULT_SCHOOL.schoolMotto,
            schoolAddress: cfg?.schoolAddress || DEFAULT_SCHOOL.schoolAddress,
            academicYear:  cfg?.academicYear  || DEFAULT_SCHOOL.academicYear,
            currentTerm:   cfg?.currentTerm   || DEFAULT_SCHOOL.currentTerm,
          });
          setGrading({
            caWeight:        gs?.caWeight        !== undefined ? Number(gs?.caWeight)        : DEFAULT_GRADING.caWeight,
            examWeight:      gs?.examWeight      !== undefined ? Number(gs?.examWeight)      : DEFAULT_GRADING.examWeight,
            certificateRule: gs?.certificateRule || DEFAULT_GRADING.certificateRule,
            gradeBands:      gs?.gradeBands      ? [...gs.gradeBands]                      : [...DEFAULT_GRADING.gradeBands],
          });
        },
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};