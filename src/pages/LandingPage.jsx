/**
 * AlamaLandingPage.jsx
 * Self-contained React component: copy this file into a React/Vite project,
 * import it, and render <AlamaLandingPage />. No icon or UI dependencies required.
 */
import { useState } from "react";

const styles = `@import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Manrope:wght@500;600;700;800&display=swap");

.alama-landing { --navy:#0B1733; --navy-2:#111f40; --amber:#F59E0B; --teal:#159a87; --ink:#18233d; --muted:#69738a; --line:#e7e9ef; --paper:#f7f8fa; }
* { scroll-behavior:smooth; }
.alama-landing { min-height:100vh; background:#fff; color:var(--ink); font-family:"DM Sans",sans-serif; }
button, input, select { font:inherit; }
button, a { -webkit-tap-highlight-color:transparent; }
h1,h2,h3,h4,.logo-word { font-family:"Manrope",sans-serif; }
.container { width:min(1180px,calc(100% - 48px)); margin-inline:auto; }
.size-4 { width:16px; height:16px; }.size-5 { width:20px; height:20px; }
.nav-shell { position:fixed; top:0; width:100%; z-index:50; background:rgba(255,255,255,.86); backdrop-filter:blur(18px); border-bottom:1px solid rgba(11,23,51,.08); }
.nav-wrap { width:min(1240px,calc(100% - 48px)); height:72px; margin:auto; display:flex; align-items:center; justify-content:space-between; }
.logo-word { font-size:23px; font-weight:800; letter-spacing:-1px; text-decoration:none; }
.nav-links { display:flex; gap:30px; }.nav-links a,.text-button { color:#5c6579; font-size:14px; font-weight:500; text-decoration:none; transition:.2s; }.nav-links a:hover,.text-button:hover { color:var(--navy); }
.nav-actions { display:flex; gap:18px; align-items:center; }.menu-button { display:none; color:var(--navy); background:none; border:0; padding:8px; }
.button { min-height:44px; padding:0 20px; border-radius:9px; display:inline-flex; align-items:center; justify-content:center; gap:8px; border:1px solid transparent; font-size:14px; font-weight:600; text-decoration:none; cursor:pointer; transition:transform .2s,background .2s,box-shadow .2s; }
.button:hover { transform:translateY(-1px); }.button-dark { background:var(--navy); color:#fff; box-shadow:0 7px 18px rgba(11,23,51,.15); }.button-dark:hover { background:#16254a; }
.button-amber { background:var(--amber); color:var(--navy); box-shadow:0 10px 25px rgba(245,158,11,.24); }.button-amber:hover { background:#ffad19; }
.button-ghost { color:white; border-color:rgba(255,255,255,.28); background:rgba(255,255,255,.05); }.button-ghost:hover { background:rgba(255,255,255,.1); }
.button-outline { color:var(--navy); border-color:#dfe3eb; background:white; }
.mobile-nav { padding:16px 24px 24px; background:white; border-top:1px solid var(--line); display:flex; flex-direction:column; gap:4px; }.mobile-nav>a:not(.button) { padding:12px 4px; color:var(--ink); text-decoration:none; }
.hero { position:relative; overflow:hidden; padding:154px 0 0; background:var(--navy); color:white; }
.hero:before { content:""; position:absolute; inset:0; opacity:.25; background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px); background-size:48px 48px; mask-image:linear-gradient(to bottom,black,transparent 80%); }
.hero-glow { position:absolute; width:700px; height:500px; border-radius:50%; background:rgba(245,158,11,.10); filter:blur(90px); top:-220px; left:50%; transform:translateX(-50%); }
.hero-copy { position:relative; text-align:center; z-index:1; }.eyebrow,.kicker { color:#99640c; font-size:12px; font-weight:700; letter-spacing:.15em; text-transform:uppercase; }.eyebrow { display:inline-flex; align-items:center; gap:9px; color:#f6b83f; background:rgba(245,158,11,.08); border:1px solid rgba(245,158,11,.2); border-radius:50px; padding:8px 12px; }.eyebrow span { width:6px; height:6px; border-radius:50%; background:var(--amber); box-shadow:0 0 0 4px rgba(245,158,11,.12); }
.hero h1 { font-size:clamp(48px,6.4vw,78px); line-height:1.05; letter-spacing:-.06em; margin:28px 0 22px; font-weight:700; }.hero h1 em { color:var(--amber); font-style:normal; }
.hero-copy>p { max-width:700px; margin:0 auto; color:#b9c2d5; font-size:19px; line-height:1.7; }.hero-actions { display:flex; justify-content:center; gap:12px; margin-top:34px; }.hero-actions .button { min-height:50px; padding-inline:24px; }
.sample-link { display:inline-flex; align-items:center; gap:7px; margin-top:19px; border:0; background:none; color:#9faac0; font-size:13px; cursor:pointer; }.sample-link:hover { color:#fff; }
.product-stage { position:relative; height:610px; margin-top:78px; }.dashboard-window { position:absolute; inset:0 6% -25px; border:1px solid rgba(255,255,255,.2); border-radius:16px 16px 0 0; background:#f6f7f9; box-shadow:0 -20px 60px rgba(0,0,0,.25); overflow:hidden; display:flex; color:var(--ink); }
.dash-side { width:190px; background:#0e1b38; padding:27px 22px; display:flex; flex-direction:column; }.dash-side .logo-word { font-size:20px; }.dash-side-links { display:flex; flex-direction:column; gap:8px; margin-top:50px; }.dash-side-links span { display:flex; gap:10px; align-items:center; color:#8793ac; font-size:12px; padding:10px; border-radius:6px; }.dash-side-links span.active { color:white; background:rgba(255,255,255,.08); }.dash-side-links svg { width:15px; }.dash-profile { margin-top:auto; display:flex; align-items:center; gap:9px; color:white; font-size:10px; }.dash-profile i,.avatar { width:30px; height:30px; display:grid; place-items:center; border-radius:50%; background:#f6c15a; color:var(--navy); font-style:normal; font-size:10px; font-weight:700; }.dash-profile span { display:flex; flex-direction:column; }.dash-profile small { color:#78849e; margin-top:2px; }
.dash-main { flex:1; padding-bottom:30px; }.dash-top { height:65px; border-bottom:1px solid #e5e7eb; display:flex; align-items:center; justify-content:space-between; padding:0 32px; font-size:13px; font-weight:700; background:white; }.dash-greeting { padding:32px 35px 20px; }.dash-greeting small { color:#a06a0e; font-size:9px; letter-spacing:.13em; font-weight:700; }.dash-greeting h3 { margin:7px 0 2px; font-size:23px; letter-spacing:-.03em; }.dash-greeting p { margin:0; color:#7b8497; font-size:11px; }
.metric-row { margin:0 35px; display:grid; grid-template-columns:repeat(3,1fr); background:white; border:1px solid #e8eaf0; border-radius:10px; }.metric-row>div { padding:20px; display:flex; flex-direction:column; border-right:1px solid #eee; }.metric-row>div:last-child { border:0; }.metric-row small { font-size:8px; color:#8891a4; letter-spacing:.1em; }.metric-row strong { font:700 26px "Manrope"; color:var(--navy); margin:7px 0; }.metric-row em { color:var(--teal); font-size:9px; font-style:normal; }
.progress-panel { margin:18px 35px; padding:18px 20px; border:1px solid #e8eaf0; border-radius:10px; background:#fff; }.progress-panel>div:first-child { display:flex; justify-content:space-between; font-size:10px; margin-bottom:18px; }.progress-panel>div:first-child span { color:#9a6812; }.progress-line { display:grid; grid-template-columns:30px 1fr 30px; align-items:center; gap:10px; margin:13px 0; font-size:9px; }.progress-line i { height:5px; background:#eef0f3; border-radius:5px; overflow:hidden; }.progress-line i span { display:block; height:100%; background:var(--amber); }.progress-line small { color:#7d8799; }
.floating-report { position:absolute; width:430px; right:1%; top:70px; padding:10px; border-radius:13px; background:rgba(255,255,255,.85); box-shadow:0 25px 70px rgba(6,14,35,.35); backdrop-filter:blur(10px); transform:rotate(1.4deg); }.level-toggle { display:flex; gap:4px; background:#eef0f4; padding:3px; border-radius:7px; margin-bottom:8px; }.level-toggle button { flex:1; border:0; background:none; color:#788196; border-radius:5px; padding:7px; font-size:10px; cursor:pointer; }.level-toggle button.active { background:white; color:var(--navy); box-shadow:0 1px 4px #ccd1dc; font-weight:700; }
.report-card { background:white; color:var(--ink); border:1px solid #e2e5eb; border-radius:10px; overflow:hidden; box-shadow:0 18px 45px rgba(5,15,40,.12); }.report-head { display:flex; align-items:center; gap:12px; padding:19px 22px; border-bottom:1px solid #e8eaf0; }.school-crest { width:42px; height:42px; display:grid; place-items:center; color:var(--amber); background:var(--navy); border-radius:7px; font:700 11px "Manrope"; }.report-head>div:nth-child(2) { display:flex; flex-direction:column; }.report-head strong { font:700 12px "Manrope"; }.report-head span { color:#8b93a3; font-size:9px; margin-top:2px; }.report-head .verified { margin-left:auto; color:#087d6c; display:flex; align-items:center; gap:5px; background:#e9f7f4; border-radius:30px; padding:5px 8px; font-size:8px; font-weight:700; }.verified i { width:5px; height:5px; background:var(--teal); border-radius:50%; }
.student-meta { display:grid; grid-template-columns:1fr 1fr; padding:12px 22px; gap:8px 20px; background:#fafbfc; border-bottom:1px solid #eef0f3; }.student-meta span { color:#9299a8; font-size:8px; text-transform:uppercase; letter-spacing:.06em; }.student-meta b { color:#303a50; margin-left:5px; text-transform:none; letter-spacing:0; }
.report-table-wrap { margin:13px 17px; border-radius:6px; transition:.2s; }.report-table { width:100%; border-collapse:collapse; font-size:9px; }.report-table th { background:#f4f5f7; color:#778094; text-align:left; font-weight:600; }.report-table th,.report-table td { padding:7px 8px; border-bottom:1px solid #eceef2; }.report-table th:not(:first-child),.report-table td:not(:first-child) { text-align:center; }.grade { display:inline-grid; min-width:19px; height:19px; padding:0 4px; place-items:center; background:#e9f7f4; color:#087d6c; border-radius:4px; }
.report-foot { display:flex; padding:3px 17px 17px; gap:12px; align-items:stretch; }.comment { flex:1; padding:9px; background:#fffaef; border:1px solid #f8e8c0; border-radius:6px; }.comment small { color:#97600a; font-size:7px; text-transform:uppercase; font-weight:700; }.comment p { margin:3px 0 0; color:#697285; font-size:8px; line-height:1.4; }.qr { width:58px; display:flex; flex-direction:column; text-align:center; align-items:center; justify-content:center; border:1px solid #e2e5ea; border-radius:6px; }.qr span { font-size:28px; line-height:26px; color:var(--navy); }.qr small { font-size:6px; color:#8b93a3; }.report-highlight { outline:2px solid var(--amber); outline-offset:2px; border-radius:5px; }
.section { padding:118px 0; }.section-heading { text-align:center; max-width:760px; margin:0 auto 62px; }.section-heading h2,.sample-grid h2,.pricing-head h2,.faq-grid h2,.demo-grid h2 { margin:16px 0; color:var(--navy); font-size:clamp(34px,4vw,50px); line-height:1.14; letter-spacing:-.05em; }.section-heading p,.section-lead,.pricing-head p,.faq-grid>div>p,.demo-grid>div>p { color:var(--muted); font-size:17px; line-height:1.65; margin:0; }.feature-grid { display:grid; grid-template-columns:repeat(3,1fr); border-top:1px solid var(--line); border-left:1px solid var(--line); }.feature { position:relative; padding:38px 34px 42px; min-height:260px; border-right:1px solid var(--line); border-bottom:1px solid var(--line); }.feature-number { position:absolute; top:24px; right:25px; color:#b8beca; font-size:10px; }.feature-icon,.step-icon { width:42px; height:42px; display:grid; place-items:center; background:#fff8e9; color:#a56b0a; border-radius:9px; }.feature h3,.steps h3 { color:var(--navy); font-size:17px; margin:26px 0 10px; letter-spacing:-.02em; }.feature p,.steps p { margin:0; color:var(--muted); font-size:14px; line-height:1.7; }
.section-dark { position:relative; background:var(--navy); overflow:hidden; color:white; }.section-dark:after { content:""; position:absolute; width:500px; height:500px; border-radius:50%; background:rgba(245,158,11,.08); filter:blur(90px); bottom:-300px; right:-100px; }.kicker-dark { color:#f6b53b; }.sample-grid { display:grid; grid-template-columns:.84fr 1.16fr; gap:105px; align-items:center; position:relative; z-index:1; }.sample-grid h2 { color:white; }.section-lead { color:#aeb8cc; }.showcase-tabs { margin-top:42px; border-top:1px solid rgba(255,255,255,.12); }.showcase-tabs button { width:100%; display:grid; grid-template-columns:28px 1fr 20px; gap:9px; align-items:center; text-align:left; color:#7f8ba4; background:none; border:0; border-bottom:1px solid rgba(255,255,255,.12); padding:17px 0; cursor:pointer; font-weight:500; }.showcase-tabs button span { font-size:9px; }.showcase-tabs button svg { width:16px; opacity:0; }.showcase-tabs button.active { color:white; }.showcase-tabs button.active span { color:var(--amber); }.showcase-tabs button.active svg { opacity:1; color:var(--amber); }.active-detail { display:flex; gap:11px; margin-top:24px; color:#b9c2d3; font-size:12px; line-height:1.55; }.active-detail>svg { color:var(--teal); width:18px; flex:none; }.active-detail p { margin:0; }.active-detail strong { display:block; color:white; margin-bottom:3px; }
.sample-paper-wrap { position:relative; padding:22px; background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.1); border-radius:16px; }.sample-paper-wrap .report-card { transform:rotate(-1deg); }.document-chip { position:absolute; right:-28px; bottom:45px; display:flex; align-items:center; gap:9px; padding:11px 14px; background:white; color:var(--navy); border-radius:8px; box-shadow:0 12px 35px rgba(0,0,0,.28); font-size:10px; font-weight:700; }.document-chip svg { color:var(--teal); }.document-chip span { display:flex; flex-direction:column; }.document-chip small { color:#8d95a5; font-size:7px; margin-top:2px; font-weight:400; }
.align-left { text-align:left; margin-left:0; max-width:580px; }.steps { display:grid; grid-template-columns:repeat(3,1fr); margin-top:65px; }.steps article { position:relative; padding-right:75px; }.steps article>span { font:700 11px "Manrope"; color:#b8bdc8; }.step-icon { margin-top:24px; }.steps h3 { font-size:19px; }.step-line { position:absolute; height:1px; background:#dde0e6; top:67px; left:62px; right:15px; }.step-line:after { content:""; position:absolute; right:0; top:-3px; width:7px; height:7px; border-top:1px solid #c5cad4; border-right:1px solid #c5cad4; transform:rotate(45deg); }
.pricing-section { background:#101d3b; color:white; }.pricing-head { display:flex; justify-content:space-between; align-items:end; margin-bottom:54px; }.pricing-head h2 { color:white; }.pricing-head p { color:#a7b0c4; }.price-toggle { display:flex; background:rgba(255,255,255,.07); padding:4px; border-radius:9px; }.price-toggle button { background:none; border:0; color:#929db2; padding:10px 15px; font-size:12px; border-radius:6px; cursor:pointer; }.price-toggle button.active { background:white; color:var(--navy); }.price-toggle span { color:#bb7809; font-size:9px; margin-left:4px; }
.pricing-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; align-items:stretch; }.price-card { position:relative; background:white; color:var(--ink); border-radius:12px; padding:30px; display:flex; flex-direction:column; }.price-card.popular { box-shadow:inset 0 3px 0 var(--amber); }.popular-label { color:#9b650b; font-size:9px; letter-spacing:.13em; font-weight:800; margin-bottom:12px; }.price-card h3 { color:var(--navy); margin:0 0 5px; font-size:20px; }.price-card>p { color:#7c8597; font-size:12px; margin:0; }.price { font:700 26px "Manrope"; color:var(--navy); margin:27px 0; letter-spacing:-.04em; }.price small { display:block; color:#8b93a3; font:400 10px "DM Sans"; margin-top:4px; letter-spacing:0; }.price-card ul { padding:23px 0; margin:0 0 25px; border-top:1px solid var(--line); list-style:none; flex:1; }.price-card li { display:flex; gap:9px; margin:12px 0; color:#596277; font-size:12px; }.price-card li svg { color:var(--teal); width:15px; flex:none; }.onboarding { display:flex; justify-content:center; align-items:center; gap:10px; color:#b7c0d2; margin-top:32px; font-size:13px; }.onboarding svg { color:var(--amber); }.onboarding strong { color:white; }
.faq-section { background:#f7f8fa; }.faq-grid { display:grid; grid-template-columns:.7fr 1.3fr; gap:100px; align-items:start; }.faq-grid>div>h2 { font-size:44px; }.faq-grid>div>a { display:inline-flex; gap:7px; align-items:center; color:#9a640b; font-size:13px; font-weight:600; text-decoration:none; margin-top:22px; }.faq-list { border-top:1px solid #dfe2e8; }.faq-list article { border-bottom:1px solid #dfe2e8; }.faq-list button { width:100%; display:flex; align-items:center; justify-content:space-between; background:none; border:0; padding:22px 0; color:var(--navy); text-align:left; cursor:pointer; font-weight:600; }.faq-list button svg { width:17px; transition:.2s; }.faq-list article.open button svg { transform:rotate(180deg); }.faq-list article p { color:var(--muted); font-size:14px; line-height:1.7; margin:-7px 35px 22px 0; }
.demo-section { padding:105px 0; background:#fff; }.demo-grid { display:grid; grid-template-columns:1fr 1fr; gap:105px; align-items:center; }.demo-grid>div>h2 { font-size:48px; }.demo-points { display:flex; flex-wrap:wrap; gap:17px; margin-top:28px; }.demo-points span { display:flex; align-items:center; gap:6px; color:#5e687c; font-size:12px; }.demo-points svg { width:14px; color:var(--teal); }
.demo-card { border:1px solid var(--line); border-radius:14px; padding:35px; box-shadow:0 20px 60px rgba(20,32,61,.08); }.demo-card form { display:flex; flex-direction:column; gap:16px; }.form-row { display:grid; grid-template-columns:1fr 1fr; gap:13px; }.demo-card label { display:flex; flex-direction:column; gap:7px; color:#414b60; font-size:11px; font-weight:600; }.demo-card input,.demo-card select { height:43px; border:1px solid #dfe2e8; border-radius:7px; padding:0 12px; color:var(--navy); background:white; outline:none; font-size:12px; }.demo-card input:focus,.demo-card select:focus { border-color:var(--amber); box-shadow:0 0 0 3px rgba(245,158,11,.1); }.form-submit { width:100%; margin-top:5px; }.demo-card form>small { color:#969dac; text-align:center; font-size:9px; }.success-state { text-align:center; padding:20px 5px; }.success-state>div { width:52px; height:52px; display:grid; place-items:center; border-radius:50%; color:#087d6c; background:#e9f7f4; margin:0 auto; }.success-state h3 { color:var(--navy); font-size:22px; }.success-state p { color:var(--muted); font-size:13px; line-height:1.6; margin-bottom:25px; }
footer { background:#08132b; color:white; padding:70px 0 28px; }.footer-main { display:grid; grid-template-columns:2fr 1fr 1.2fr 1.2fr; gap:50px; padding-bottom:55px; }.footer-main>div { display:flex; flex-direction:column; align-items:flex-start; gap:10px; }.footer-main>div:first-child p { color:#7f8aa0; font-size:13px; line-height:1.6; }.footer-main h4 { font-size:11px; color:white; margin:3px 0 12px; text-transform:uppercase; letter-spacing:.1em; }.footer-main a,.footer-main span { color:#8590a5; text-decoration:none; font-size:12px; }.footer-main a:hover { color:white; }.footer-bottom { display:flex; justify-content:space-between; padding-top:25px; border-top:1px solid rgba(255,255,255,.1); color:#626e85; font-size:10px; }.footer-bottom div { display:flex; gap:20px; }.footer-bottom a { color:#778399; text-decoration:none; }
.whatsapp { position:fixed; z-index:40; right:22px; bottom:22px; width:48px; height:48px; display:grid; place-items:center; color:white; background:var(--teal); border-radius:50%; box-shadow:0 10px 30px rgba(6,125,108,.3); transition:.2s; }.whatsapp:hover { transform:translateY(-2px); background:#0c8877; }
@media(max-width:900px) {
  .nav-links,.desktop-only { display:none; }.menu-button { display:block; }.hero { padding-top:130px; }.product-stage { height:550px; }.dashboard-window { inset:0 0 -20px; }.floating-report { width:390px; right:-12px; }.dash-side { width:150px; }.feature-grid { grid-template-columns:repeat(2,1fr); }.sample-grid,.faq-grid,.demo-grid { grid-template-columns:1fr; gap:65px; }.sample-grid { max-width:650px; }.pricing-grid { grid-template-columns:1fr; max-width:600px; margin:auto; }.pricing-head { align-items:start; gap:30px; }.footer-main { grid-template-columns:2fr 1fr 1fr; }.footer-main>div:last-child { display:none; }
}
@media(max-width:640px) {
  .container,.nav-wrap { width:min(100% - 32px,1180px); }.nav-wrap { height:64px; }.hero { padding-top:112px; }.hero h1 { font-size:45px; }.hero-copy>p { font-size:16px; }.hero-actions { flex-direction:column; }.hero-actions .button { width:100%; }.product-stage { height:510px; margin-top:55px; }.dashboard-window { display:block; inset:0 -60px -20px 0; }.dash-side { display:none; }.dash-main { width:100%; }.metric-row,.progress-panel { margin-inline:20px; }.dash-greeting { padding-inline:20px; }.floating-report { top:215px; right:-35px; width:350px; }.report-compact .report-head { padding:12px; }.report-compact .student-meta { padding:9px 12px; }.report-compact .report-foot { display:none; }.report-compact .report-table-wrap { margin:8px; }.section { padding:82px 0; }.section-heading { margin-bottom:42px; }.section-heading h2,.sample-grid h2,.pricing-head h2,.faq-grid>div>h2,.demo-grid>div>h2 { font-size:34px; }.feature-grid { grid-template-columns:1fr; }.feature { min-height:auto; }.sample-paper-wrap { padding:10px; }.document-chip { right:-8px; bottom:25px; }.steps { grid-template-columns:1fr; gap:45px; }.steps article { padding-right:0; }.step-line { display:none; }.pricing-head { flex-direction:column; }.price-toggle { width:100%; }.price-toggle button { flex:1; }.onboarding { align-items:flex-start; text-align:left; }.faq-grid,.demo-grid { gap:46px; }.form-row { grid-template-columns:1fr; }.demo-card { padding:24px 19px; }.footer-main { grid-template-columns:1fr 1fr; }.footer-main>div:first-child { grid-column:1/-1; }.footer-bottom { flex-direction:column; gap:14px; }.whatsapp { right:16px; bottom:16px; }
}
@media(prefers-reduced-motion:reduce) { * { scroll-behavior:auto; } }

.logo-light { color:#fff; } .logo-dark { color:#0B1733; }
`;

