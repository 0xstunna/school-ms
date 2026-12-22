import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ClipboardCheck,
  GraduationCap,
  Menu,
  Network,
  ShieldCheck,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import AlamaLogo from '../components/common/AlamaLogo.jsx';
import ParallaxImage from '../components/motion/ParallaxImage.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { landingMedia } from '../data/landingMedia.js';
import './LandingPage.css';

const CONTACT_NUMBER = '256777429854';
const CONTACT_EMAIL = 'support@alama.ug';

const navigation = [
  ['#top', 'Home'],
  ['#platform', 'Platform'],
  ['#intelligence', 'Academic Intelligence'],
  ['#inclusion', 'Inclusion'],
  ['#connectivity', 'Connectivity'],
  ['#about', 'About'],
  ['#contact', 'Contact'],
];

const currentCapabilities = [
  'Student records and SchoolPay student import',
  'Class, stream, subject and academic-year setup',
  'Exam creation, marks entry and grade computation',
  'UCE and NLSC assessment workflows, including project work',
  'Student report cards and class broadsheets',
  'User accounts with role-based access',
];

const futureIntelligence = [
  'Follow learner progress across assessments and academic periods.',
  'Surface subject-level patterns, declining performance and possible learning gaps.',
  'Help staff identify learners who may benefit from additional support.',
  'Record and monitor follow-up interventions.',
];

const futureEngagement = [
  'Give parents and guardians access to relevant academic summaries.',
  'Share attendance updates and school announcements.',
  'Support clearer school-home communication through relevant notifications.',
];

const futureInclusion = [
  'Design interfaces with accessibility in mind.',
  'Offer gender-disaggregated academic insights.',
  'Support optional learner-support information with consent and data minimisation.',
  'Consider learners with disabilities and underserved backgrounds in product decisions.',
];

function Brand({ light = false }) {
  return (
    <a className={`alama-brand${light ? ' alama-brand-light' : ''}`} href="#top" aria-label="Alama home">
      <AlamaLogo size={34} />
      <span>ALAMA</span>
    </a>
  );
}

function Status({ children, tone = 'current' }) {
  return <span className={`alama-status alama-status-${tone}`}>{children}</span>;
}

function SectionHeading({ eyebrow, title, children, light = false, align = 'center' }) {
  return (
    <div className={`alama-section-heading alama-align-${align}${light ? ' alama-heading-light' : ''}`}>
      <p className="alama-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {children && <p className="alama-section-lead">{children}</p>}
    </div>
  );
}

function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="alama-header">
      <nav className="alama-nav" aria-label="Main navigation">
        <Brand />
        <div className="alama-nav-links">
          {navigation.map(([href, label]) => (
            <a href={href} key={href}>{label}</a>
          ))}
        </div>
        <a className="alama-button alama-button-primary alama-nav-cta" href="#contact">
          Request a School Demo <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <button
          className="alama-menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="alama-mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {menuOpen && (
        <div className="alama-mobile-menu" id="alama-mobile-menu">
          {navigation.map(([href, label]) => (
            <a href={href} key={href} onClick={closeMenu}>{label}</a>
          ))}
          <a className="alama-button alama-button-primary" href="#contact" onClick={closeMenu}>
            Request a School Demo <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section className="alama-hero" id="top">
      <div className="alama-hero-inner">
        <div className="alama-hero-copy">
          <p className="alama-eyebrow">School management, connected to learning</p>
          <h1>Better school management.<br /><span>Better learner outcomes.</span></h1>
          <p className="alama-hero-lead">
            Alama brings school administration, academic management and learner intelligence
            together in one platform — helping schools simplify operations, understand student
            progress and make better-informed decisions.
          </p>
          <div className="alama-hero-actions">
            <a className="alama-button alama-button-primary" href="#contact">
              Request a School Demo <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a className="alama-button alama-button-secondary" href="#platform">
              Explore the Platform <ArrowDownRight size={17} aria-hidden="true" />
            </a>
          </div>
          <p className="alama-hero-context">
            Built for secondary schools in Uganda, with a vision for schools across Africa.
          </p>
        </div>
        <div className="alama-hero-visual">
          <ParallaxImage
            media={landingMedia.heroClassroom}
            alt="Secondary school learners working together in a classroom"
            className="alama-hero-photo"
            imgClassName="alama-cover-image"
            sizes="(max-width: 760px) 100vw, 48vw"
            priority
            parallax={false}
            aspect="aspect-[4/3]"
          />
          <div className="alama-hero-visual-caption">
            <span className="alama-caption-mark"><AlamaLogo size={22} /></span>
            <span><strong>One connected platform</strong><small>School operations · Academics · Learner support</small></span>
          </div>
        </div>
      </div>
      <a className="alama-scroll-cue" href="#challenge" aria-label="Scroll to school challenges">
        <span>Designed around real school work</span><ArrowDownRight size={16} aria-hidden="true" />
      </a>
    </section>
  );
}

