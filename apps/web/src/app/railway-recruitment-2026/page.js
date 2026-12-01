// ============================================================
// app/railway-recruitment-2026/page.js — RRB Railway Recruitment 2026 Hub
// Target Queries: "railway recruitment 2026", "rrb alp recruitment 2026", "rrb ntpc 2026 notification"
// ExamUdaan | Official Central Railway & RRB Mumbai Notifications & Updates
// Sourced strictly from rrb.indianrailways.gov.in & rrbapply.gov.in
// Zero Inline Styles Policy Compliant
// ============================================================

import React from 'react'
import Link from 'next/link'
import { query } from '@/lib/pgdb'
import { RRB_CADRES } from '@/lib/railwayCadresData'
import styles from './railway.module.css'

export const metadata = {
  title: {
    absolute: 'RRB Railway Recruitment 2026: ALP, Technician, NTPC & JE Notification | ExamUdaan',
  },
  description: 'Indian Railways RRB Recruitment 2026 (Mumbai & Central Railway): Official CEN notifications, Assistant Loco Pilot (ALP), Technician Grade I & III, NTPC, Junior Engineer eligibility, exam dates & direct apply link on rrbapply.gov.in.',
  keywords: [
    'railway recruitment 2026', 'rrb recruitment 2026', 'rrb alp 2026 notification',
    'rrb technician recruitment 2026', 'rrb ntpc 2026 vacancy', 'rrb je recruitment',
    'rrb mumbai notification', 'rrbapply.gov.in online apply', 'central railway bharti'
  ],
  alternates: {
    canonical: 'https://examudaan.in/railway-recruitment-2026',
  },
  openGraph: {
    title: 'RRB Railway Recruitment 2026: ALP, Technician, NTPC & JE Notification | ExamUdaan',
    description: 'Official Indian Railways RRB Mumbai CEN notifications, vacancies, syllabus, answer keys, and direct apply link on rrbapply.gov.in.',
    url: 'https://examudaan.in/railway-recruitment-2026',
    siteName: 'ExamUdaan.in',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'RRB Railway Recruitment 2026: ALP, Technician, NTPC | ExamUdaan',
    description: 'Latest official CEN notices, answer keys, exam schedules and online apply links from RRB Mumbai & Indian Railways.',
  },
}

