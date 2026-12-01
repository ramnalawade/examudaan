// ============================================================
// app/ssc-recruitment-2026/page.js — Staff Selection Commission (SSC WR) 2026 Hub
// Target Queries: "ssc recruitment 2026", "ssc cgl 2026 notification", "ssc chsl bharti 2026"
// ExamUdaan | Official Staff Selection Commission Western Region (Mumbai)
// Sourced strictly from sscwr.net & ssc.gov.in
// Zero Inline Styles Policy Compliant
// ============================================================

import React from 'react'
import Link from 'next/link'
import { query } from '@/lib/pgdb'
import styles from './ssc.module.css'

export const metadata = {
  title: {
    absolute: 'SSC Recruitment 2026: CGL, CHSL, MTS & Selection Posts (Phase-XIII) | ExamUdaan',
  },
  description: 'Staff Selection Commission (SSC WR Mumbai): Official 2026 notifications, CGL, CHSL 10+2, MTS Non-Technical, GD Constable, and Selection Posts Phase-XIII vacancy breakdown, syllabus & apply online on ssc.gov.in.',
  keywords: [
    'ssc recruitment 2026', 'ssc cgl 2026 notification', 'ssc chsl 2026 apply online',
    'ssc mts bharti 2026', 'ssc gd constable 2026', 'ssc wr mumbai',
    'sscwr.net notice', 'ssc selection posts phase 13', 'ssc.gov.in login'
  ],
  alternates: {
    canonical: 'https://examudaan.in/ssc-recruitment-2026',
  },
  openGraph: {
    title: 'SSC Recruitment 2026: CGL, CHSL, MTS & Selection Posts | ExamUdaan',
    description: 'Official Staff Selection Commission (SSC WR Mumbai) recruitment notifications, answer keys, exam calendars, and direct application links.',
    url: 'https://examudaan.in/ssc-recruitment-2026',
    siteName: 'ExamUdaan.in',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'SSC Recruitment 2026: CGL, CHSL, MTS | ExamUdaan',
    description: 'Latest official notices, results, answer keys, and exam dates from Staff Selection Commission (Western Region).',
  },
}