function TheChallenge() {
  const challenges = [
    'School and academic records live in disconnected places.',
    'Exam processing and reporting take time away from teaching.',
    'A single result can be hard to interpret without progress over time.',
    'Learners who need extra academic support can be difficult to spot early.',
    'Parents may not have a clear, timely view of school progress.',
    'Unreliable connectivity makes digital tools harder to depend on.',
  ];

  return (
    <section className="alama-section alama-challenge" id="challenge">
      <div className="alama-container alama-challenge-layout">
        <Reveal className="alama-challenge-intro">
          <p className="alama-eyebrow">The reality for many schools</p>
          <h2>School work is connected.<br />School systems often aren’t.</h2>
          <p>When everyday information is scattered, it is harder to run the school and see how learners are doing.</p>
        </Reveal>
        <div className="alama-challenge-list">
          {challenges.map((challenge, index) => (
            <Reveal as="article" className="alama-challenge-item" key={challenge} delay={index * 45}>
              <span>0{index + 1}</span><p>{challenge}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Platform() {
  return (
    <section className="alama-section alama-platform" id="platform">
      <div className="alama-container">
        <SectionHeading
          eyebrow="The Alama platform"
          title="One place for the work that keeps a school moving."
        >
          Bring student administration and academic workflows together, with capabilities clearly
          distinguished by what is available today and what is still being developed.
        </SectionHeading>
        <div className="alama-platform-grid">
          <Reveal as="article" className="alama-platform-panel">
            <div className="alama-panel-top">
              <span className="alama-icon-tile"><Users size={21} /></span>
              <Status>Available now</Status>
            </div>
            <h3>School administration</h3>
            <p>Keep core student and academic setup organised for the people who need it.</p>
            <ul className="alama-check-list">
              {[
                'Student records and enrolment',
                'Class, stream and subject setup',
                'School profile and academic-year settings',
                'User accounts and role-based permissions',
              ].map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}
            </ul>
            <p className="alama-capability-note">
              Staff management is present in the codebase but is disabled in the current product configuration.
            </p>
          </Reveal>
          <Reveal as="article" className="alama-platform-panel alama-panel-accent" delay={90}>
            <div className="alama-panel-top">
              <span className="alama-icon-tile"><BookOpen size={21} /></span>
              <Status>Available now</Status>
            </div>
            <h3>Academic management</h3>
            <p>Support assessment workflows built around Ugandan secondary-school grading structures.</p>
            <ul className="alama-check-list">
              {[
                'Exams, assessment setup and marks entry',
                'Grade computation for UCE and NLSC',
                'NLSC Areas of Interest and project work',
                'Student report cards and class broadsheets',
              ].map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}
            </ul>
            <p className="alama-capability-note">
              Report generation is part of a broader academic workflow—not the whole platform.
            </p>
          </Reveal>
        </div>
        <div className="alama-platform-bottom">
          <div className="alama-platform-bottom-icon"><ClipboardCheck size={20} /></div>
          <p><strong>Connected academic records</strong><span>Student, assessment, grading and report data provide a clearer base for school decisions.</span></p>
          <a href="#intelligence">How Alama is building on that foundation <ArrowRight size={16} /></a>
        </div>
      </div>
    </section>
  );
}

function AcademicIntelligence() {
  return (
    <section className="alama-section alama-intelligence" id="intelligence">
      <div className="alama-container">
        <div className="alama-intelligence-heading">
          <div>
            <p className="alama-eyebrow">Academic intelligence</p>
            <h2>From recording results to understanding learner progress.</h2>
          </div>
          <p>Academic records can help a school ask better questions: who is progressing, where is a learner finding difficulty, and what support might help?</p>
        </div>
        <div className="alama-status-banner">
          <span className="alama-status-dot" />
          <p><strong>Today:</strong> Alama manages student, assessment, marks, grading, project-work and report records. It does not yet provide automated learner-trend alerts or intervention tracking.</p>
        </div>
        <div className="alama-roadmap-grid">
          <article className="alama-roadmap-card alama-roadmap-current">
            <Status>Available now</Status>
            <h3>A clearer academic record</h3>
            <p>Use consistent assessment and grading workflows to make learner results easier to review and share within a school.</p>
            <div className="alama-mini-flow">
              <span>Assessments</span><ArrowRight size={15} /><span>Results</span><ArrowRight size={15} /><span>Reports</span>
            </div>
          </article>
          <article className="alama-roadmap-card alama-roadmap-planned">
            <Status tone="planned">Planned direction</Status>
            <h3>Better visibility, earlier support</h3>
            <ul className="alama-simple-list">
              {futureIntelligence.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p className="alama-capability-note">These are product goals, not current automated features.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function SupportAndInclusion() {
  return (
    <section className="alama-section alama-support" id="inclusion">
      <div className="alama-container">
        <SectionHeading
          eyebrow="Learner support and inclusion"
          title="Technology should help schools see and support every learner."
        >
          Inclusion is a product commitment. The capabilities below describe a direction for Alama,
          not data collection or features currently enabled in the application.
        </SectionHeading>
        <div className="alama-support-grid">
          <article className="alama-support-card">
            <div className="alama-support-card-head">
              <span className="alama-icon-tile"><GraduationCap size={21} /></span>
              <Status tone="planned">Planned direction</Status>
            </div>
            <h3>Attendance and learner welfare</h3>
            <p>Attendance recording exists in the codebase but is disabled in the current product configuration. Attendance insights and broader learner-support workflows are not currently available.</p>
            <p className="alama-support-next">Future work may include attendance patterns and better visibility into academic engagement.</p>
          </article>
          <article className="alama-support-card" id="parent-engagement">
            <div className="alama-support-card-head">
              <span className="alama-icon-tile"><Users size={21} /></span>
              <Status tone="planned">Planned direction</Status>
            </div>
            <h3>Parent and school engagement</h3>
            <p>Alama does not currently include a parent portal or messaging integration. These are potential ways to give families a clearer view of relevant school information.</p>
            <ul className="alama-simple-list">
              {futureEngagement.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
          <article className="alama-support-card alama-support-card-wide">
            <div className="alama-support-card-head">
              <span className="alama-icon-tile"><ShieldCheck size={21} /></span>
              <Status tone="principle">Design principles</Status>
            </div>
            <h3>Inclusion, privacy and dignity</h3>
            <ul className="alama-simple-list alama-inclusion-list">
              {futureInclusion.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p className="alama-capability-note">No sensitive learner-support data collection is introduced by this website.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function RecordsAndConnectivity() {
  return (
    <>
      <section className="alama-section alama-verification">
        <div className="alama-container alama-verification-layout">
          <div>
            <p className="alama-eyebrow">Trust in academic records</p>
            <h2>Make school records easier to trust and verify.</h2>
            <p>Academic records should be clear, traceable and dependable. Stronger independent verification is a future direction for Alama.</p>
          </div>
          <div className="alama-verification-card">
            <Status tone="planned">Upcoming capability</Status>
            <h3>Verification is not live yet</h3>
            <p>Unique verification codes, working QR verification, cryptographic report fingerprints and blockchain-backed proofs are not currently operational. The printed QR area in the application is a placeholder.</p>
            <p className="alama-capability-note">Any future proof system should keep student records and personal information off-chain.</p>
          </div>
        </div>
      </section>
      <section className="alama-section alama-connectivity" id="connectivity">
        <div className="alama-container alama-connectivity-layout">
          <div className="alama-connectivity-mark"><Wifi size={30} aria-hidden="true" /></div>
          <div>
            <p className="alama-eyebrow">Designed for real school environments</p>
            <h2>Useful tools need to account for changing connections.</h2>
            <p>Alama uses Firestore’s persistent local cache. Previously accessed data may remain available on a device and sync when a connection returns; offline access depends on the workflow, device and data already cached.</p>
            <p className="alama-capability-note">A complete offline experience, reduced data use and SMS support are not being claimed as finished capabilities.</p>
          </div>
          <div className="alama-connectivity-points">
            <span><Check size={16} /> Local cache configured</span>
            <span><Check size={16} /> Synchronisation when connected</span>
            <span><Network size={16} /> Lightweight access is a design goal</span>
          </div>
        </div>
      </section>
    </>
  );
}

function Demonstration() {
  const workflows = [
    ['01', 'Set up the school', 'Organise students, classes, subjects and academic settings.'],
    ['02', 'Manage assessments', 'Create exams, enter marks and apply the relevant grading model.'],
    ['03', 'Review academic records', 'Generate report cards and broadsheets for school use.'],
  ];
  return (
    <section className="alama-section alama-demonstration">
      <div className="alama-container">
        <SectionHeading
          eyebrow="See Alama in context"
          title="A practical walkthrough, focused on your school."
        >
          Explore the workflows that are available today and discuss where the platform is headed.
        </SectionHeading>
        <div className="alama-workflow">
          {workflows.map(([number, title, description]) => (
            <article key={number}>
              <span className="alama-workflow-number">{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <div className="alama-demo-note">
          <div><p className="alama-eyebrow">Product demonstration</p><p>Current application screenshots are not included among the project assets. A live walkthrough can show the real interface without presenting a mock-up as the product.</p></div>
          <a className="alama-button alama-button-primary" href="#contact">Request a School Demo <ArrowRight size={17} /></a>
        </div>
      </div>
    </section>
  );
}

function WhoItServes() {
  const audiences = [
    ['School owners and administrators', 'Coordinate student information, school setup and day-to-day operations.'],
    ['Headteachers and academic leaders', 'Review assessment records and academic reporting across classes.'],
    ['Teachers', 'Manage student lists, assessments, marks and academic results.'],
    ['Parents and guardians', 'A future audience for relevant learner progress and school updates.'],
    ['Education institutions', 'A potential platform for stronger administrative and academic visibility.'],
  ];
  return (
    <section className="alama-section alama-audience">
      <div className="alama-container alama-audience-layout">
        <div>
          <p className="alama-eyebrow">Who Alama serves</p>
          <h2>Built around the people responsible for learning.</h2>
        </div>
        <div className="alama-audience-list">
          {audiences.map(([title, detail], index) => (
            <article key={title}>
              <span>0{index + 1}</span><div><h3>{title}</h3><p>{detail}</p></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  const aspirations = [
    'More efficient school administration',
    'Clearer visibility into academic progress',
    'Earlier support when learners need it',
    'More inclusive digital tools for schools',
  ];

  return (
    <section className="alama-section alama-about" id="about">
      <div className="alama-container alama-about-layout">
        <div className="alama-about-brand"><Brand light /><span>School systems<br />for better decisions.</span></div>
        <div>
          <p className="alama-eyebrow">Why Alama</p>
          <h2>Schools need more than a place to record marks.</h2>
          <p>They need connected systems that help manage their institutions, make sense of learner progress and support informed decisions.</p>
          <p>Alama’s vision is to make reliable, intelligent and inclusive school-management infrastructure accessible to schools across Africa—starting with the practical needs of secondary schools in Uganda.</p>
          <div className="alama-impact">
            <p className="alama-impact-label">What this vision is working toward</p>
            <ul>
              {aspirations.map((aspiration) => <li key={aspiration}><Check size={15} />{aspiration}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [requestName, setRequestName] = useState('');
  const [schoolName, setSchoolName] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const school = String(formData.get('school') || '').trim();
    const role = String(formData.get('role') || '').trim();
    const district = String(formData.get('district') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const message = `Hello, I would like to request an Alama school demo. My name is ${name}, role: ${role}, school: ${school}, district: ${district}. Phone: ${phone}.`;

    setRequestName(name);
    setSchoolName(school);
    setSubmitted(true);
    window.open(`https://wa.me/${CONTACT_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="alama-section alama-contact" id="contact">
      <div className="alama-container alama-contact-layout">
        <div>
          <p className="alama-eyebrow">Start a conversation</p>
          <h2>Build a better-connected school with Alama.</h2>
          <p>Tell us a little about your school. We’ll use WhatsApp to arrange a product demonstration with your team.</p>
          <a className="alama-contact-email" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL} <ArrowUpRight size={16} /></a>
        </div>
        <div className="alama-contact-card">
          {submitted ? (
            <div className="alama-contact-success" role="status">
              <span><Check size={22} /></span>
              <h3>Thanks, {requestName}.</h3>
              <p>Your demo request for {schoolName} is ready in WhatsApp. If it did not open, contact our team directly.</p>
              <a className="alama-button alama-button-secondary" href={`https://wa.me/${CONTACT_NUMBER}?text=${encodeURIComponent('Hello, I would like to request an Alama school demo.')}`} target="_blank" rel="noreferrer">
                Open WhatsApp <ArrowUpRight size={17} />
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h3>Request a School Demo</h3>
              <label>
                Your name
                <input name="name" autoComplete="name" required />
              </label>
              <label>
                School name
                <input name="school" autoComplete="organization" required />
              </label>
              <div className="alama-form-row">
                <label>
                  Your role
                  <select name="role" defaultValue="school-leader">
                    <option value="school-leader">School leader</option>
                    <option value="administrator">Administrator</option>
                    <option value="teacher">Teacher</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label>
                  District
                  <input name="district" autoComplete="address-level2" required />
                </label>
              </div>
              <label>
                Phone / WhatsApp
                <input name="phone" type="tel" autoComplete="tel" required />
              </label>
              <button className="alama-button alama-button-primary alama-form-submit" type="submit">
                Continue to WhatsApp <ArrowUpRight size={17} />
              </button>
              <p className="alama-form-note">Your details are included in a WhatsApp message to Alama when you continue.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="alama-footer">
      <div className="alama-container">
        <div className="alama-footer-main">
          <div>
            <Brand light />
            <p>Better school management.<br />Better learner outcomes.</p>
          </div>
          <div className="alama-footer-links">
            <h2>Explore</h2>
            {navigation.slice(1, 6).map(([href, label]) => <a href={href} key={href}>{label}</a>)}
          </div>
          <div className="alama-footer-links">
            <h2>Contact</h2>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <a href={`https://wa.me/${CONTACT_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp: +256 777 429 854</a>
            <span>Uganda</span>
          </div>
        </div>
        <div className="alama-footer-bottom">
          <span>© {new Date().getFullYear()} Alama</span>
          <a href="#top">Back to top <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="alama-landing">
      <Navigation />
      <main>
        <Hero />
        <TheChallenge />
        <Platform />
        <AcademicIntelligence />
        <SupportAndInclusion />
        <RecordsAndConnectivity />
        <Demonstration />
        <WhoItServes />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