export default async function RailwayRecruitment2026Page({ searchParams }) {
  const resolvedParams = await Promise.resolve(searchParams)
  const page = Math.max(1, parseInt(resolvedParams?.page || '1', 10))
  const pageSize = 12
  const offset = (page - 1) * pageSize

  // Fetch live RRB notifications from Postgres
  let notifications = []
  let totalCount = 0

  try {
    const countRes = await query(`
      SELECT COUNT(*)::int AS count
      FROM exam_notifications en
      JOIN organizations o ON o.id = en.organization_id
      WHERE UPPER(o.acronym) = 'RRB' OR en.title ILIKE '%RRB%'
    `)
    totalCount = countRes?.[0]?.count ?? countRes?.rows?.[0]?.count ?? 0

    const listRes = await query(`
      SELECT 
        en.id, en.title, en.slug, en.notification_pdf, en.notification_type,
        en.status, en.published_at, en.exam_cities, en.source_url,
        en.application_links, en.ai_extracted_data
      FROM exam_notifications en
      JOIN organizations o ON o.id = en.organization_id
      WHERE UPPER(o.acronym) = 'RRB' OR en.title ILIKE '%RRB%'
      ORDER BY en.id DESC
      LIMIT $1 OFFSET $2
    `, [pageSize, offset])
    notifications = Array.isArray(listRes) ? listRes : (listRes?.rows || [])
  } catch (err) {
    console.error('Failed to load RRB notifications from DB:', err)
  }

  const totalPages = Math.ceil(totalCount / pageSize) || 1

  const rrbCadres = RRB_CADRES

  const faqList = [
    {
      q: 'What is the official centralized portal for RRB Railway Recruitment 2026 application?',
      a: 'The official centralized application portal for all Railway Recruitment Boards is https://rrbapply.gov.in. Noticeboard information for Maharashtra is published on https://rrb.indianrailways.gov.in/mumbai.',
    },
    {
      q: 'What are the main stages in RRB Assistant Loco Pilot (ALP) selection?',
      a: 'The RRB ALP selection comprises: CBT-1 (Screening, 75 marks), CBT-2 (Part A: 100 marks + Part B Trade Test: 75 marks), Computer-Based Aptitude Test (CBAT), Document Verification, and A-1 Medical Fitness Examination.',
    },
    {
      q: 'Is negative marking applicable in Railway Recruitment Board CBT exams?',
      a: 'Yes, 1/3rd (one-third) mark is deducted for each incorrect answer in RRB CBT examinations (CBT-1 and CBT-2). There is no negative marking in the CBAT (psychometric aptitude) stage.',
    },
    {
      q: 'What is the salary of an RRB Junior Engineer (JE)?',
      a: 'An RRB Junior Engineer receives salary under 7th CPC Level 6 with basic pay starting at ₹35,400. In metro cities like Mumbai, total gross salary exceeds ₹56,000 per month including DA, HRA, and Transport Allowance.',
    },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'RRB Railway Recruitment 2026: ALP, Technician, NTPC & JE Official Updates',
    description: 'Comprehensive directory of Indian Railways RRB Mumbai recruitment notifications, CEN vacancies, syllabus and answer keys.',
    url: 'https://examudaan.in/railway-recruitment-2026',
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
            <span className={styles.pillBadgeSuccess}>Official Central Railways & RRB</span>
            <span className={styles.pillBadge}>75+ Live Notifications Ingested</span>
            <span className={styles.updatedDate}>
              <span className="material-symbols-outlined">verified</span>
              Indian Railways Authentic Source
            </span>
          </div>

          <h1 className={styles.heroTitle}>
            RRB Railway Recruitment 2026 <span className={styles.heroTitleHighlight}>(CEN Updates & Papers)</span>
          </h1>

          <p className={styles.heroSubtitle}>
            Official Central Employment Notices (CEN), Assistant Loco Pilot (ALP), Technician Grade I & III, NTPC, Junior Engineer notices, exam city intimation, answer keys, and direct online application links on rrbapply.gov.in.
          </p>

          <div className={styles.actionRow}>
            <a
              href="https://rrbapply.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnPrimaryPortal}
            >
              <span className="material-symbols-outlined">open_in_new</span> Go to RRB Apply Portal ↗
            </a>
            <a
              href="https://rrb.indianrailways.gov.in/mumbai"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnSecondary}
            >
              <span className="material-symbols-outlined">apartment</span> RRB Mumbai Official Website ↗
            </a>
            <Link href="/jobs" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">work</span> All Govt Jobs
            </Link>
            <Link href="/salary-calculator" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">calculate</span> 7th CPC Salary Calculator
            </Link>
          </div>
        </div>
      </section>

      {/* ── Cadres Overview ── */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Major Cadres</span>
            <h2 className={styles.sectionTitle}>Key Railway Recruitment Categories</h2>
            <p className={styles.sectionDesc}>
              Detailed breakdown of recurring Central Employment Notices (CEN) under Ministry of Railways.
            </p>
          </div>

          <div className={styles.cadreGrid}>
            {rrbCadres.map((cadre, idx) => (
              <div key={idx} className={styles.cadreCard}>
                <div className={styles.cadreHeader}>
                  <Link href={`/railway-recruitment-2026/${cadre.slug}`} className={styles.cadreTitleLink}>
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
                  <Link href={`/railway-recruitment-2026/${cadre.slug}`} className={styles.btnCadrePrimary}>
                    <span className="material-symbols-outlined">menu_book</span> Syllabus & Details
                  </Link>
                  <Link href={`/jobs?q=${encodeURIComponent(cadre.jobQuery)}`} className={styles.btnCadreSecondary}>
                    <span className="material-symbols-outlined">work</span> Jobs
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
            <h2 className={styles.sectionTitle}>Official RRB Mumbai Notifications & Answer Keys</h2>
            <p className={styles.sectionDesc}>
              Verified notifications and objection trackers scraped directly from rrb.indianrailways.gov.in.
            </p>
          </div>

          {/* How to Study Banner */}
          <div className={styles.studyBanner}>
            <span className="material-symbols-outlined">lightbulb</span>
            <div>
              <strong>💡 कसे वाचावे (How to Read):</strong> खालील कोणत्याही रेल्वे भरती सूचनेसाठी &ldquo;View Full Details&rdquo; वर क्लिक करा — परीक्षेचा तपशील, पात्रता, वयोमर्यादा व अधिकृत PDF दस्तऐवज थेट उघडेल.
            </div>
          </div>

          <div className={styles.notificationList}>
            {notifications.map((item) => {
              const pdfLink = item.notification_pdf || item.application_links?.notification_pdf || null
              const cenNum = item.ai_extracted_data?.cen_number || ''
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
                    {cenNum && <span className={styles.badgeYear}>CEN {cenNum}</span>}
                    <span className={styles.badgeMedium}>RRB Mumbai</span>
                    {item.notification_type === 'answer_key' && (
                      <span className={styles.badgeKey}>Official Answer Key / Tracker</span>
                    )}
                  </div>

                  <Link href={detailUrl} className={styles.paperTitleLink}>
                    <h3 className={styles.paperTitle}>{item.title}</h3>
                  </Link>

                  <div className={styles.paperMeta}>
                    <span>Exam Board: Railway Recruitment Board</span>
                    <span className={styles.metaBullet}>•</span>
                    <span>Zone: Central Railway / Western Railway</span>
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
                      href="https://rrbapply.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.btnOutline}
                    >
                      <span className="material-symbols-outlined">how_to_reg</span> Apply Online (rrbapply.gov.in) ↗
                    </a>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Numbered Pagination (LOCKED SPEC) */}
          {totalPages > 1 && (
            <div className={styles.pagination}>
              {page > 1 ? (
                <Link href={`/railway-recruitment-2026?page=${page - 1}`} className={styles.pageBtn}>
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
                      href={`/railway-recruitment-2026?page=${p}`}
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
                <Link href={`/railway-recruitment-2026?page=${page + 1}`} className={styles.pageBtn}>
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
            <span className={styles.sectionTag}>Assistance</span>
            <h2 className={styles.sectionTitle}>Frequently Asked Questions (RRB Recruitment 2026)</h2>
            <p className={styles.sectionDesc}>Essential answers regarding application rules, exam stages, and syllabus.</p>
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