export default async function SscRecruitment2026Page({ searchParams }) {
  const resolvedParams = await Promise.resolve(searchParams)
  const page = Math.max(1, parseInt(resolvedParams?.page || '1', 10))
  const pageSize = 12
  const offset = (page - 1) * pageSize

  let notifications = []
  let totalCount = 0

  try {
    const countRes = await query(`
      SELECT COUNT(*)::int AS count
      FROM exam_notifications en
      JOIN organizations o ON o.id = en.organization_id
      WHERE UPPER(o.acronym) = 'SSC' OR en.title ILIKE '%SSC%'
    `)
    totalCount = countRes?.[0]?.count ?? countRes?.rows?.[0]?.count ?? 0

    const listRes = await query(`
      SELECT 
        en.id, en.title, en.slug, en.notification_pdf, en.notification_type,
        en.status, en.published_at, en.exam_cities, en.source_url,
        en.application_links, en.ai_extracted_data
      FROM exam_notifications en
      JOIN organizations o ON o.id = en.organization_id
      WHERE UPPER(o.acronym) = 'SSC' OR en.title ILIKE '%SSC%'
      ORDER BY en.id DESC
      LIMIT $1 OFFSET $2
    `, [pageSize, offset])
    notifications = Array.isArray(listRes) ? listRes : (listRes?.rows || [])
  } catch (err) {
    console.error('Failed to load SSC notifications from DB:', err)
  }

  const totalPages = Math.ceil(totalCount / pageSize) || 1

  const sscCadres = [
    {
      role: 'Combined Graduate Level (CGL)',
      roleMr: 'संयुक्त पदवीधर स्तर (गट ब व गट क)',
      qual: 'Bachelor Degree in any discipline from recognized university',
      age: '18 to 30 / 32 Years',
      pay: 'Level 4 to Level 8 (₹25,500 – ₹1,51,100)',
      selection: 'Tier-1 CBT, Tier-2 CBT + Typing/Data Entry Test',
      jobQuery: 'CGL',
    },
    {
      role: 'Combined Higher Secondary Level (CHSL)',
      roleMr: 'संयुक्त उच्च माध्यमिक (१०+२) स्तर',
      qual: '12th Standard or equivalent exam pass',
      age: '18 to 27 Years',
      pay: 'Level 2 (₹19,900) to Level 4 (₹25,500)',
      selection: 'Tier-1 (CBT) & Tier-2 (CBT + Typing/Skill Test)',
      jobQuery: 'CHSL',
    },
    {
      role: 'Multi Tasking Staff & Havaldar (MTS)',
      roleMr: 'मल्टी टास्किंग स्टाफ व हवालदार',
      qual: '10th (Matriculation) Examination Pass',
      age: '18 to 25 / 27 Years',
      pay: 'Level 1 (₹18,000 – ₹56,900)',
      selection: 'Computer-Based Examination (Session I & II) + PET/PST',
      jobQuery: 'MTS',
    },
    {
      role: 'Selection Posts (Phase-XIII / Phase-XII)',
      roleMr: 'निवड पद भरती (फेज-१३)',
      qual: 'Matriculation / 10+2 / Graduation as per specific post code',
      age: '18 to 30 Years',
      pay: 'Level 1 to Level 7 based on requisitioned cadre',
      selection: 'Computer-Based Written Test & Document Verification',
      jobQuery: 'Phase',
    },
    {
      role: 'GD Constable (CAPFs, SSF & Assam Rifles)',
      roleMr: 'केंद्रीय सशस्त्र पोलीस दल कॉन्स्टेबल (GD)',
      qual: '10th Standard Pass from recognized Board',
      age: '18 to 23 Years',
      pay: 'Level 3 (₹21,700 – ₹69,100)',
      selection: 'CBT, Physical Efficiency Test (PET), Medical Exam',
      jobQuery: 'Constable',
    },
    {
      role: 'Junior Engineer (Civil, Mech, Electrical)',
      roleMr: 'कनिष्ठ अभियंता (स्थापत्य / यांत्रिकी / विद्युत)',
      qual: 'Degree or 3-year Diploma in Civil/Mech/Electrical Engineering',
      age: 'Up to 30 / 32 Years',
      pay: 'Level 6 (₹35,400 – ₹1,12,400)',
      selection: 'Paper-I (CBT) & Paper-II (CBT Technical)',
      jobQuery: 'Junior Engineer',
    },
  ]

  const faqList = [
    {
      q: 'What is the new official application portal for SSC Examinations?',
      a: 'The Staff Selection Commission has launched its upgraded one-time registration (OTR) and application portal at https://ssc.gov.in. All candidates must complete OTR on the new website.',
    },
    {
      q: 'Where can Maharashtra and Western Region candidates check SSC status and admit cards?',
      a: 'Western Region notices, application status, and admit card download links for Maharashtra, Gujarat, and Goa are published on https://www.sscwr.net.',
    },
    {
      q: 'Is there negative marking in SSC CGL and CHSL examinations?',
      a: 'Yes, in SSC CGL and CHSL Tier-1, there is a negative marking of 0.50 marks for each wrong answer. In Tier-2, 1 mark is deducted for each incorrect answer.',
    },
    {
      q: 'Can final year graduation students apply for SSC CGL 2026?',
      a: 'Candidates appearing in the final semester/year of graduation can apply provided they acquire the essential qualification on or before the crucial cut-off date stated in the official notice.',
    },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'SSC Recruitment 2026: CGL, CHSL, MTS & Selection Posts Official Updates',
    description: 'Comprehensive directory of Staff Selection Commission (SSC WR Mumbai) recruitment notifications, vacancies, syllabus and answer keys.',
    url: 'https://examudaan.in/ssc-recruitment-2026',
    publisher: {
      '@type': 'Organization',
      name: 'ExamUdaan',
      url: 'https://examudaan.in',
    },
  }

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqList.map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  }

  return (
    <main className={styles.pageWrapper}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* ── Hero Section ── */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.badgeRow}>
            <span className={styles.pillBadgeSuccess}>Official SSC Western Region</span>
            <span className={styles.pillBadge}>{totalCount > 0 ? `${totalCount}+ Live Notifications` : 'Active Hub'}</span>
            <span className={styles.updatedDate}>
              <span className="material-symbols-outlined">verified</span>
              sscwr.net & ssc.gov.in Official Source
            </span>
          </div>

          <h1 className={styles.heroTitle}>
            SSC Recruitment 2026 <span className={styles.heroTitleHighlight}>(CGL, CHSL, MTS & WR)</span>
          </h1>

          <p className={styles.heroSubtitle}>
            Official Staff Selection Commission (Western Region Mumbai) recruitment notifications, Selection Posts Phase-XIII, CGL, CHSL, MTS Non-Technical, exam schedules, and direct OTR registration links.
          </p>

          <div className={styles.actionRow}>
            <a
              href="https://ssc.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnPrimaryPortal}
            >
              <span className="material-symbols-outlined">open_in_new</span> Go to SSC Official Portal (OTR) ↗
            </a>
            <a
              href="https://www.sscwr.net"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnSecondary}
            >
              <span className="material-symbols-outlined">apartment</span> SSC WR Mumbai Website ↗
            </a>
            <Link href="/jobs" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">work</span> All Govt Jobs
            </Link>
            <Link href="/question-papers" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">menu_book</span> Question Papers
            </Link>
          </div>
        </div>
      </section>

      {/* ── Cadres Overview ── */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Exam Categories</span>
            <h2 className={styles.sectionTitle}>Key Staff Selection Commission Examinations</h2>
            <p className={styles.sectionDesc}>
              Detailed breakdown of major Central Government examinations conducted across Maharashtra.
            </p>
          </div>

          <div className={styles.cadreGrid}>
            {sscCadres.map((cadre, idx) => (
              <div key={idx} className={styles.cadreCard}>
                <div className={styles.cadreHeader}>
                  <Link href={`/jobs?q=${encodeURIComponent(cadre.jobQuery)}`} className={styles.cadreTitleLink}>
                    <h3 className={styles.cadreTitle}>{cadre.role}</h3>
                  </Link>
                  <div className={styles.cadreTitleMr}>{cadre.roleMr}</div>
                </div>
                <div className={styles.cadreMetaRow}>
                  <div className={styles.cadreMetaItem}>
                    <span className={styles.cadreLabel}>Eligibility:</span>
                    <span className={styles.cadreValue}>{cadre.qual}</span>
                  </div>
                  <div className={styles.cadreMetaItem}>
                    <span className={styles.cadreLabel}>Age Limit:</span>
                    <span className={styles.cadreValue}>{cadre.age}</span>
                  </div>
                  <div className={styles.cadreMetaItem}>
                    <span className={styles.cadreLabel}>Pay Scale:</span>
                    <span className={styles.cadreValue}>{cadre.pay}</span>
                  </div>
                  <div className={styles.cadreMetaItem}>
                    <span className={styles.cadreLabel}>Selection:</span>
                    <span className={styles.cadreValue}>{cadre.selection}</span>
                  </div>
                </div>
                <div className={styles.cadreActions}>
                  <Link href={`/jobs?q=${encodeURIComponent(cadre.jobQuery)}`} className={styles.btnCadrePrimary}>
                    <span className="material-symbols-outlined">work</span> Live Jobs
                  </Link>
                  <Link href="/schemes" className={styles.btnCadreSecondary}>
                    <span className="material-symbols-outlined">menu_book</span> Syllabus
                  </Link>
                  <Link href="/mock-tests" className={styles.btnCadreSecondary}>
                    <span className="material-symbols-outlined">quiz</span> Mock Test
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Live Notifications Archive ── */}
      <section className={styles.sectionAlt}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Live Notices</span>
            <h2 className={styles.sectionTitle}>Official SSC Western Region Notices & Results</h2>
            <p className={styles.sectionDesc}>
              Verified notices and lists scraped directly from www.sscwr.net.
            </p>
          </div>

          <div className={styles.studyBanner}>
            <span className="material-symbols-outlined">lightbulb</span>
            <div>
              <strong>💡 कसे वाचावे (How to Read):</strong> खालील कोणत्याही कर्मचारी निवड आयोग सूचनेसाठी &ldquo;View Full Details&rdquo; वर क्लिक करा — परीक्षेचा तपशील, पात्रता, वयोमर्यादा व अधिकृत PDF दस्तऐवज थेट उघडेल.
            </div>
          </div>

          <div className={styles.notificationList}>
            {notifications.map((item) => {
              const pdfLink = item.notification_pdf || item.application_links?.notification_pdf || null
              const TYPE_TO_PATH = {
                recruitment: '/jobs',
                result: '/results',
                admit_card: '/admit-cards',
                answer_key: '/answer-keys',
                syllabus: '/schemes',
              }
              const section = TYPE_TO_PATH[item.notification_type] || '/jobs'
              const detailUrl = `${section}/${item.slug || item.id}`

              return (
                <div key={item.id} className={styles.paperCard}>
                  <div className={styles.cardBadgeRow}>
                    <span className={styles.badgeStage}>{item.notification_type || 'Recruitment'}</span>
                    <span className={styles.badgeYear}>SSC 2026</span>
                    <span className={styles.badgeMedium}>Western Region Mumbai</span>
                  </div>

                  <Link href={detailUrl} className={styles.paperTitleLink}>
                    <h3 className={styles.paperTitle}>{item.title}</h3>
                  </Link>

                  <div className={styles.paperMeta}>
                    <span>Exam Board: Staff Selection Commission</span>
                    <span className={styles.metaBullet}>•</span>
                    <span>Region: Western Region (WR Mumbai)</span>
                    <span className={styles.metaBullet}>•</span>
                    <span>Status: {item.status || 'Active'}</span>
                  </div>

                  <div className={styles.cardActions}>
                    <Link href={detailUrl} className={styles.btnViewDetails}>
                      <span className="material-symbols-outlined">visibility</span> View Full Details
                    </Link>
                    {pdfLink && (
                      <a
                        href={pdfLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.btnViewPaper}
                      >
                        <span className="material-symbols-outlined">picture_as_pdf</span> Official PDF ↗
                      </a>
                    )}
                    <a
                      href="https://ssc.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.btnOutline}
                    >
                      <span className="material-symbols-outlined">how_to_reg</span> Apply Online (ssc.gov.in) ↗
                    </a>
                  </div>
                </div>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              {page > 1 ? (
                <Link href={`/ssc-recruitment-2026?page=${page - 1}`} className={styles.pageBtn}>
                  ← Prev
                </Link>
              ) : (
                <span className={`${styles.pageBtn} ${styles.pageBtnDisabled}`}>← Prev</span>
              )}

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                if (p === 1 || p === totalPages || (p >= page - 2 && p <= page + 2)) {
                  return (
                    <Link
                      key={p}
                      href={`/ssc-recruitment-2026?page=${p}`}
                      className={`${styles.pageBtn} ${p === page ? styles.pageBtnActive : ''}`}
                    >
                      {p}
                    </Link>
                  )
                } else if (p === page - 3 || p === page + 3) {
                  return <span key={p} className={styles.pageEllipsis}>...</span>
                }
                return null
              })}

              {page < totalPages ? (
                <Link href={`/ssc-recruitment-2026?page=${page + 1}`} className={styles.pageBtn}>
                  Next →
                </Link>
              ) : (
                <span className={`${styles.pageBtn} ${styles.pageBtnDisabled}`}>Next →</span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── FAQ Section ── */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Guidance</span>
            <h2 className={styles.sectionTitle}>Frequently Asked Questions (SSC Recruitment 2026)</h2>
            <p className={styles.sectionDesc}>Clarifications regarding one-time registration, syllabus, and exams.</p>
          </div>

          <div className={styles.faqList}>
            {faqList.map((faq, idx) => (
              <div key={idx} className={styles.faqItem}>
                <h3 className={styles.faqQuestion}>{faq.q}</h3>
                <p className={styles.faqAnswer}>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
