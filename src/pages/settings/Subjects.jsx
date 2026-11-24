import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, BookMarked } from 'lucide-react';
import { getSubjects, createSubject, updateSubject, deleteSubject } from '../../db/subjectService.js';
import { CLASSES } from '../../utils/constants.js';
import Button from '../../components/common/Button.jsx';
import Modal, { ConfirmModal } from '../../components/common/Modal.jsx';
import { Input, FormRow } from '../../components/common/Input.jsx';
import { EmptyState, PageHeader, Card, Badge, LoadingScreen } from '../../components/common/Badge.jsx';

const EMPTY = { name: '', code: '', level: 'UCE', category: 'compulsory', applicableClasses: [], outOf: '100', papers: [] };

const SubjectModal = ({ open, onClose, onSave, existing }) => {
  const isEdit = !!existing;
  const [form, setForm] = useState(() =>
    existing
      ? {
          ...EMPTY,
          name: existing.name,
          code: existing.code,
          level: existing.level || 'UCE',
          category: existing.category || 'compulsory',
          applicableClasses: existing.applicableClasses || [],
          outOf: String(existing.outOf || 100),
          papers: existing.papers || [],
        }
      : EMPTY
  );
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(existing ? { ...EMPTY, ...existing, outOf: String(existing.outOf || 100) } : EMPTY);
      setError('');
    }
  }, [open, existing]);

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const toggleClass = (cls) => {
    setForm((p) => ({
      ...p,
      applicableClasses: p.applicableClasses.includes(cls)
        ? p.applicableClasses.filter((c) => c !== cls)
        : [...p.applicableClasses, cls],
    }));
  };

  const toggleAll = () => {
    setForm((p) => ({
      ...p,
      applicableClasses: p.applicableClasses.length === CLASSES.length ? [] : [...CLASSES],
    }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Subject name is required.'); return; }
    if (form.applicableClasses.length === 0) { setError('Select at least one class.'); return; }
    if (form.level === 'UCE' && form.papers && form.papers.length > 0) { setError('UCE subjects must not have papers.'); return; }
    if (form.level === 'UACE' && !form.papers) { setError('UACE subjects must have at least one paper.'); return; }
    if (form.level === 'UACE' && form.papers && form.papers.some((p) => !p.number)) { setError('All UACE papers must have a paper number.'); return; }
    setLoading(true);
    try {
      await onSave({ ...form, outOf: Number(form.outOf) || 100 });
      onClose();
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <Modal open={open} onClose={onClose} size="sm"
      title={isEdit ? 'Edit Subject' : 'Add Subject'}
    >
      <div className="space-y-4">
        <FormRow>
          <Input label="Subject Name" required placeholder="e.g. Mathematics" value={form.name} onChange={set('name')} />
          <Input label="Subject Code" placeholder="e.g. 0123" value={form.code} onChange={set('code')} />
        </FormRow>
        <FormRow>
          <Input label="Marks Out Of" type="number" value={form.outOf} onChange={set('outOf')} hint="Maximum marks (default 100)" />
          <Select label="Subject Level" value={form.level} onChange={set('level')}>
            <option value="UCE">UCE (S1–S4, Lower Secondary / NLSC)</option>
            <option value="UACE">UACE (S5–S6, Advanced Level)</option>
          </Select>
        </FormRow>

        {form.level === 'UACE' && (
          <FormRow>
            <Select label="Category" value={form.category} onChange={set('category')}>
              <option value="compulsory">Compulsory</option>
              <option value="optional">Optional</option>
              <option value="principal">Principal</option>
              <option value="subsidiary">Subsidiary</option>
            </Select>
          </FormRow>
        )}

        {form.level === 'UCE' ? (
          <div><p className="text-sm text-slate-500">UCE subjects have no paper-level fields; grading is via CA/exam (NLSC) or aggregated marks (LEGACY).</p></div>
        ) : (
          <div><p className="text-sm text-slate-500">UACE subjects require paper definitions. Each paper contributes to the final subject score via the configured weight.</p></div>
        )}

        <FormRow>
          <Input label="Applicable Classes" required placeholder="e.g. S1, S2, S3, S4" value={form.applicableClasses.join(', ')} onChange={(e) => { const selected = e.target.value.split(',').map(s => s.trim()).filter(s => s); setForm((p) => ({ ...p, applicableClasses: selected })); }} />
        </FormRow>
      </div>

      {form.level === 'UACE' && (
        <div>
          <h4>Paper Definitions</h4>
          <p>Add one paper per line. Each paper needs: number, code, name, maxMark, weight (0-1), practical flag.</p>
          <div>
            {form.papers.map((paper, idx) => (
              <div key={idx} className="p-3 border rounded bg-slate-50">
                <div className="flex items-center gap-2">
                  <Input label="Number" type="number" value={paper.number} onChange={(e) => setForm((p) => { const papers = [...p.papers]; papers[idx] = { ...papers[idx], number: Number(e.target.value) }; return { ...p, papers }; })} />&nbsp;
                  <Input label="Code" type="text" value={paper.code} onChange={(e) => setForm((p) => { const papers = [...p.papers]; papers[idx] = { ...papers[idx], code: e.target.value }; return { ...p, papers }; })} />&nbsp;
                  <Input label="Name" type="text" value={paper.name} onChange={(e) => setForm((p) => { const papers = [...p.papers]; papers[idx] = { ...papers[idx], name: e.target.value }; return { ...p, papers }; })} />&nbsp;
                  <Input label="Max Mark" type="number" value={paper.maxMark} onChange={(e) => setForm((p) => { const papers = [...p.papers]; papers[idx] = { ...papers[idx], maxMark: Number(e.target.value) }; return { ...p, papers }; })} />&nbsp;
                  <Input label="Weight" type="number" step="0.01" value={paper.weight} onChange={(e) => setForm((p) => { const papers = [...p.papers]; papers[idx] = { ...papers[idx], weight: Number(e.target.value) }; return { ...p, papers }; })} />&nbsp;
                  <Input type="checkbox" checked={paper.practical} onChange={(e) => setForm((p) => { const papers = [...p.papers]; papers[idx] = { ...papers[idx], practical: e.target.checked }; return { ...p, papers }; })} />&nbsp;Practical
                  <button className="text-xs text-red-500 hover:text-red-700 ml-2" onClick={() => { const papers = [...p.papers]; papers.splice(idx, 1); setForm({ ...p, papers }); }}>Remove</button>
                </div>
              </div>
            ))}
            <button className="mt-2 text-sm text-navy-600 hover:text-navy-800" onClick={() => setForm((p) => ({ ...p, papers: [...p.papers, { number: '', code: '', name: '', maxMark: '', weight: '', practical: false }]}))}>Add Paper</button>
          </div>
        </div>
      )}

      {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>}

      <div>{loading ? 'Loading...' : 'OK'}</div>
    </Modal>
  );
};

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(async () => { setLoading(true); const s = await getSubjects(); setSubjects(s); setLoading(false); }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async (form) => { if (editing) await updateSubject(editing.id, form); else await createSubject(form); await load(); };
  const handleDelete = async () => { setActionLoading(true); try { await deleteSubject(deleting.id); await load(); } finally { setActionLoading(false); setDeleting(null); } };

  return (
    <div>
      <PageHeader title="Subjects" subtitle="Configure subjects available per class level">
        <Button icon={Plus} onClick={() => { setEditing(null); setModalOpen(true); }}><span>Add Subject</span></Button>
      </PageHeader>
      <Card>{loading ? <LoadingScreen /> : subjects.length === 0 ? (
        <EmptyState icon={BookMarked} title="No subjects configured" message="Add subjects and assign them to class levels." action={<Button icon={Plus} onClick={() => { setEditing(null); setModalOpen(true); }}><span>Add First Subject</span></Button>} />
      ) : (
        <div className="space-y-2">{subjects.map((subject) => (
          <div key={subject.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-navy-200 hover:bg-navy-50/20 transition-all">
            <div className="w-10 h-10 rounded-xl bg-navy-100 flex items-center justify-center flex-shrink-0"><BookMarked className="w-5 h-5 text-navy-700" /></div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2"><p className="font-semibold text-slate-800">{subject.name}</p>{subject.code && <span className="text-xs font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{subject.code}</span>}{subject.level && <span className="text-xs text-slate-400">Level: {subject.level}</span>}{subject.category && <span className="text-xs text-slate-400">Cat: {subject.category}</span>}<span className="text-xs text-slate-400">/ {subject.outOf} marks</span></div>
              <div className="flex flex-wrap gap-1 mt-1.5">{subject.applicableClasses.sort().map((cls) => <span key={cls} className="text-xs bg-navy-50 text-navy-700 border border-navy-100 px-2 py-0.5 rounded-full font-medium">{cls}</span>)}</div>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"><Button size="xs" variant="ghost" icon={Edit2} onClick={() => { setEditing(subject); setModalOpen(true); }} /><Button size="xs" variant="ghost" icon={Trash2} className="text-red-500 hover:bg-red-50" onClick={() => setDeleting(subject)} /></div>
          </div>
        ))}</div>
      )}</Card>
      <SubjectModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} existing={editing} />
      <ConfirmModal open={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} loading={actionLoading} title="Delete Subject" message="Delete this subject? This will not delete existing exam results." />
    </div>
  );
};

export default Subjects;