function Icon({ name, className = "size-5" }) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    download: <><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>,
    file: <><path d="M6 2h8l4 4v16H6z" /><path d="M14 2v5h5M9 13h6M9 17h4" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1z" />,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m9 12 2 2 4-4" /></>,
    spark: <path d="m12 3-1.4 4.1A5 5 0 0 1 7.5 10L3 12l4.5 2a5 5 0 0 1 3.1 2.9L12 21l1.4-4.1a5 5 0 0 1 3.1-2.9l4.5-2-4.5-2a5 5 0 0 1-3.1-2.9z" />,
    upload: <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M5 20h14" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
    x: <path d="M6 6l12 12M18 6 6 18" />,
  };
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Logo({ light = false }) {
  return (
    <a href="#top" className={`logo-word ${light ? "logo-light" : "logo-dark"}`} aria-label="Alama home">
      Alama<span className="text-[#F59E0B]">.</span>
    </a>
  );
}

const navLinks = [
  ["#features", "Features"],
  ["#sample-reports", "Sample Reports"],
  ["#how-it-works", "How It Works"],
  ["#pricing", "Pricing"],
  ["#faq", "FAQ"],
];

const oRows = [
  ["Mathematics", "16", "68", "84", "A"],
  ["English Language", "15", "60", "75", "B"],
  ["Physics", "17", "70", "87", "A"],
  ["Chemistry", "14", "64", "78", "B"],
  ["Entrepreneurship", "18", "72", "90", "A"],
];

