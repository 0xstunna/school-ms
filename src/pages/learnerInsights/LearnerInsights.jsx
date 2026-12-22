import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { getConfig } from '../../db/configService.js';
import { getStudents } from '../../db/studentService.js';
import { getLearnerLongitudinalInsights } from '../../services/learnerInsightsService.js';
import { TERMS } from '../../utils/constants.js';
import { generateAcademicYears } from '../../utils/grading.js';
import { Card, LoadingScreen, PageHeader } from '../../components/common/Badge.jsx';
import { Select } from '../../components/common/Input.jsx';

const LearnerInsights = () => {
  const { activeSchoolId } = useAuth();
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState(null);
  const [error, setError] = useState('');
  const yearOptions = useMemo(() => generateAcademicYears(), []);

  useEffect(() => {
    if (!activeSchoolId) return;
    let cancelled = false;
    (async () => {
      try {
        const [config, studentRows] = await Promise.all([
          getConfig(activeSchoolId),
          getStudents({ schoolId: activeSchoolId, status: 'active' }),
        ]);
        if (cancelled) return;
        setAcademicYear(config?.academicYear || yearOptions[0] || '');
        setStudents(studentRows);
        setStudentId(studentRows[0]?.id || '');
      } catch (loadError) {
        if (!cancelled) setError(loadError.message || 'Failed to load learner insights.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [activeSchoolId, yearOptions]);

  useEffect(() => {
    if (!activeSchoolId || !studentId || !academicYear) {
      setInsights(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const result = await getLearnerLongitudinalInsights({
          schoolId: activeSchoolId,
          studentId,
          academicYear,
          terms: TERMS,
        });
        if (!cancelled) setInsights(result);
      } catch (loadError) {
        if (!cancelled) setError(loadError.message || 'Failed to load learner insights.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [activeSchoolId, studentId, academicYear]);

  if (loading) return <LoadingScreen message="Loading learner insights…" />;

  const missingCount = insights?.periods.reduce(
    (total, period) => total + period.missingAssessments.length,
    0,
  ) || 0;

  return (
    <div className="space-y-5 animate-fade-in max-w-6xl">
      <PageHeader
        title="Learner Insights"
        subtitle="Longitudinal academic records and assessment coverage"
        icon={TrendingUp}
      />

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Learner"
            value={studentId}
            onChange={(event) => setStudentId(event.target.value)}
            placeholder="Select learner"
          >
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.fullName}{student.schoolpayCode ? ` — ${student.schoolpayCode}` : ''}
              </option>
            ))}
          </Select>
          <Select
            label="Academic Year"
            value={academicYear}
            onChange={(event) => setAcademicYear(event.target.value)}
          >
            {yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
          </Select>
        </div>
      </Card>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      )}

      {insights && (
        <>
          <Card>
            <h2 className="font-semibold text-slate-800 mb-4">Subject Performance Across Terms</h2>
            {insights.longitudinalSubjects.length === 0 ? (
              <p className="text-sm text-slate-500">No assessment records found for this learner in the selected year.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left py-2 px-3">Subject</th>
                      {TERMS.map((term) => <th key={term} className="text-right py-2 px-3">{term}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {insights.longitudinalSubjects.map((subject) => (
                      <tr key={subject.subjectName} className="border-b border-slate-50">
                        <td className="py-3 px-3 font-medium text-slate-800">{subject.subjectName}</td>
                        {subject.periods.map((period) => (
                          <td key={period.term} className="py-3 px-3 text-right">
                            {period.averagePercentage === null
                              ? '—'
                              : `${period.averagePercentage}% (${period.assessmentCount} assessed)`}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
              <div>
                <h2 className="font-semibold text-slate-800">Missing Assessments</h2>
                <p className="text-sm text-slate-500 mt-1">
                  {missingCount === 0
                    ? 'No missing assessments identified across the selected terms.'
                    : `${missingCount} assessment record${missingCount === 1 ? '' : 's'} missing for this learner.`}
                </p>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default LearnerInsights;
