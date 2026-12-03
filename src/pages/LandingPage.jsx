import React, { useState, useRef, useEffect } from 'react';
import {
  Loader2,
  X,
  Menu,
  Search,
  Shield,
  Mail,
  Phone,
  MapPin,
  Globe,
  Download,
  Clipboard,
  Zap,
  Database,
  Users,
  Settings,
  Calendar,
  CalendarDays,
  ClipboardCheck,
  Eye,
  ExternalLink,
  TrendingUp,
  MessageSquare,
  MessageCircle,
  Flag,
  Upload,
  FileText,
  CheckCircle2,
  Atom,
  GraduationCap,
  Smartphone,
  Palette,
} from 'lucide-react';

import { Badge } from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import { Input } from '../components/common/Input.jsx';
import { Select } from '../components/common/Input.jsx';
import { Textarea } from '../components/common/Input.jsx';
import Modal from '../components/common/Modal.jsx';
import { Card, Spinner } from '../components/common/Badge.jsx';
import AlamaLogo from '../components/common/AlamaLogo.jsx';
import { TERMS, ROLES, ROLE_LABELS, ROLE_COLORS } from '../utils/constants.js';

// ============================================================
// Sticky Navbar
// ============================================================
const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#sample-reports', label: 'Sample Reports' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
];

const StickyNavbar = ({ onEnterApp }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <a href="#top" onClick={() => setMobileOpen(false)} className="flex items-center gap-3">
          <AlamaLogo className="h-8 w-8" />
          <span className="text-xl font-display font-bold text-navy-900">Alama</span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-slate-600 hover:text-navy-600 transition-colors font-medium">
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onEnterApp}
            className="hidden sm:inline-flex items-center justify-center border border-emerald-600 text-emerald-700 hover:bg-emerald-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Live Demo
          </button>
          <a
            href="https://wa.me/256700123456?text=Hello%2C%20I%20would%20like%20to%20see%20a%20demo%20of%20Alama%20for%20our%20school."
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 sm:px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-colors inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.347-.497.116-.198.058-.371-.025-.52-.075-.149-.67-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.334.101 11.893c0 2.096.549 4.14 1.595 5.945L0 24l6.335-1.652a12.01 12.01 0 0 0 5.71 1.447h.006c6.585 0 11.946-5.336 11.949-11.896 0-3.176-1.24-6.165-3.48-8.45zM12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884z" />
            </svg>
            <span className="hidden lg:inline">Chat on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-navy-700 hover:bg-slate-100 transition-colors"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-nav" className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors"
            >
              {l.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => { setMobileOpen(false); onEnterApp?.(); }}
            className="w-full mt-2 inline-flex items-center justify-center border border-emerald-600 text-emerald-700 hover:bg-emerald-50 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors"
          >
            Live Demo
          </button>
        </div>
      )}
    </nav>
  );
};

// ============================================================
// Hero Section
// ============================================================
const oLevelReport = {
  school: "St. Mary's Secondary School",
  motto: 'Labor Omnia Vincit',
  student: 'Aisha Namusoke',
  studentNo: 'SMS/2026/0147',
  klass: 'S.3 East',
  term: 'Term Two, 2026',
  rows: [
    { subject: 'Mathematics', aoi: 16, exam: 68, total: 84, grade: 'A', teacher: 'MDO' },
    { subject: 'English Language', aoi: 15, exam: 60, total: 75, grade: 'B', teacher: 'SNB' },
    { subject: 'Physics', aoi: 17, exam: 70, total: 87, grade: 'A', teacher: 'MDO' },
    { subject: 'Chemistry', aoi: 14, exam: 64, total: 78, grade: 'B', teacher: 'JK' },
    { subject: 'Entrepreneurship', aoi: 18, exam: 72, total: 90, grade: 'A', teacher: 'AO' },
    { subject: 'Kiswahili', aoi: 13, exam: 56, total: 69, grade: 'C', teacher: 'NMA' },
  ],
  comment: 'A disciplined and hardworking learner. Keep up the excellent performance and stay focused next term.',
};

const aLevelReport = {
  school: "St. Mary's Secondary School",
  motto: 'Labor Omnia Vincit',
  student: 'Emmanuel Okello',
  studentNo: 'SMS/2026/0092',
  klass: 'S.5 Science',
  term: 'Term Two, 2026',
  combination: 'PCM / Sub-ICT',
  rows: [
    { subject: 'Mathematics', level: 'Principal', grade: 'A', points: 6 },
    { subject: 'Physics', level: 'Principal', grade: 'B', points: 5 },
    { subject: 'Chemistry', level: 'Principal', grade: 'B', points: 5 },
    { subject: 'General Paper', level: 'Subsidiary', grade: '1', points: 1 },
    { subject: 'Sub-Mathematics', level: 'Subsidiary', grade: '2', points: 2 },
    { subject: 'ICT', level: 'Subsidiary', grade: '1', points: 1 },
  ],
  totalPoints: 20,
  comment: 'An analytical learner with strong potential. Continue practising past papers ahead of UACE.',
};

