// ============================================================
// app/jobs/org/[org]/page.js — Organization Specific Job Hub
// Human & Search Engine Friendly Static URL: /jobs/org/mpsc, /jobs/org/upsc, etc.
// ExamUdaan.in | Clean SEO Architecture
// ============================================================

import ListingPage from '../../../../components/ListingPage'
import { fitDescription } from '../../../../lib/seoMetadata'

const ORG_CONFIG = {
  mpsc: {
    orgs: ['MPSC'],
    name: 'MPSC Maharashtra',
    title: 'MPSC Recruitment 2026 — Latest Maharashtra PSC Jobs | ExamUdaan',
    description: 'Apply for 4,124+ active MPSC Maharashtra vacancies 2026. State Services Prelims, Rajyaseva, Combined Group B & C notifications, answer keys & exam dates.',
    heading: 'MPSC Recruitment 2026',
    subheading: 'Official Maharashtra Public Service Commission exam notifications, hall tickets & answer keys',
  },
  upsc: {
    orgs: ['UPSC'],
    name: 'UPSC New Delhi',
    title: 'UPSC Recruitment 2026 — Civil Services, NDA, CDS Jobs | ExamUdaan',
    description: 'Apply for active UPSC Central Government vacancies 2026. Civil Services IAS, IFS, NDA, CDS, CMS, and IES official notifications & deadlines.',
    heading: 'UPSC Recruitment 2026',
    subheading: 'Official Union Public Service Commission All-India exam notifications & application links',
  },
  rrb: {
    orgs: ['RRB'],
    name: 'Railway Recruitment Boards (RRB/RRC)',
    title: 'Railway RRB Recruitment 2026 — NTPC, Group D, ALP & RPF Jobs | ExamUdaan',
    description: 'Apply for 32,000+ Indian Railway RRB vacancies 2026. NTPC, Group D, Assistant Loco Pilot (ALP), and RPF Constable official notifications.',
    heading: 'Railway RRB & RRC Recruitment 2026',
    subheading: 'Official Indian Railways notifications, CEN advertisements, syllabus & application links',
  },
  railway: {
    orgs: ['RRB'],
    name: 'Railway Recruitment Boards (RRB/RRC)',
    title: 'Railway RRB Recruitment 2026 — NTPC, Group D, ALP & RPF Jobs | ExamUdaan',
    description: 'Apply for 32,000+ Indian Railway RRB vacancies 2026. NTPC, Group D, Assistant Loco Pilot (ALP), and RPF Constable official notifications.',
    heading: 'Railway RRB & RRC Recruitment 2026',
    subheading: 'Official Indian Railways notifications, CEN advertisements, syllabus & application links',
  },
  ssc: {
    orgs: ['SSC'],
    name: 'Staff Selection Commission (SSC)',
    title: 'SSC Recruitment 2026 — CGL, CHSL, GD Constable & MTS Jobs | ExamUdaan',
    description: 'Apply for 25,000+ Staff Selection Commission (SSC) vacancies 2026. SSC CGL, CHSL, GD Constable, MTS, and CPO official notifications.',
    heading: 'SSC Recruitment 2026',
    subheading: 'Official Staff Selection Commission exam notifications, tier schedules & answer keys',
  },
  banking: {
    orgs: ['IBPS', 'SBI'],
    name: 'Banking (IBPS & SBI)',
    title: 'Bank Recruitment 2026 — IBPS, SBI PO, Clerk & Specialist Jobs | ExamUdaan',
    description: 'Apply for 18,500+ Public Sector Bank jobs 2026. SBI PO, SBI Clerk, IBPS PO, Clerk, SO, and Regional Rural Bank (RRB) notifications.',
    heading: 'Bank Recruitment 2026 (IBPS & SBI)',
    subheading: 'Official Probationary Officer, Clerk & Specialist Officer vacancies across public sector banks',
  },
  ibps: {
    orgs: ['IBPS', 'SBI'],
    name: 'Banking (IBPS & SBI)',
    title: 'Bank Recruitment 2026 — IBPS, SBI PO, Clerk & Specialist Jobs | ExamUdaan',
    description: 'Apply for 18,500+ Public Sector Bank jobs 2026. SBI PO, SBI Clerk, IBPS PO, Clerk, SO, and Regional Rural Bank (RRB) notifications.',
    heading: 'Bank Recruitment 2026 (IBPS & SBI)',
    subheading: 'Official Probationary Officer, Clerk & Specialist Officer vacancies across public sector banks',
  },
  police: {
    orgs: ['MUMBAI POLICE', 'SRPF', 'THANE POLICE'],
    name: 'Maharashtra Police Bharti',
    title: 'Maharashtra Police Bharti 2026 — Constable, Driver & SRPF Jobs | ExamUdaan',
    description: 'Apply for 3,500+ Maharashtra Police Bharti 2026 vacancies. Mumbai Police Constable, Bandsman, Driver, SRPF & district police ground & written exam alerts.',
    heading: 'Maharashtra Police Bharti 2026',
    subheading: 'Official Police Constable, Driver, Bandsman & SRPF notifications, ground test & written exam merit',
  },
  'mumbai-police': {
    orgs: ['MUMBAI POLICE', 'SRPF'],
    name: 'Maharashtra Mumbai Police',
    title: 'Maharashtra Police Bharti 2026 — Constable, Driver & SRPF Jobs | ExamUdaan',
    description: 'Apply for 3,500+ Maharashtra Police Bharti 2026 vacancies. Mumbai Police Constable, Bandsman, Driver, SRPF & district police ground & written exam alerts.',
    heading: 'Maharashtra Police Bharti 2026',
    subheading: 'Official Police Constable, Driver, Bandsman & SRPF notifications, ground test & written exam merit',
  },
  bombayhc: {
    orgs: ['BOMBAYHC'],
    name: 'Bombay High Court',
    title: 'Bombay High Court Recruitment 2026 — Clerk, Peon, Hamal & Steno Jobs | ExamUdaan',
    description: 'Apply for Bombay High Court recruitment 2026. Official Junior Clerk, Peon, Hamal, Stenographer & Judicial Assistant notifications, syllabus, typing tests & PDF downloads.',
    heading: 'Bombay High Court Recruitment 2026',
    subheading: 'Official High Court of Judicature at Bombay notifications, screening tests, typing eligibility & results',
  },
  'bombay-high-court': {
    orgs: ['BOMBAYHC'],
    name: 'Bombay High Court',
    title: 'Bombay High Court Recruitment 2026 — Clerk, Peon, Hamal & Steno Jobs | ExamUdaan',
    description: 'Apply for Bombay High Court recruitment 2026. Official Junior Clerk, Peon, Hamal, Stenographer & Judicial Assistant notifications, syllabus, typing tests & PDF downloads.',
    heading: 'Bombay High Court Recruitment 2026',
    subheading: 'Official High Court of Judicature at Bombay notifications, screening tests, typing eligibility & results',
  },
  'charity-maha': {
    orgs: ['CHARITY_MAHA'],
    name: 'Charity Commissionerate Maharashtra (धर्मादाय आयुक्त)',
    title: 'Charity Commissionerate Maharashtra Recruitment 2026 | ExamUdaan',
    description: 'Latest Charity Commissionerate Maharashtra recruitment notifications, Group C & D vacancies, exam keys & application forms.',
    heading: 'Charity Commissionerate Maharashtra (धर्मादाय आयुक्त)',
    subheading: 'Official recruitment advertisements, tender notices & merit lists from charity.maharashtra.gov.in',
  },
  charity: {
    orgs: ['CHARITY_MAHA'],
    name: 'Charity Commissionerate Maharashtra (धर्मादाय आयुक्त)',
    title: 'Charity Commissionerate Maharashtra Recruitment 2026 | ExamUdaan',
    description: 'Latest Charity Commissionerate Maharashtra recruitment notifications, Group C & D vacancies, exam keys & application forms.',
    heading: 'Charity Commissionerate Maharashtra (धर्मादाय आयुक्त)',
    subheading: 'Official recruitment advertisements, tender notices & merit lists from charity.maharashtra.gov.in',
  },
  'excise-maha': {
    orgs: ['EXCISE_MAHA'],
    name: 'Maharashtra State Excise Department (राज्य उत्पादन शुल्क)',
    title: 'Maharashtra State Excise Recruitment 2026 — Jawan, Driver & Clerk Jobs | ExamUdaan',
    description: 'Latest Maharashtra State Excise Department (उत्पादन शुल्क) recruitment notifications 2026. Jawan, Steno, Driver, Sub-Inspector posts & selection orders.',
    heading: 'Maharashtra State Excise Department (राज्य उत्पादन शुल्क)',
    subheading: 'Official State Excise Government Orders (GR), recruitment notices & physical test guidelines',
  },
  'state-excise': {
    orgs: ['EXCISE_MAHA'],
    name: 'Maharashtra State Excise Department (राज्य उत्पादन शुल्क)',
    title: 'Maharashtra State Excise Recruitment 2026 — Jawan, Driver & Clerk Jobs | ExamUdaan',
    description: 'Latest Maharashtra State Excise Department (उत्पादन शुल्क) recruitment notifications 2026. Jawan, Steno, Driver, Sub-Inspector posts & selection orders.',
    heading: 'Maharashtra State Excise Department (राज्य उत्पादन शुल्क)',
    subheading: 'Official State Excise Government Orders (GR), recruitment notices & physical test guidelines',
  },
  mahatransco: {
    orgs: ['MAHATRANSCO'],
    name: 'MahaTransco (MSETCL)',
    title: 'MahaTransco Recruitment 2026 — Assistant Engineer, Technician & LDC Jobs | ExamUdaan',
    description: 'Apply for MahaTransco (MSETCL) recruitment 2026. Official AE, JE, Technician & LDC HR notifications, exam dates & syllabus.',
    heading: 'MahaTransco (MSETCL) Recruitment 2026',
    subheading: 'Official Maharashtra State Electricity Transmission Co. Ltd recruitment & document verification notices',
  },
  mahagenco: {
    orgs: ['MAHAGENCO'],
    name: 'MahaGenco (MSPGCL)',
    title: 'MahaGenco Recruitment 2026 — Engineer, Chemist & Manager Jobs | ExamUdaan',
    description: 'Apply for MahaGenco recruitment 2026. Official Executive Engineer, Chemist, IT Officer & technician notices.',
    heading: 'MahaGenco (MSPGCL) Recruitment 2026',
    subheading: 'Official Maharashtra State Power Generation Company vacancies & scorecards',
  },
  trti: {
    orgs: ['TRTI'],
    name: 'TRTI Pune (Tribal Research & Training Institute)',
    title: 'TRTI Pune CET & Recruitment 2026 | ExamUdaan',
    description: 'TRTI Pune UPSC/MPSC coaching CET entrance exam notifications, merit lists & departmental recruitments.',
    heading: 'TRTI Pune Entrance CET & Recruitment 2026',
    subheading: 'Official Tribal Research & Training Institute pre-exam coaching CET & scholarships',
  },
  wcd: {
    orgs: ['WCD_MAHA'],
    name: 'Women & Child Development Maharashtra (WCD)',
    title: 'Maharashtra WCD Recruitment 2026 — Mukhya Sevika & Anganwadi Supervisor | ExamUdaan',
    description: 'Official Maharashtra Women & Child Development Department recruitment, Anganwadi Mukhya Sevika / Supervisor posts & results.',
    heading: 'Women & Child Development (महिला व बालविकास)',
    subheading: 'Official Anganwadi Mukhya Sevika, supervisor & child welfare recruitment notices',
  },
  'wcd-maha': {
    orgs: ['WCD_MAHA'],
    name: 'Women & Child Development Maharashtra (WCD)',
    title: 'Maharashtra WCD Recruitment 2026 — Mukhya Sevika & Anganwadi Supervisor | ExamUdaan',
    description: 'Official Maharashtra Women & Child Development Department recruitment, Anganwadi Mukhya Sevika / Supervisor posts & results.',
    heading: 'Women & Child Development (महिला व बालविकास)',
    subheading: 'Official Anganwadi Mukhya Sevika, supervisor & child welfare recruitment notices',
  },
  wrd: {
    orgs: ['WRD_MAHA'],
    name: 'Water Resources Department (Jalsampada)',
    title: 'Maharashtra Water Resources WRD Recruitment 2026 | ExamUdaan',
    description: 'Official Maharashtra Jalsampada Vibhag (WRD) Junior Engineer, Clerk & canal inspector recruitment notifications.',
    heading: 'Maharashtra Water Resources WRD (जलसंपदा विभाग)',
    subheading: 'Official Jalsampada recruitment, Junior Engineer selection lists & answer keys',
  },
  'wrd-maha': {
    orgs: ['WRD_MAHA'],
    name: 'Water Resources Department (Jalsampada)',
    title: 'Maharashtra Water Resources WRD Recruitment 2026 | ExamUdaan',
    description: 'Official Maharashtra Jalsampada Vibhag (WRD) Junior Engineer, Clerk & canal inspector recruitment notifications.',
    heading: 'Maharashtra Water Resources WRD (जलसंपदा विभाग)',
    subheading: 'Official Jalsampada recruitment, Junior Engineer selection lists & answer keys',
  },
  dtp: {
    orgs: ['DTP'],
    name: 'Directorate of Town Planning Maharashtra (DTP)',
    title: 'Maharashtra DTP Town Planning Recruitment 2026 — Rachana Sahayak & TPA | ExamUdaan',
    description: 'Official Maharashtra Directorate of Town Planning and Valuation recruitment, Town Planning Assistant & Rachana Sahayak notifications.',
    heading: 'Directorate of Town Planning (नगर रचना विभाग)',
    subheading: 'Official Rachana Sahayak, TPA & valuation officer recruitment notices & exam schemes',
  },
  sjsa: {
    orgs: ['SJSA'],
    name: 'Social Justice & Special Assistance Department (Samaj Kalyan)',
    title: 'Maharashtra Samaj Kalyan SJSA Recruitment 2026 | ExamUdaan',
    description: 'Official Maharashtra Social Justice Department (Samaj Kalyan) Warden, Senior Social Welfare Inspector & Superintendent recruitment.',
    heading: 'Social Justice Department (समाज कल्याण विभाग)',
    subheading: 'Official Samaj Kalyan recruitment notifications, hostel warden posts & merit lists',
  },
  adivasi: {
    orgs: ['ADIVASI'],
    name: 'Tribal Development Department Maharashtra',
    title: 'Maharashtra Tribal Development Recruitment 2026 (आदिवासी विकास) | ExamUdaan',
    description: 'Official Maharashtra Tribal Development Department teacher, warden, clerk & chawkidar recruitment notifications.',
    heading: 'Tribal Development Department (आदिवासी विकास विभाग)',
    subheading: 'Official Ashram School teachers, hostel wardens & direct service recruitment notifications',
  },
}