const aRows = [
  ["Mathematics", "Principal", "A", "6"],
  ["Physics", "Principal", "B", "5"],
  ["Chemistry", "Principal", "B", "5"],
  ["General Paper", "Subsidiary", "1", "1"],
  ["ICT", "Subsidiary", "1", "1"],
];

function ReportCard({ level = "O", compact = false, active = "" }) {
  const rows = level === "O" ? oRows : aRows;
  return (
    <div className={`report-card ${compact ? "report-compact" : ""}`}>
      <div className="report-head">
        <div className="school-crest">SMS</div>
        <div><strong>St. Mary&apos;s Secondary School</strong><span>Labor Omnia Vincit</span></div>
        <span className="verified"><i /> Verified</span>
      </div>
      <div className="student-meta">
        <span>Name <b>{level === "O" ? "Aisha Namusoke" : "Emmanuel Okello"}</b></span>
        <span>Class <b>{level === "O" ? "S.3 East" : "S.5 Science"}</b></span>
        <span>Term <b>Term Two, 2026</b></span>
        <span>Student no. <b>SMS/2026/0147</b></span>
      </div>
      <div className={`report-table-wrap ${active === "calculation" ? "report-highlight" : ""}`}>
        <table className="report-table">
          <thead><tr>{(level === "O" ? ["Subject", "AOI", "Exam", "Total", "Grade"] : ["Subject", "Level", "Grade", "Points"]).map((head) => <th key={head}>{head}</th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{i === row.length - 1 ? <b className="grade">{cell}</b> : cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <div className="report-foot">
        <div className={`comment ${active === "comments" ? "report-highlight" : ""}`}><small>Headteacher&apos;s comment</small><p>A disciplined and hardworking learner. Keep up the excellent performance.</p></div>
        <div className={`qr ${active === "verification" ? "report-highlight" : ""}`} aria-label="Verification QR code"><span>▦</span><small>Scan to verify</small></div>
      </div>
    </div>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav-shell">
      <nav className="nav-wrap">
        <Logo />
        <div className="nav-links">{navLinks.map(([href, label]) => <a href={href} key={href}>{label}</a>)}</div>
        <div className="nav-actions">
          <a className="text-button desktop-only" href="#product">Live Demo</a>
          <a className="button button-dark desktop-only" href="https://wa.me/256777429854?text=Hello%2C%20I%20would%20like%20to%20request%20access%20to%20Alama." target="_blank" rel="noreferrer">Request Access <Icon name="arrow" className="size-4" /></a>
        </div>
        <div>
          <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}><Icon name={open ? "x" : "menu"} /></button>
        </div>
      </nav>
      {open && <div className="mobile-nav">{navLinks.map(([href, label]) => <a href={href} onClick={() => setOpen(false)} key={href}>{label}</a>)}<a className="button button-dark" href="https://wa.me/256777429854?text=Hello%2C%20I%20would%20like%20to%20request%20access%20to%20Alama." target="_blank" rel="noreferrer">Contact Our Team</a></div>}
    </header>
  );
}

function DashboardPreview() {
  const [level, setLevel] = useState("O");
  return (
    <div className="product-stage" id="product">
      <div className="dashboard-window">
        <aside className="dash-side">
          <Logo light />
          <div className="dash-side-links"><span className="active"><Icon name="grid" /> Overview</span><span><Icon name="users" /> Students</span><span><Icon name="file" /> Reports</span></div>
          <div className="dash-profile"><i>GN</i><span>Grace Nakato<small>Administrator</small></span></div>
        </aside>
        <div className="dash-main">
          <div className="dash-top"><span>Overview</span><div className="avatar">GN</div></div>
          <div className="dash-greeting"><small>TERM TWO, 2026</small><h3>Good morning, Grace</h3><p>Here&apos;s how reporting is progressing.</p></div>
          <div className="metric-row"><div><small>REPORTS READY</small><strong>286</strong><em>+42 this week</em></div><div><small>MARKS SUBMITTED</small><strong>92%</strong><em>18 pending</em></div><div><small>VERIFIED</small><strong>264</strong><em>All records secure</em></div></div>
          <div className="progress-panel"><div><strong>Submission progress</strong><span>View classes</span></div>{[["S.1", 96], ["S.2", 84], ["S.3", 91]].map(([name, value]) => <div className="progress-line" key={name}><b>{name}</b><i><span style={{ width: `${value}%` }} /></i><small>{value}%</small></div>)}</div>
        </div>
      </div>
      <div className="floating-report">
        <div className="level-toggle"><button onClick={() => setLevel("O")} className={level === "O" ? "active" : ""}>O-Level</button><button onClick={() => setLevel("A")} className={level === "A" ? "active" : ""}>A-Level</button></div>
        <ReportCard level={level} compact />
      </div>
    </div>
  );
}

function Hero() {
  const downloadSample = () => {
    const content = `ALAMA SAMPLE REPORT\n\nSt. Mary's Secondary School\nStudent: Aisha Namusoke | Class: S.3 East | Term Two, 2026\n\n${oRows.map((r) => r.join(" | ")).join("\n")}\n\nGenerated by Alama — sample academic report.`;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
    link.download = "Alama-Sample-Report.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return (
    <section className="hero" id="top">
      <div className="hero-glow" />
      <div className="container hero-copy">
        <div className="eyebrow"><span /> Academic reporting for secondary schools</div>
        <h1>Academic reporting,<br /><em>reimagined.</em></h1>
        <p>Generate professional academic reports, streamline school reporting workflows, and make academic records easier to verify — all in one platform.</p>
        <div className="hero-actions"><a className="button button-amber" href="#demo">Get Started <Icon name="arrow" className="size-4" /></a><a className="button button-ghost" href="#product">Explore the Platform</a></div>
        <button className="sample-link" onClick={downloadSample}><Icon name="download" className="size-4" /> Download sample report</button>
      </div>
      <div className="container"><DashboardPreview /></div>
    </section>
  );
}

const features = [
  ["spark", "Curriculum-ready calculations", "Automate NLSC AOI weighting, grades, and UACE points with clear, consistent calculations."],
  ["file", "Professional report generation", "Create print-ready, school-branded reports for a class or an entire stream in a few clicks."],
  ["users", "Connected staff workflows", "Give subject teachers, class teachers, and administrators the right view for their role."],
  ["shield", "Verifiable academic records", "Add a unique verification code to each report, making records easier to confirm and trust."],
  ["phone", "Made for every device", "A focused interface that works smoothly across laptops, tablets, and mobile phones."],
  ["grid", "One organised workspace", "Manage students, subjects, marks, comments, approvals, and reports from one place."],
];

function Features() {
  return (
    <section className="section" id="features">
      <div className="container">
        <div className="section-heading"><div className="kicker">THE PLATFORM</div><h2>Everything your reporting team needs.<br />Nothing it doesn&apos;t.</h2><p>Replace fragmented spreadsheets and manual checks with one calm, reliable workflow.</p></div>
        <div className="feature-grid">{features.map(([icon, title, text], index) => <article className="feature" key={title}><span className="feature-number">0{index + 1}</span><div className="feature-icon"><Icon name={icon} /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div>
    </section>
  );
}

const showcaseTabs = [
  ["calculation", "Automatic calculations", "AOI, exams, totals, grades, and points are calculated consistently as marks are entered."],
  ["comments", "Structured comments", "Teacher and headteacher comments sit neatly alongside the academic record."],
  ["verification", "Built-in verification", "Each report includes a unique visual verification marker for quick, trusted checks."],
];

function SampleReports() {
  const [active, setActive] = useState("calculation");
  const item = showcaseTabs.find(([id]) => id === active);
  return (
    <section className="section section-dark" id="sample-reports">
      <div className="container sample-grid">
        <div>
          <div className="kicker kicker-dark">SAMPLE REPORTS</div>
          <h2>Reports that look as credible as the records they carry.</h2>
          <p className="section-lead">Polished, readable, and ready to share. Select a detail to see how each report brings clarity and trust together.</p>
          <div className="showcase-tabs">{showcaseTabs.map(([id, title], index) => <button className={active === id ? "active" : ""} onClick={() => setActive(id)} key={id}><span>0{index + 1}</span>{title}<Icon name="arrow" /></button>)}</div>
          <div className="active-detail"><Icon name="check" /><p><strong>{item[1]}</strong>{item[2]}</p></div>
        </div>
        <div className="sample-paper-wrap"><ReportCard active={active} /><div className="document-chip"><Icon name="shield" /><span>Record verified<small>Unique report ID</small></span></div></div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    ["upload", "Set up and import", "Add student lists, classes, subjects, and your school’s grading structure."],
    ["users", "Enter and review marks", "Teachers submit scores while class teachers and administrators track progress."],
    ["file", "Approve and publish", "Review completed records, lock results, and generate polished reports."],
  ];
  return (
    <section className="section" id="how-it-works"><div className="container">
      <div className="section-heading align-left"><div className="kicker">A SIMPLER WORKFLOW</div><h2>From raw marks to ready reports.</h2><p>Three clear stages keep every member of your academic team moving together.</p></div>
      <div className="steps">{steps.map(([icon, title, text], i) => <article key={title}><span>0{i + 1}</span><div className="step-icon"><Icon name={icon} /></div><h3>{title}</h3><p>{text}</p>{i < 2 && <i className="step-line" />}</article>)}</div>
    </div></section>
  );
}

const plans = [
  { name: "Starter", sub: "Up to 300 Students", price: 350000, features: ["O & A-Level reports", "Bulk PDF generation", "Email/WhatsApp support"] },
  { name: "Standard", sub: "301 – 800 Students", price: 600000, popular: true, features: ["Everything in Starter", "Custom report layout", "SMS/WhatsApp parent sharing", "On-site staff training"] },
  { name: "Enterprise", sub: "800+ Students / Multi-Campus", price: "Custom", features: ["Dedicated account support", "Priority setup", "Custom SLA"] },
];

function Pricing() {
  const [annual, setAnnual] = useState(false);
  return (
    <section className="section pricing-section" id="pricing"><div className="container">
      <div className="pricing-head"><div><div className="kicker kicker-dark">SIMPLE PRICING</div><h2>Built to fit your school.</h2><p>Transparent pricing in UGX, with no hidden setup fees.</p></div><div className="price-toggle"><button className={!annual ? "active" : ""} onClick={() => setAnnual(false)}>Per term</button><button className={annual ? "active" : ""} onClick={() => setAnnual(true)}>Annual <span>Save 15%</span></button></div></div>
      <div className="pricing-grid">{plans.map((plan) => {
        const price = typeof plan.price === "number" ? (annual ? plan.price * 0.85 : plan.price) : plan.price;
        return <article className={`price-card ${plan.popular ? "popular" : ""}`} key={plan.name}>{plan.popular && <div className="popular-label">MOST POPULAR</div>}<h3>{plan.name}</h3><p>{plan.sub}</p><div className="price">{typeof price === "number" ? <>UGX {price.toLocaleString()}<small>/ term{annual ? ", billed yearly" : ""}</small></> : price}</div><ul>{plan.features.map((feature) => <li key={feature}><Icon name="check" />{feature}</li>)}</ul><a className={`button ${plan.popular ? "button-amber" : "button-outline"}`} href={plan.name === "Enterprise" ? "https://wa.me/256700123456?text=Hello%2C%20I%20would%20like%20a%20quote%20for%20Alama%20at%20our%20school." : "#demo"} target={plan.name === "Enterprise" ? "_blank" : undefined}>{plan.name === "Enterprise" ? "Get Quote" : plan.name === "Standard" ? "Contact Sales" : "Start Free Trial"} <Icon name="arrow" className="size-4" /></a></article>;
      })}</div>
      <div className="onboarding"><Icon name="spark" /><p><strong>Free Term 1 onboarding and staff training.</strong> We&apos;ll help your team get set up and confident.</p></div>
    </div></section>
  );
}

const faqs = [
  ["Can we customize the report layout to match our current school format?", "Yes. Alama allows customization of report layouts—you can add your school crest, grading scale, and signature blocks to match your existing format."],
  ["What happens if internet drops while teachers are entering marks?", "The interface is designed to be offline-resilient. Marks entered locally sync when connectivity returns, protecting work during temporary connection drops."],
  ["Do you train our teachers at school?", "Yes. On-site staff training is included with Standard and Enterprise onboarding, and free Term 1 onboarding is available for all schools."],
  ["How secure is our student data?", "Student records are handled through role-based access, so staff members only see the areas they need for their work."],
  ["Does Alama support both O-Level (NLSC) and A-Level (UACE)?", "Yes. Alama supports NLSC AOI and exam weighting, alongside A-Level UACE grading with Principal and Subsidiary points."],
  ["How do we pay, and can we try before committing?", "Plans are billed per term in UGX via Mobile Money, bank transfer, or cheque. Annual billing saves 15%, and schools can request a demo before committing."],
];

function FAQ() {
  const [opened, setOpened] = useState(0);
  return (
    <section className="section faq-section" id="faq"><div className="container faq-grid"><div><div className="kicker">QUESTIONS, ANSWERED</div><h2>Everything you need to know.</h2><p>Can&apos;t find the answer you&apos;re looking for?</p><a href="#demo">Talk to our team <Icon name="arrow" className="size-4" /></a></div><div className="faq-list">{faqs.map(([q, a], i) => <article className={opened === i ? "open" : ""} key={q}><button onClick={() => setOpened(opened === i ? null : i)} aria-expanded={opened === i}><span>{q}</span><Icon name="chevron" /></button>{opened === i && <p>{a}</p>}</article>)}</div></div></section>
  );
}

function Demo() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const handleSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setName(String(data.get("name") || ""));
    setSchool(String(data.get("school") || ""));
    setSubmitted(true);
    const message = `Hello, I would like to see a demo of Alama. My name is ${data.get("name")}, role: ${data.get("role")}, school: ${data.get("school")} (${data.get("district")}). Phone: ${data.get("phone")}.`;
    window.open(`https://wa.me/256777429854?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };
  return (
    <section className="demo-section" id="demo"><div className="container demo-grid"><div><div className="kicker kicker-dark">GET STARTED</div><h2>A better reporting term starts here.</h2><p>Tell us about your school and we&apos;ll arrange a focused walkthrough of Alama for your team.</p><div className="demo-points"><span><Icon name="check" /> Free school demo</span><span><Icon name="check" /> Guided onboarding</span><span><Icon name="check" /> No setup fee</span></div></div>
      <div className="demo-card">{submitted ? <div className="success-state"><div><Icon name="check" /></div><h3>Thank you, {name || "there"}.</h3><p>We&apos;ve prepared your request for <strong>{school || "your school"}</strong>. Continue in WhatsApp to arrange your demo.</p><button className="button button-dark" onClick={() => setSubmitted(false)}>Send another request</button></div> : <form onSubmit={handleSubmit}><div className="form-row"><label>Full name<input name="name" required placeholder="Grace Nakato" /></label><label>Role<select name="role" defaultValue="headteacher"><option value="headteacher">Headteacher</option><option value="dos">Director of Studies</option><option value="bursar">Bursar</option><option value="director">Director</option></select></label></div><label>School name<input name="school" required placeholder="St. Mary’s Secondary School" /></label><div className="form-row"><label>District<input name="district" required placeholder="Kampala" /></label><label>Phone / WhatsApp<input name="phone" required type="tel" placeholder="0777 429 854" /></label></div><button className="button button-dark form-submit" type="submit">Request a demo <Icon name="arrow" className="size-4" /></button><small>We&apos;ll only use your details to arrange your demo. No spam.</small></form>}</div>
    </div></section>
  );
}

function Footer() {
  return (
    <footer><div className="container"><div className="footer-main"><div><Logo light /><p>Academic reporting and verification<br />for secondary schools.</p></div><div><h4>Platform</h4>{navLinks.slice(0, 4).map(([href, label]) => <a href={href} key={href}>{label}</a>)}</div><div><h4>Contact</h4><a href="mailto:support@alama.ug">support@alama.ug</a><a href="tel:+256777429854">+256 777 429 854</a><span>Kampala, Uganda</span></div><div><h4>Support hours</h4><span>Mon–Fri: 8:00–17:00 EAT</span><span>Sat: 9:00–13:00 EAT</span></div></div><div className="footer-bottom"><span>© 2026 Alama Ltd. All rights reserved.</span><div><a href="#">Privacy Policy</a><a href="#">Terms of Service</a></div></div></div></footer>
  );
}

function WhatsApp() {
  return <a className="whatsapp" href="https://wa.me/256777429854?text=Hello%2C%20I%20would%20like%20to%20see%20a%20demo%20of%20Alama%20for%20our%20school." target="_blank" rel="noreferrer" aria-label="Chat with Alama on WhatsApp"><Icon name="phone" /></a>;
}

export default function AlamaLandingPage() {
  return <div className="alama-landing"><style>{styles}</style><Navbar /><main><Hero /><Features /><SampleReports /><HowItWorks /><Pricing /><FAQ /><Demo /></main><Footer /><WhatsApp /></div>;
}