const HeroSection = () => {
  const [oLevelView, setOLevelView] = useState(true);

  const downloadSampleReport = () => {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Alama Sample Report Card</title>
      <style>body{font-family:Georgia,serif;color:#0f172a;padding:40px;max-width:760px;margin:auto}
      h1{font-size:20px;margin:0}.sub{color:#64748b;font-size:12px}
      table{width:100%;border-collapse:collapse;margin:18px 0;font-size:13px}
      th,td{border:1px solid #cbd5e1;padding:8px;text-align:left}
      th{background:#0f172a;color:#fff}.total{font-weight:bold}.note{margin-top:24px;font-size:12px;color:#475569}
      .grade{background:#059669;color:#fff;padding:2px 6px;border-radius:4px}</style></head>
      <body>
      <h1>St. Mary's Secondary School</h1>
      <p class="sub">Labor Omnia Vincit &bull; P.O. Box 1234, Kampala &bull; NCDC New Lower Secondary Curriculum</p>
      <hr/>
      <p><strong>Student:</strong> Aisha Namusoke &nbsp; <strong>Class:</strong> S.3 East &nbsp; <strong>Term:</strong> Term Two, 2026 &nbsp; <strong>Student No:</strong> SMS/2026/0147</p>
      <table><thead><tr><th>Subject</th><th>AOI (20%)</th><th>Exam (80%)</th><th>Total</th><th>Grade</th><th>Teacher</th></tr></thead><tbody>
      ${oLevelReport.rows.map(r => `<tr><td>${r.subject}</td><td>${r.aoi}</td><td>${r.exam}</td><td>${r.total}</td><td><span class="grade">${r.grade}</span></td><td>${r.teacher}</td></tr>`).join('')}
      </tbody></table>
      <p class="note"><strong>Headteacher's Comment:</strong> ${oLevelReport.comment}</p>
      <p class="note">Generated by Alama &mdash; academic report card &amp; marks management for Ugandan secondary schools. This is a sample document.</p>
      </body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Alama-Sample-Report-Card.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const report = oLevelView ? oLevelReport : aLevelReport;

  return (
    <section id="top" className="pt-28 md:pt-24 bg-navy-50 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <Badge className="mb-3 bg-navy-100 text-navy-800">Built for Ugandan Secondary Schools • O & A-Level</Badge>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-navy-900 leading-tight mb-6">
              Generate Error-Free O-Level & A-Level Report Cards in Minutes, Not Weeks
            </h1>

            <p className="text-slate-600 text-lg mb-8 max-w-2xl">
              Alama streamlines report card generation for Ugandan secondary schools, automating NCDC New Lower Secondary Curriculum (AOI/20% formative + 80% summative) grading and UACE points calculation. Say goodbye to manual Excel errors and late-night printing.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="#demo"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg shadow-emerald-600/20 transition-colors"
              >
                Book a Free School Demo
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <button
                type="button"
                onClick={downloadSampleReport}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold shadow-sm transition-colors"
              >
                Download Sample Report
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-500 flex items-center gap-2">
              <span className="inline-flex -space-x-2">
                <span className="w-6 h-6 rounded-full bg-navy-700 border-2 border-white" />
                <span className="w-6 h-6 rounded-full bg-emerald-600 border-2 border-white" />
                <span className="w-6 h-6 rounded-full bg-amber-500 border-2 border-white" />
              </span>
              Trusted by 2,400+ schools across Uganda
            </p>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 bg-gradient-to-tr from-emerald-500/10 to-amber-400/10 rounded-3xl blur-xl" aria-hidden="true" />
            {/* Interactive report card mockup */}
            <div className="relative bg-white rounded-2xl shadow-2xl ring-1 ring-slate-200 overflow-hidden">
              {/* Report type toggle */}
              <div className="p-3 bg-slate-50 border-b border-slate-100">
                <div className="grid grid-cols-2 gap-1 p-1 bg-white rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setOLevelView(true)}
                    className={
                      oLevelView
                        ? 'py-2 rounded-md text-sm font-semibold bg-navy-900 text-white transition-colors'
                        : 'py-2 rounded-md text-sm font-medium text-slate-500 hover:bg-slate-100 transition-colors'
                    }
                  >
                    O-Level (NLSC)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOLevelView(false)}
                    className={
                      !oLevelView
                        ? 'py-2 rounded-md text-sm font-semibold bg-navy-900 text-white transition-colors'
                        : 'py-2 rounded-md text-sm font-medium text-slate-500 hover:bg-slate-100 transition-colors'
                    }
                  >
                    A-Level (UACE)
                  </button>
                </div>
              </div>

              {/* Report header */}
              <div className="px-5 pt-5 pb-3 flex items-center gap-3 border-b border-dashed border-slate-200">
                <div className="w-12 h-12 rounded-lg bg-navy-900 flex items-center justify-center flex-shrink-0">
                  <span className="text-amber-400 font-display font-bold text-lg">SMS</span>
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-navy-900 text-sm leading-tight truncate">{report.school}</p>
                  <p className="text-[11px] text-slate-500 italic">{report.motto}</p>
                </div>
                <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded bg-emerald-100 text-emerald-700 whitespace-nowrap">
                  {oLevelView ? 'NLSC' : 'UACE'}
                </span>
              </div>

              {/* Student details */}
              <div className="px-5 py-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] border-b border-slate-100 bg-slate-50/60">
                <p className="text-slate-500">Name: <span className="text-slate-800 font-semibold">{report.student}</span></p>
                <p className="text-slate-500">Class: <span className="text-slate-800 font-semibold">{report.klass}</span></p>
                <p className="text-slate-500">Student No: <span className="text-slate-800">{report.studentNo}</span></p>
                <p className="text-slate-500">Term: <span className="text-slate-800">{report.term}</span></p>
                {!oLevelView && (
                  <p className="text-slate-500 col-span-2">Combination: <span className="text-slate-800 font-semibold">{report.combination}</span></p>
                )}
              </div>

              {/* Marks table */}
              <div className="px-3 py-3">
                {oLevelView ? (
                  <table className="w-full text-[11px] border-collapse">
                    <thead>
                      <tr className="text-slate-500">
                        <th className="text-left font-semibold py-1.5 px-2">Subject</th>
                        <th className="text-center font-semibold py-1.5 px-1">AOI</th>
                        <th className="text-center font-semibold py-1.5 px-1">Exam</th>
                        <th className="text-center font-semibold py-1.5 px-1">Total</th>
                        <th className="text-center font-semibold py-1.5 px-1">Grade</th>
                        <th className="hidden sm:table-cell text-center font-semibold py-1.5 px-1">Tr.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.rows.map((r) => (
                        <tr key={r.subject} className="border-t border-slate-100">
                          <td className="py-1.5 px-2 text-slate-700 whitespace-nowrap">{r.subject}</td>
                          <td className="py-1.5 px-1 text-center text-slate-600">{r.aoi}</td>
                          <td className="py-1.5 px-1 text-center text-slate-600">{r.exam}</td>
                          <td className="py-1.5 px-1 text-center font-semibold text-slate-800">{r.total}</td>
                          <td className="py-1.5 px-1 text-center">
                            <span className="inline-block w-5 h-5 leading-5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700">{r.grade}</span>
                          </td>
                          <td className="hidden sm:table-cell py-1.5 px-1 text-center text-slate-400">{r.teacher}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-[11px] border-collapse">
                    <thead>
                      <tr className="text-slate-500">
                        <th className="text-left font-semibold py-1.5 px-2">Subject</th>
                        <th className="text-left font-semibold py-1.5 px-1">Level</th>
                        <th className="text-center font-semibold py-1.5 px-1">Grade</th>
                        <th className="text-center font-semibold py-1.5 px-1">Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.rows.map((r) => (
                        <tr key={r.subject} className="border-t border-slate-100">
                          <td className="py-1.5 px-2 text-slate-700 whitespace-nowrap">{r.subject}</td>
                          <td className="py-1.5 px-1 text-slate-500">{r.level}</td>
                          <td className="py-1.5 px-1 text-center">
                            <span className="inline-block min-w-5 px-1 h-5 leading-5 rounded text-[10px] font-bold bg-navy-100 text-navy-700">{r.grade}</span>
                          </td>
                          <td className="py-1.5 px-1 text-center font-semibold text-slate-800">{r.points}</td>
                        </tr>
                      ))}
                      <tr className="border-t-2 border-slate-200">
                        <td className="py-1.5 px-2 font-semibold text-slate-800" colSpan={3}>Total UACE Points</td>
                        <td className="py-1.5 px-1 text-center font-bold text-emerald-600">{report.totalPoints}</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>

              {/* Headteacher comment + QR */}
              <div className="px-5 pb-5 pt-1 flex items-start gap-3">
                <div className="flex-1 rounded-lg bg-amber-50 border border-amber-100 p-2.5">
                  <p className="text-[10px] font-semibold text-amber-700 uppercase tracking-wide mb-0.5">Headteacher's Comment</p>
                  <p className="text-[11px] text-slate-600 leading-snug italic">"{report.comment}"</p>
                </div>
                <div className="flex-shrink-0 text-center">
                  <div className="w-12 h-12 bg-white border border-slate-200 rounded p-1">
                    <svg viewBox="0 0 21 21" className="w-full h-full text-navy-900" fill="currentColor" aria-label="QR verification code">
                      <path d="M0 0h7v7H0V0zm2 2v3h3V2H2zm10-2h7v7h-7V0zm2 2v3h3V2h-3zM0 14h7v7H0v-7zm2 2v3h3v-3H2zm12-2h2v2h-2v-2zm3 0h2v2h-2v-2zm2 2h2v2h-2v-2zm-5 2h2v2h-2v-2zm3 0h2v2h-2v-2zm2 2h2v2h-2v-2zm-5 1h2v2h-2v-2z" />
                    </svg>
                  </div>
                  <p className="text-[8px] text-slate-400 mt-1">Scan to verify</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* School stats below hero */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="text-3xl font-bold text-emerald-600">+2,400</div>
            <div className="text-slate-500"> Schools</div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="text-3xl font-bold text-emerald-600">120K+</div>
            <div className="text-slate-500"> Report Cards</div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="text-3xl font-bold text-emerald-600">99.8%</div>
            <div className="text-slate-500"> Accuracy</div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="text-3xl font-bold text-emerald-600">24/7</div>
            <div className="text-slate-500"> Support</div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================
// Problem vs. Solution Strip
// ============================================================
const ProblemSolutionStrip = () => {
  const problems = [
    { title: 'Calculation Errors', desc: 'Manual Excel formulas break, leading to incorrect grades and academic disputes.' },
    { title: 'Late-Night Printing', desc: 'Teachers spend hours compiling marks; printing delays result in delayed report distribution.' },
    { title: 'Missing Teacher Marks', desc: 'Stretched timelines as teachers chase marks; data lost when staff transfer.' },
  ];

  const solutions = [
    { title: '1-Click Bulk PDF', desc: 'Generate print-ready PDFs for entire streams in a single click, eliminating manual errors.' },
    { title: 'Auto-Grading', desc: 'System auto-calculates AOI weighting, UACE points, and grades—freeing teachers from spreadsheets.' },
    { title: 'Instant Mark Submission', desc: 'Teachers enter marks from phone or computer; data syncs instantly, even on low-data connections.' },
  ];

  return (
    <section className="py-24 bg-navy-950">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Problems column */}
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-6">From Manual Bottlenecks</h2>
            {problems.map((p, i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-900/50 mb-4 border-l-4 border-red-500">
                <h3 className="font-medium text-white mb-1">{p.title}</h3>
                <p className="text-slate-400 text-sm">{p.desc}</p>
              </div>
            ))}
          </div>

          {/* Solutions column */}
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-6">To Automated Excellence</h2>
            {solutions.map((s, i) => (
              <div key={i} className="p-4 rounded-2xl bg-emerald-950/50 mb-4 border-l-4 border-emerald-500">
                <h3 className="font-medium text-emerald-400 mb-1">{s.title}</h3>
                <p className="text-emerald-300 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================
// Core Features Grid
// ============================================================
const FeaturesGrid = () => {
  const features = [
    {
      icon: 'Atom',
      title: 'NCDC New Lower Secondary (NLSC) Ready',
      description: 'Automated 20% Activities of Integration (AOI) + 80% End-of-Term weighting and competency descriptors aligned to the Ugandan curriculum.',
    },
    {
      icon: 'GraduationCap',
      title: 'A-Level (UACE) Points & Grading',
      description: 'Automatic Principal/Subsidiary pass calculation, General Paper/Sub-Math/ICT points, and combination tracking for seamless UACE reporting.',
    },
    {
      icon: 'Zap',
      title: '1-Click Bulk PDF Generation',
      description: 'Generate and print an entire class stream (e.g., 120 students in S.2) in a single print-ready PDF file—save hours every term.',
    },
    {
      icon: 'Shield',
      title: 'Role-Based Staff Portals',
      description: 'Separate logins for Subject Teachers (marks entry), Class Teachers (conduct & comments), and DOS/Admin (verification & lock).',
    },
    {
      icon: 'MobileScreen',
      title: 'Low-Data & Offline-Resilient',
      description: 'Fast, lightweight interface that works smoothly on mobile data without losing entered marks; designed for Ugandan network conditions.',
    },
    {
      icon: 'Palette',
      title: 'Custom School Branding',
      description: 'Tailored with each school\'s crest, motto, grading scale, and signature blocks for a truly personalized report card.',
    },
  ];

  return (
    <section id="features" className="scroll-mt-20 py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl font-display font-bold text-navy-900 mb-10 text-center">Core Features</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => {
            const Icon =
              f.icon === 'Atom' ? Atom
              : f.icon === 'GraduationCap' ? GraduationCap
              : f.icon === 'Zap' ? Zap
              : f.icon === 'Shield' ? Shield
              : f.icon === 'MobileScreen' ? Smartphone
              : Palette;
            const tone =
              f.icon === 'Atom' || f.icon === 'MobileScreen'
                ? 'bg-emerald-50 text-emerald-600'
                : f.icon === 'Zap'
                ? 'bg-amber-50 text-amber-600'
                : 'bg-navy-50 text-navy-600';

            return (
              <div
                key={i}
                className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-card-lg transition-all duration-300 group"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${tone}`}>
                  <Icon className="w-5 h-5" />
                </div>

                <h3 className="font-display font-semibold text-navy-900 mb-2">{f.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ============================================================
// Interactive Sample Report Showcase
// ============================================================
const SampleReportShowcase = () => {
  const [activeBadge, setActiveBadge] = useState('ai');

  const badges = [
    { id: 'ai', label: 'Auto-calculated AOI', description: '20% formative + 80% summative automatically weighted per NCDC guidelines.' },
    { id: 'comments', label: 'Dynamic Teacher Comments', description: 'Free-text comments that auto-save and appear on printed PDFs.' },
    { id: 'qr', label: 'QR Verification Code', description: 'Each report card has a unique QR code for parent verification and tamper-proof authentication.' },
    { id: 'fees', label: 'Fees Balance Integration', description: 'Integrated fees status shown alongside grades — parents see outstanding balances at a glance.' },
  ];

  const active = badges.find((b) => b.id === activeBadge);
  const highlight = 'ring-2 ring-amber-400 ring-offset-1 ring-offset-white';

  return (
    <section id="sample-reports" className="scroll-mt-20 py-24 bg-navy-950">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-display font-bold text-white mb-3">Anatomy of a Generated Report Card</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">Every report is print-ready and packed with the details parents, teachers and UNEB need. Tap a feature to see where it lives on the card.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-start max-w-5xl mx-auto">
          {/* Sample report preview */}
          <div className="bg-white rounded-2xl shadow-2xl ring-1 ring-white/10 overflow-hidden text-navy-900">
            <div className="px-5 py-4 flex items-center gap-3 border-b border-slate-200 bg-slate-50">
              <div className="w-11 h-11 rounded-lg bg-navy-900 flex items-center justify-center flex-shrink-0">
                <span className="text-amber-400 font-display font-bold text-sm">SMS</span>
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm leading-tight truncate">{oLevelReport.school}</p>
                <p className="text-[11px] text-slate-500 italic">{oLevelReport.motto}</p>
              </div>
              <span className="ml-auto text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded bg-emerald-100 text-emerald-700">NLSC</span>
            </div>

            <div className="px-5 py-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] border-b border-slate-100">
              <p className="text-slate-500">Name: <span className="text-slate-800 font-semibold">{oLevelReport.student}</span></p>
              <p className="text-slate-500">Class: <span className="text-slate-800 font-semibold">{oLevelReport.klass}</span></p>
              <p className="text-slate-500">Student No: <span className="text-slate-800">{oLevelReport.studentNo}</span></p>
              <p className="text-slate-500">Term: <span className="text-slate-800">{oLevelReport.term}</span></p>
            </div>

            <div className="px-3 py-3">
              <table className="w-full text-[11px] border-collapse">
                <thead>
                  <tr className="text-slate-500">
                    <th className="text-left font-semibold py-1.5 px-2">Subject</th>
                    <th className={`text-center font-semibold py-1.5 px-1 rounded ${activeBadge === 'ai' ? highlight : ''}`}>AOI</th>
                    <th className="text-center font-semibold py-1.5 px-1">Exam</th>
                    <th className="text-center font-semibold py-1.5 px-1">Total</th>
                    <th className="text-center font-semibold py-1.5 px-1">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {oLevelReport.rows.slice(0, 5).map((r) => (
                    <tr key={r.subject} className="border-t border-slate-100">
                      <td className="py-1.5 px-2 text-slate-700 whitespace-nowrap">{r.subject}</td>
                      <td className="py-1.5 px-1 text-center text-slate-600">{r.aoi}</td>
                      <td className="py-1.5 px-1 text-center text-slate-600">{r.exam}</td>
                      <td className="py-1.5 px-1 text-center font-semibold text-slate-800">{r.total}</td>
                      <td className="py-1.5 px-1 text-center">
                        <span className="inline-block w-5 h-5 leading-5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700">{r.grade}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-5 pb-2">
              <div className={`rounded-lg bg-amber-50 border border-amber-100 p-2.5 ${activeBadge === 'comments' ? highlight : ''}`}>
                <p className="text-[10px] font-semibold text-amber-700 uppercase tracking-wide mb-0.5">Headteacher's Comment</p>
                <p className="text-[11px] text-slate-600 leading-snug italic">"{oLevelReport.comment}"</p>
              </div>
            </div>

            <div className="px-5 py-3 flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 mt-2">
              <div className={`text-[11px] ${activeBadge === 'fees' ? 'rounded px-1 ' + highlight : ''}`}>
                <p className="text-slate-500">Fees Balance</p>
                <p className="font-semibold text-slate-800">UGX 125,000 outstanding</p>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-11 h-11 bg-white border border-slate-200 rounded p-1 ${activeBadge === 'qr' ? highlight : ''}`}>
                  <svg viewBox="0 0 21 21" className="w-full h-full text-navy-900" fill="currentColor" aria-label="QR verification code">
                    <path d="M0 0h7v7H0V0zm2 2v3h3V2H2zm10-2h7v7h-7V0zm2 2v3h3V2h-3zM0 14h7v7H0v-7zm2 2v3h3v-3H2zm12-2h2v2h-2v-2zm3 0h2v2h-2v-2zm2 2h2v2h-2v-2zm-5 2h2v2h-2v-2zm3 0h2v2h-2v-2zm2 2h2v2h-2v-2zm-5 1h2v2h-2v-2z" />
                  </svg>
                </div>
                <p className="text-[9px] text-slate-400 leading-tight">Scan to<br />verify</p>
              </div>
            </div>
          </div>

          {/* Anatomy controls */}
          <div>
            <div className="space-y-2">
              {badges.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveBadge(b.id)}
                  aria-pressed={activeBadge === b.id}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                    activeBadge === b.id
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    activeBadge === b.id ? 'bg-white/20' : 'bg-white/10'
                  }`}>
                    {badges.findIndex((x) => x.id === b.id) + 1}
                  </span>
                  <span className="font-semibold text-sm">{b.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-5 bg-slate-900 rounded-2xl p-5 border border-white/10">
              <h3 className="text-lg font-display font-bold text-white mb-2">{active?.label}</h3>
              <p className="text-slate-400 text-sm">{active?.description}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================
// How It Works Section
// ============================================================
const HowItWorks = () => {
  const steps = [
    {
      title: 'Setup & Import',
      description: 'Upload student lists, streams, and subjects in Excel/CSV. We help you set up free—our team imports your data and configures the system for your school\'s curriculum.',
      icon: 'Upload',
      className: 'bg-navy-50',
    },
    {
      title: 'Teachers Enter Marks',
      description: 'Teachers enter scores from phone or computer. The system auto-calculates grades in real-time based on NCDC AOI/20% + 80% weighting. Works smoothly on mobile data.',
      icon: 'Users',
      className: 'bg-emerald-50',
    },
    {
      title: 'Approve & Print',
      description: 'DOS reviews summaries and exports print-ready PDFs in one click. Generate entire stream PDFs, print, and distribute to parents—digital or printed report cards in minutes.',
      icon: 'FileText',
      className: 'bg-amber-50',
    },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-20 py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl font-display font-bold text-navy-900 mb-10 text-center">How It Works</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 text-center shadow-sm transition-all duration-300 hover:shadow-card-lg"
            >
              <div className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center ${s.className}`}>
                {s.icon === 'Upload' && <Upload className="w-7 h-7 text-navy-600" />}
                {s.icon === 'Users' && <Users className="w-7 h-7 text-emerald-600" />}
                {s.icon === 'FileText' && <FileText className="w-7 h-7 text-amber-600" />}
                <span className="sr-only">{s.title}</span>
              </div>

              <h3 className="font-display font-semibold text-navy-900 mb-2">{s.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================
// Pricing Section
// ============================================================
const PricingSection = () => {
  const [termToggle, setTermToggle] = useState('term'); // 'term' or 'annual'

  const plans = [
    {
      name: 'Starter',
      subtitle: 'Up to 300 Students',
      features: [
        'O & A-Level reports',
        'Bulk PDF generation',
        'Email/WhatsApp support',
      ],
      price: 350000,
      termPrice: 350000,
      annualPrice: 297500, // 15% off
      ctaText: 'Start Free Trial',
      popular: false,
    },
    {
      name: 'Standard',
      subtitle: '301 – 800 Students',
      features: [
        'Everything in Starter',
        'Custom report layout',
        'SMS/WhatsApp parent sharing',
        'On-site staff training',
      ],
      price: 600000,
      termPrice: 600000,
      annualPrice: 510000, // 15% off
      ctaText: 'Contact Sales',
      popular: true,
    },
    {
      name: 'Enterprise',
      subtitle: '800+ Students / Multi-Campus',
      features: [
        'Dedicated account support',
        'Bursar/fees integration',
        'Priority setup',
        'Custom SLA',
      ],
      price: 'Custom',
      termPrice: 'Custom',
      annualPrice: 'Custom',
      ctaText: 'Get Quote',
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="scroll-mt-20 py-24 bg-navy-950">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row justify-between items-start mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-white mb-3">Transparent Pricing in UGX</h2>
            <p className="text-slate-400">Simple, predictable pricing for Ugandan secondary schools. No hidden fees.</p>
          </div>
          <div className="mt-6 sm:mt-0 inline-flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
            <button
              type="button"
              onClick={() => setTermToggle('term')}
              aria-pressed={termToggle === 'term'}
              className={
                termToggle === 'term'
                  ? 'px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white shadow-sm transition-colors'
                  : 'px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors'
              }
            >
              Per Term
            </button>
            <button
              type="button"
              onClick={() => setTermToggle('annual')}
              aria-pressed={termToggle === 'annual'}
              className={
                termToggle === 'annual'
                  ? 'px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white shadow-sm transition-colors'
                  : 'px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors'
              }
            >
              Annual <span className="text-amber-300">(Save 15%)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((p) => {
            const rawPrice = termToggle === 'term' ? p.termPrice : p.annualPrice;
            const displayPrice = typeof rawPrice === 'number' ? `UGX ${rawPrice.toLocaleString()}` : rawPrice;
            const ctaHref = p.name === 'Enterprise'
              ? 'https://wa.me/256700123456?text=Hello%2C%20I%20would%20like%20a%20quote%20for%20Alama%20at%20our%20school.'
              : '#demo';

            return (
              <div
                key={p.name}
                className={`relative flex flex-col bg-white rounded-2xl p-6 transition-shadow ${
                  p.popular
                    ? 'ring-2 ring-emerald-500 shadow-2xl shadow-emerald-900/30 lg:-mt-2 lg:mb-2'
                    : 'ring-1 ring-slate-200 shadow-sm hover:shadow-lg'
                }`}
              >
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold uppercase tracking-wide whitespace-nowrap">
                    Most Popular
                  </span>
                )}

                <h3 className="font-display font-semibold text-navy-900 text-lg mb-1">{p.name}</h3>
                <p className="text-slate-500 text-sm mb-5">{p.subtitle}</p>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-3xl font-bold font-display text-navy-900">{displayPrice}</span>
                    {typeof rawPrice === 'number' && (
                      <span className="text-slate-500 text-sm">/ {termToggle === 'term' ? 'term' : 'term, billed yearly'}</span>
                    )}
                  </div>
                  {typeof rawPrice === 'number' && termToggle === 'annual' && (
                    <p className="text-emerald-600 text-xs font-medium mt-1">Save UGX {((p.termPrice - p.annualPrice) * 3).toLocaleString()} per year</p>
                  )}
                </div>

                <ul className="space-y-2.5 mb-6 flex-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                      <svg className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={ctaHref}
                  target={p.name === 'Enterprise' ? '_blank' : undefined}
                  rel={p.name === 'Enterprise' ? 'noopener noreferrer' : undefined}
                  className={`inline-flex items-center justify-center gap-2 w-full h-11 px-4 rounded-lg text-sm font-semibold transition-colors ${
                    p.popular
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                      : 'bg-navy-900 hover:bg-navy-800 text-white'
                  }`}
                >
                  {p.ctaText}
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </a>
              </div>
            );
          })}
        </div>

        {/* Free onboarding banner */}
        <div className="mt-8 bg-emerald-950/50 border-l-4 border-emerald-500 rounded-2xl p-6 text-center">
          <p className="text-emerald-400 font-medium">
            🎓 <strong>Free Term 1 Onboarding & Staff Training</strong> — We'll train your teachers at school at no extra cost. Get started today!
          </p>
        </div>
      </div>
    </section>
  );
};

// ============================================================
// FAQ Accordion
// ============================================================
const FAQAccordion = () => {
  const [opened, setOpened] = useState(null);

  const faqs = [
    {
      question: 'Can we customize the report layout to match our current school format?',
      answer: 'Yes. Alama allows full customization of report layouts—you can upload your school crest, choose your grading scale, and add signature blocks that match your existing format exactly.',
    },
    {
      question: 'What happens if internet drops while teachers are entering marks?',
      answer: 'The interface is designed to be offline-resilient. Marks entered locally sync when connectivity returns. Data is never lost due to temporary connection drops.',
    },
    {
      question: 'Do you train our teachers at school?',
      answer: 'Absolutely. We provide on-site training for all staff as part of our Standard and Enterprise onboarding. Free Term 1 onboarding is included for all schools.',
    },
    {
      question: 'How secure is our student data?',
      answer: 'Student data is stored with enterprise-grade security. We comply with Ugandan data protection guidelines and never share data with third parties without school consent.',
    },
    {
      question: 'Does Alama support both O-Level (NLSC) and A-Level (UACE)?',
      answer: 'Yes. Alama handles the NCDC New Lower Secondary Curriculum with 20% AoI + 80% exam weighting, and A-Level UACE grading with Principal/Subsidiary points, General Paper, Sub-Maths and ICT — all in one system.',
    },
    {
      question: 'How do we pay, and can we try before committing?',
      answer: 'Plans are billed per term in UGX via Mobile Money, bank transfer or cheque, with annual billing saving 15%. You can request a free demo and a trial term before committing — no setup fee.',
    },
  ];

  return (
    <section id="faq" className="scroll-mt-20 py-24 bg-slate-50">
      <div className="max-w-3xl mx-auto px-6">
        <h2 className="text-3xl font-display font-bold text-navy-900 mb-3 text-center">Frequently Asked Questions</h2>
        <p className="text-slate-500 text-center mb-10">Everything Ugandan schools ask before switching to Alama.</p>

        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpened(opened === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-slate-50 transition-colors"
                aria-expanded={opened === i}
                aria-controls={`faq-panel-${i}`}
              >
                <h3 className="font-display font-medium text-navy-900">
                  {faq.question}
                </h3>
                <svg
                  className={`flex-shrink-0 transition-transform duration-200 ${opened === i ? 'rotate-180' : ''}`}
                  width="20" height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {opened === i && (
                <div id={`faq-panel-${i}`} className="px-5 pb-5 -mt-1 text-slate-600 text-sm leading-relaxed">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-slate-600">
            Still have a question?{' '}
            <a href="#demo" className="text-emerald-700 hover:text-emerald-800 font-semibold underline">
              Talk to our team
            </a>{' '}
            — we reply on WhatsApp within one working day.
          </p>
        </div>
      </div>
    </section>
  );
};

// ============================================================
// Demo Request Form
// ============================================================
const DemoRequestForm = () => {
  const [formState, setFormState] = useState({
    name: '',
    role: 'headteacher',
    schoolName: '',
    district: '',
    phone: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState({ ...formState, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    // WhatsApp fallback — opens a pre-filled chat so the lead reaches us
    // even before a backend form endpoint is wired up.
    const waMessage = `Hello, I would like to see a demo of Alama for our school. My name is ${formState.name}, role: ${formState.role}, school: ${formState.schoolName} (${formState.district}). Phone: ${formState.phone}.`;
    const waUrl = `https://wa.me/256777429854?text=${encodeURIComponent(waMessage)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="demo" className="scroll-mt-20 py-24 bg-navy-950">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mx-auto max-w-xl">
          <h2 className="text-3xl font-display font-bold text-white mb-3 text-center">Book a Free School Demo</h2>
          <p className="text-slate-400 text-center mb-8">Join over 2,400 Ugandan schools using Alama for error-free report cards.</p>

          {submitted ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-2xl">
              <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-display font-bold text-navy-900 mb-2">Thank you, {formState.name || 'friend'}!</h3>
              <p className="text-slate-600 mb-6">
                We received your request for <strong>{formState.schoolName || 'your school'}</strong>. Our team will
                reach out on WhatsApp within one working day to schedule your free demo.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={`https://wa.me/256777429854?text=${encodeURIComponent(`Hello, I just requested a demo for ${formState.schoolName}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold transition-colors"
                >
                  Send another request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl space-y-4">
              <Input
                label="Full Name *"
                required
                value={formState.name}
                onChange={handleChange}
                name="name"
                placeholder="e.g. Grace Nakato"
              />

              <Select
                label="Role *"
                required
                value={formState.role}
                onChange={handleChange}
                name="role"
              >
                <option value="headteacher">Headteacher</option>
                <option value="dos">Director of Studies</option>
                <option value="bursar">Bursar</option>
                <option value="director">Director</option>
              </Select>

              <Input
                label="School Name *"
                required
                value={formState.schoolName}
                onChange={handleChange}
                name="schoolName"
                placeholder="e.g. St. Mary's Secondary School"
              />

              <Input
                label="District *"
                required
                value={formState.district}
                onChange={handleChange}
                name="district"
                placeholder="e.g. Kampala"
              />

              <Input
                label="Phone / WhatsApp Number *"
                required
                type="tel"
                value={formState.phone}
                onChange={handleChange}
                name="phone"
                placeholder="e.g. 0777 429 854"
              />

              <Button variant="primary" type="submit" size="lg" className="w-full justify-center">
                Submit Request
                <svg className="w-4 h-4 ml-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Button>
              <p className="text-xs text-slate-500 text-center">
                We'll only use your details to arrange your demo. No spam, ever.
              </p>
            </form>
          )}

          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm">
              Or chat directly on WhatsApp: <a
                href="https://wa.me/256700123456"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-600 hover underline text-sm font-medium"
              >
                @AlamaUganda
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================
// Footer
// ============================================================
const Footer = () => {
  return (
    <footer className="bg-navy-900 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <AlamaLogo className="h-8 w-8" />
              <span className="text-xl font-display font-bold text-white">Alama</span>
            </div>
            <span className="text-slate-400 text-sm">Alama — Academic Report Card Generation for Ugandan Secondary Schools</span>
          </div>

          <div>
            <h3 className="font-display font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="#features" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">Features</a></li>
              <li><a href="#sample-reports" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">Sample Reports</a></li>
              <li><a href="#how-it-works" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">How It Works</a></li>
              <li><a href="#pricing" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">Pricing</a></li>
              <li><a href="#faq" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">FAQ</a></li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="font-display font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <a href="mailto:support@alama.ug" className="hover:text-emerald-400 transition-colors">support@alama.ug</a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <a href="tel:+256700123456" className="hover:text-emerald-400 transition-colors">+256 700 123 456</a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span>Kampala, Uganda</span>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-display font-semibold text-white mb-4">Support Hours</h3>
            <p className="text-slate-400 text-sm">
              Mon - Fri: 8:00 AM - 5:00 PM EAT&nbsp;|&nbsp;Sat: 9:00 AM - 1:00 PM EAT
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 text-center">
          <p className="text-slate-500 text-sm">
            © 2026 Alama Ltd. All rights reserved &nbsp;|&nbsp; <a href="#" className="text-slate-400 hover:text-emerald-400 underline">Privacy Policy</a> &nbsp;|&nbsp; <a href="#" className="text-slate-400 hover:text-emerald-400 underline">Terms of Service</a>
          </p>
        </div>
      </div>
    </footer>
  );
};

// ============================================================
// Floating Sticky WhatsApp Button
// ============================================================
const FloatingWhatsAppButton = () => {
  const waMessage = `Hello, I would like to see a demo of Alama for our school.`;
  const waUrl = `https://wa.me/256700123456?text=${encodeURIComponent(waMessage)}`;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Alama on WhatsApp"
      className="group fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 bg-emerald-600 text-white rounded-full p-3.5 shadow-2xl hover:bg-emerald-700 hover:pr-5 transition-all"
    >
      <svg className="w-6 h-6 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.347-.497.116-.198.058-.371-.025-.52-.075-.149-.67-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
        <path d="M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.334.101 11.893c0 2.096.549 4.14 1.595 5.945L0 24l6.335-1.652a12.01 12.01 0 0 0 5.71 1.447h.006c6.585 0 11.946-5.336 11.949-11.896 0-3.176-1.24-6.165-3.48-8.45zM12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884z" />
      </svg>
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 group-hover:max-w-[140px] group-hover:opacity-100 transition-all duration-300">
        Chat on WhatsApp
      </span>
    </a>
  );
};

// ============================================================
// Main Landing Page Component
// ============================================================
export default function LandingPage({ onEnterApp }) {
  return (
    <div className="min-h-screen font-body bg-navy-950 scroll-smooth">
      {/* Floating WhatsApp button - always visible */}
      <FloatingWhatsAppButton />

      <StickyNavbar onEnterApp={onEnterApp} />

      <main>
        <HeroSection />

        <ProblemSolutionStrip />

        <FeaturesGrid />

        <SampleReportShowcase />

        <HowItWorks />

        <PricingSection />

        <FAQAccordion />

        <DemoRequestForm />

        <Footer />
      </main>
    </div>
  );
}