function resolveOrgData(rawSlug) {
  const slug = (rawSlug || '').toLowerCase().trim()
  if (ORG_CONFIG[slug]) {
    return { slug, ...ORG_CONFIG[slug] }
  }

  // Fallback: Dynamic uppercase acronym
  const upperAcronym = slug.toUpperCase()
  const underscoreAcronym = upperAcronym.replace(/-/g, '_')
  const spaceAcronym = upperAcronym.replace(/-/g, ' ')
  return {
    slug,
    orgs: Array.from(new Set([upperAcronym, underscoreAcronym, spaceAcronym])),
    name: upperAcronym,
    title: `${upperAcronym} Recruitment 2026 — Govt Job Vacancies | ExamUdaan`,
    description: `Browse latest official ${upperAcronym} recruitment notifications 2026. Apply online, download notification PDF, check qualifications & deadlines.`,
    heading: `${upperAcronym} Recruitment 2026`,
    subheading: `Official ${upperAcronym} employment notices and exam alerts`,
  }
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params
  const org = resolvedParams?.org
  const data = resolveOrgData(org)

  // Pattern: "{Org} Recruitment 2026 - Latest Govt Jobs & Vacancies", max 60 chars
  let title = `${data.name} Recruitment 2026 - Latest Govt Jobs`
  if (title.length > 60) {
    title = `${data.heading} - Latest Govt Vacancies`
  }
  if (title.length > 60) {
    title = `${data.heading} - Latest Govt Jobs`
  }
  if (title.length > 60) {
    title = `${data.heading}`.slice(0, 60)
  }

  const description = fitDescription(
    data.description || `Browse latest official ${data.name} recruitment notifications 2026. Apply online, download notification PDF & check eligibility.`,
    'Latest vacancies on ExamUdaan.'
  )

  const canonicalUrl = `https://examudaan.in/jobs/org/${data.slug}`

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'ExamUdaan',
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  }
}

export default async function OrgJobsPage({ params }) {
  const resolvedParams = await params
  const org = resolvedParams?.org
  const data = resolveOrgData(org)

  return (
    <ListingPage
      defaultType="recruitment"
      initialOrgs={data.orgs}
      title={data.heading}
      subtitle={data.subheading}
    />
  )
}
