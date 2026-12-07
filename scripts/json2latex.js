#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const inputPath = process.argv[2] || 'resume.json';
const outputPath = process.argv[3] || 'assets/resume.tex';

function readJSON(p) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    console.error('Failed to read or parse', p, e.message);
    process.exit(2);
  }
}

function esc(s) {
  if (s === undefined || s === null) return '';
  return String(s)
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/%/g, '\\%')
    .replace(/&/g, '\\&')
    .replace(/\$/g, '\\$')
    .replace(/#/g, '\\#')
    .replace(/_/g, '\\_')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}');
}

const LEADING_YEAR = /^\d{4}/;

function year(d) {
  if (!d) return '';
  const match = d.match(LEADING_YEAR);
  return match ? match[0] : d;
}

const ONGOING_END_LABEL = 'Present';

function formatWorkDateRange(startDate, endDate) {
  const start = year(startDate || '');
  const end = endDate ? year(endDate) : ONGOING_END_LABEL;
  if (!start) return endDate ? end : '';
  if (start === end) return start;
  return `${start} -- ${end}`;
}

function formatMonthYear(d) {
  return new Date(d).toLocaleDateString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function formatCertificateExpiry(expiryDate) {
  return expiryDate ? `Expires ${formatMonthYear(expiryDate)}` : '';
}

const resume = readJSON(inputPath);
const b = resume.basics || {};

const tpl = `%-------------------------
% Resume in Latex
% Author : __NAME__
% Based off of: https://github.com/sb2nov/resume
% License : MIT
%------------------------

\\documentclass[letterpaper,11pt]{article}

\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

%----------FONT OPTIONS----------
% sans-serif
% \\usepackage[sfdefault]{FiraSans}
% \\usepackage[sfdefault]{roboto}
% \\usepackage[sfdefault]{noto-sans}
% \\usepackage[default]{sourcesanspro}

% serif
% \\usepackage{CormorantGaramond}
% \\usepackage{charter}

\\pagestyle{fancy}
\\fancyhf{} % clear all header and footer fields
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

% Adjust margins
\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1in}
\\addtolength{\\topmargin}{-.5in}
\\addtolength{\\textheight}{1.0in}

\\urlstyle{same}

\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

% Sections formatting
\\titleformat{\\section}{
  \\vspace{-4pt}\\scshape\\raggedright\\large
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

% Ensure that generate pdf is machine readable/ATS parsable
\\pdfgentounicode=1

%-------------------------
% Custom commands
\\newcommand{\\resumeItem}[1]{
  \\item\\small{
    {#1 \\vspace{-2pt}}
  }
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{0.97\\textwidth}[t]{p{0.75\\textwidth}@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & #2 \\\\
      \\textit{\\small#3} & \\textit{\\small #4} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubSubheading}[2]{
    \\item
    \\begin{tabular*}{0.97\\textwidth}{p{0.75\\textwidth}@{\\extracolsep{\\fill}}r}
      \\textit{\\small#1} & \\textit{\\small #2} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
    \\item
    \\begin{tabular*}{0.97\\textwidth}{p{0.75\\textwidth}@{\\extracolsep{\\fill}}r}
      \\small#1 & #2 \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumePublicationHeading}[2]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{0.97\\textwidth}{p{0.97\\textwidth}}
      \\textbf{#1} \\\\
      \\textit{\\small#2} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubItem}[1]{\\resumeItem{#1}\\vspace{-4pt}}

\\renewcommand\\labelitemii{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.15in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

%-------------------------------------------
%%%%%%  RESUME STARTS HERE  %%%%%%%%%%%%%%%%%%%%%%%%%%%%

\\begin{document}

%----------HEADING----------
\\begin{center}
    \\textbf{\\Huge __NAME__} \\\\ \\vspace{8pt}
    __ROLE__ \\\\ \\vspace{2pt}
    \\mbox{\\scriptsize$\\Diamond$ \\small __CITY__}
    \\mbox{\\scriptsize$\\Diamond$ \\small __EMAIL__}
    \\mbox{\\scriptsize$\\Diamond$ \\small __PHONE__}
    \\mbox{\\scriptsize$\\Diamond$ \\small __URL__}
\\end{center}

__SUMMARY_SECTION__

__EXPERIENCE_SECTION__

__EDUCATION_SECTION__

__CERTIFICATES_SECTION__

__AWARDS_SECTION__

__PROJECTS_SECTION__

__PUBLICATIONS_SECTION__

__SKILLS_SECTION__

\\section{GDPR}
  \\resumeSubHeadingListStart
    \\item{\\emph{Autorizzo il trattamento dei miei dati personali ai sensi del Regolamento UE 2016/679 (GDPR) ai fini della ricerca e selezione del personale.}}
    \\item{\\today \\hfill __NAME__}
  \\resumeSubHeadingListEnd

\\end{document}
`;

function joinItems(arr, wrapperStart, wrapperEnd, itemCb) {
  if (!Array.isArray(arr) || arr.length === 0) return '';
  const parts = [];
  for (const it of arr) parts.push(itemCb(it));
  return wrapperStart + '\n' + parts.join('\n') + '\n' + wrapperEnd;
}

// Build EXPERIENCE
let exp = '';
if (Array.isArray(resume.work)) {
  const parts = [];
  for (const w of resume.work) {
    const dates = formatWorkDateRange(w.startDate, w.endDate);
    const title = esc(w.position || '');
    const employer = esc(w.location || '');
    
    let txt = '    \\resumeSubheading\n      {' + title + '}{' + dates + '}\n      {' + employer + '}{}';
    
    const itemLines = [];
    if (w.summary) {
      itemLines.push('        \\resumeItem{' + esc(w.summary) + '}');
    }
    if (Array.isArray(w.highlights) && w.highlights.length > 0) {
      itemLines.push('        \\resumeItem{\\emph{' + w.highlights.map(k => esc(k)).join(' $\\cdot$ ') + '}}');
    }
    
    if (itemLines.length > 0) {
      txt += '\n      \\resumeItemListStart\n' + itemLines.join('\n') + '\n      \\resumeItemListEnd';
    }
    parts.push(txt);
  }
  exp = parts.join('\n\n');
}

// Education
let edu = '';
if (Array.isArray(resume.education)) {
  const parts = [];
  for (const e of resume.education) {
    const dates = esc((e.startDate || '') + (e.endDate ? ' -- ' + e.endDate : ''));
    let txt = '    \\resumeSubheading\n      {' + esc(e.studyType || '') + ' in ' + esc(e.area || '') + '}{' + dates + '}\n      {' + esc(e.institution || '') + '}{}';
    if (e.score) {
      txt += '\n      \\resumeItemListStart\n        \\resumeItem{' + esc(e.score || '') + '}\n      \\resumeItemListEnd';
    }
    parts.push(txt);
  }
  edu = parts.join('\n\n');
}

// Certificates
let certs = '';
if (Array.isArray(resume.certificates)) {
  const parts = [];
  for (const c of resume.certificates) {
    const expiry = formatCertificateExpiry(c.expiryDate);
    parts.push('    \\resumeSubheading\n      {' + esc(c.name || '') + '}{' + expiry + '}\n      {' + esc(c.issuer || '') + '}{}');
  }
  certs = parts.join('\n\n');
}

// Awards
let awards = '';
if (Array.isArray(resume.awards)) {
  const parts = [];
  for (const a of resume.awards) {
    let txt = '    \\resumeSubheading\n      {' + esc(a.title || '') + '}{' + esc(year(a.date || '')) + '}\n      {' + esc(a.awarder || '') + '}{}';
    if (a.summary) {
      txt += '\n      \\resumeItemListStart\n        \\resumeItem{' + esc(a.summary) + '}\n      \\resumeItemListEnd';
    }
    parts.push(txt);
  }
  awards = parts.join('\n\n');
}

// Projects
let proj = '';
if (Array.isArray(resume.projects)) {
  const parts = [];
  for (const p of resume.projects) {
    let txt = '    \\resumeProjectHeading\n        {\\textbf{' + esc(p.name || '') + '} $|$ \\emph{' + ((p.keywords || []).map(k => esc(k)).join(' $\\cdot$ ')) + '}}{}';
    if (p.description) {
      txt += '\n        \\resumeItemListStart\n          \\resumeItem{' + esc(p.description) + '}\n        \\resumeItemListEnd';
    }
    parts.push(txt);
  }
  proj = parts.join('\n\n');
}

// Publications
let pubs = '';
if (Array.isArray(resume.publications)) {
  const parts = [];
  for (const p of resume.publications) {
    let txt = '    \\resumePublicationHeading\n      {' + esc(p.name || '') + '}\n      {' + esc(p.publisher || '') + '}';
    if (p.url) {
      txt += '\n      \\resumeItemListStart\n        \\resumeItem{Available at \\emph{' + esc(p.url) + '}}\n      \\resumeItemListEnd';
    }
    parts.push(txt);
  }
  pubs = parts.join('\n\n');
}

// Skills
let skillsCompiled = '';
if (Array.isArray(resume.skills) && resume.skills.length > 0) {
  skillsCompiled = resume.skills.map(s => {
    let name = s.name || '';
    let keywords = (s.keywords || []).join(', ');
    return `\\textbf{${esc(name)}}: ${esc(keywords)}`;
  }).join(' \\\\\n     ');
}

// Location
let city = '';
if (b.location && b.location.city) {
  city = b.location.city;
  if (b.location.countryCode) {
    city += ', ' + b.location.countryCode;
  }
}

const summaryBody = esc((resume.summary) || (resume.basics && resume.basics.summary) || '');
const summarySection = summaryBody ? `\\section{Summary}\n  \\resumeSubHeadingListStart\n    \\item{${summaryBody}}\n  \\resumeSubHeadingListEnd` : '';

const expSection = exp ? `\\section{Experience}\n  \\resumeSubHeadingListStart\n${exp}\n  \\resumeSubHeadingListEnd` : '';
const eduSection = edu ? `\\section{Education}\n  \\resumeSubHeadingListStart\n${edu}\n  \\resumeSubHeadingListEnd` : '';
const certsSection = certs ? `\\section{Certifications}\n  \\resumeSubHeadingListStart\n${certs}\n  \\resumeSubHeadingListEnd` : '';
const awardsSection = awards ? `\\section{Awards}\n  \\resumeSubHeadingListStart\n${awards}\n  \\resumeSubHeadingListEnd` : '';
const projSection = proj ? `\\section{Projects}\n  \\resumeSubHeadingListStart\n${proj}\n  \\resumeSubHeadingListEnd` : '';
const pubsSection = pubs ? `\\section{Publications}\n  \\resumeSubHeadingListStart\n${pubs}\n  \\resumeSubHeadingListEnd` : '';
const skillsSection = skillsCompiled ? `\\section{Technical Skills}\n \\begin{itemize}[leftmargin=0.15in, label={}]\n    \\small{\\item{\n     ${skillsCompiled}\n    }}\n \\end{itemize}` : '';

const final = tpl
  .replace(/__NAME__/g, esc(b.name || ''))
  .replace('__ROLE__', esc(b.label || ''))
  .replace('__CITY__', esc(city || ''))
  .replace('__EMAIL__', esc(b.email || ''))
  .replace('__PHONE__', esc(b.phone || ''))
  .replace('__URL__', esc(b.url ? b.url.replace(/^https?:\/\//, '') : ''))
  .replace('__SUMMARY_SECTION__', summarySection)
  .replace('__EXPERIENCE_SECTION__', expSection)
  .replace('__EDUCATION_SECTION__', eduSection)
  .replace('__CERTIFICATES_SECTION__', certsSection)
  .replace('__AWARDS_SECTION__', awardsSection)
  .replace('__PROJECTS_SECTION__', projSection)
  .replace('__PUBLICATIONS_SECTION__', pubsSection)
  .replace('__SKILLS_SECTION__', skillsSection);

try {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, final, 'utf8');
  console.log('Wrote', outputPath);
} catch (e) {
  console.error('Failed to write', outputPath, e.message);
  process.exit(3);
}
