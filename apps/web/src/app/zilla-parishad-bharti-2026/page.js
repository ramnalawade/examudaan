// ============================================================
// app/zilla-parishad-bharti-2026/page.js — Maharashtra ZP Bharti 2026 Hub
// Target Queries: "zilla parishad bharti 2026", "zp bharti 2026", "gramsevak bharti 2026"
// ExamUdaan | Official Maharashtra Rural Development Department (RDD) & 34 Zilla Parishads
// Sourced strictly from rdd.maharashtra.gov.in & District Portals
// Zero Inline Styles Policy Compliant
// ============================================================

import React from 'react'
import Link from 'next/link'
import { query } from '@/lib/pgdb'
import styles from './zp.module.css'

export const metadata = {
  title: {
    absolute: 'Zilla Parishad Bharti 2026 (ZP): Gramsevak, Arogya Sevak & Shikshak | ExamUdaan',
  },
  description: 'Maharashtra Zilla Parishad Bharti 2026: Official RDD notification, Gramsevak (Contract), Arogya Sevak (Male/Female), Junior Engineer, Clerk & Shikshak vacancies across all 34 districts.',
  keywords: [
    'zilla parishad bharti 2026', 'zp bharti 2026 maharashtra', 'gramsevak bharti 2026',
    'arogya sevak bharti 2026', 'zp clerk recruitment', 'rdd maharashtra gov in',
    'pune zp bharti', 'thane zp bharti', 'zp exam syllabus marathi'
  ],
  alternates: {
    canonical: 'https://examudaan.in/zilla-parishad-bharti-2026',
  },
  openGraph: {
    title: 'Zilla Parishad Bharti 2026 (ZP): Gramsevak, Arogya Sevak & Shikshak | ExamUdaan',
    description: 'Official Maharashtra Rural Development Department (RDD) Zilla Parishad recruitment notifications, merit lists, answer keys & syllabus.',
    url: 'https://examudaan.in/zilla-parishad-bharti-2026',
    siteName: 'ExamUdaan.in',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Zilla Parishad Bharti 2026 (ZP Maharashtra) | ExamUdaan',
    description: 'Latest official ZP notifications, Gramsevak, Arogya Sevak vacancies, and government resolutions from RDD Maharashtra.',
  },
}

export default async function ZillaParishadBharti2026Page({ searchParams }) {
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
      WHERE UPPER(o.acronym) = 'ZP' OR en.title ILIKE '%ZP%' OR en.title ILIKE '%RDD%' OR en.title ILIKE '%जिल्हा परिषद%'
    `)
    totalCount = countRes?.[0]?.count ?? countRes?.rows?.[0]?.count ?? 0

    const listRes = await query(`
      SELECT 
        en.id, en.title, en.slug, en.notification_pdf, en.notification_type,
        en.status, en.published_at, en.exam_cities, en.source_url,
        en.application_links, en.ai_extracted_data
      FROM exam_notifications en
      JOIN organizations o ON o.id = en.organization_id
      WHERE UPPER(o.acronym) = 'ZP' OR en.title ILIKE '%ZP%' OR en.title ILIKE '%RDD%' OR en.title ILIKE '%जिल्हा परिषद%'
      ORDER BY en.id DESC
      LIMIT $1 OFFSET $2
    `, [pageSize, offset])
    notifications = Array.isArray(listRes) ? listRes : (listRes?.rows || [])
  } catch (err) {
    console.error('Failed to load ZP notifications from DB:', err)
  }

  const totalPages = Math.ceil(totalCount / pageSize) || 1

  const zpCadres = [
    {
      role: 'Gramsevak (Contractual)',
      roleMr: 'कंत्राटी ग्रामसेवक (पंचायत विभाग)',
      qual: '12th Pass with min 60% or Diploma in Agriculture / B.Sc Agri + MS-CIT',
      age: '18 to 38 Years (Reserved: 43 Years)',
      pay: 'Fixed Honorarium ₹16,000/mo (3 yrs) → Regular Scale Level S-8',
      selection: 'Online CBT Exam (100 Qs / 200 Marks) conducted via IBPS',
      jobQuery: 'Gramsevak',
    },
    {
      role: 'Arogya Sevak (Male / Female)',
      roleMr: 'आरोग्य सेवक / आरोग्य सेविका (४०% व ५०%)',
      qual: '10th Pass with Science + ANM / Multi-Purpose Health Worker Training',
      age: '18 to 38 / 40 Years',
      pay: 'Level S-8 (₹25,500 – ₹81,100)',
      selection: 'Online Computer-Based Test (100 Questions)',
      jobQuery: 'Arogya Sevak',
    },
    {
      role: 'Junior Engineer (Civil / Water Supply)',
      roleMr: 'कनिष्ठ अभियंता (स्थापत्य / ग्रामीण पाणीपुरवठा)',
      qual: 'Diploma or Degree in Civil Engineering / Construction Tech',
      age: '18 to 38 Years',
      pay: 'Level S-14 (₹38,600 – ₹1,22,800)',
      selection: 'CBT (General Studies + Technical Civil Engg 80 Marks)',
      jobQuery: 'Junior Engineer',
    },
    {
      role: 'Junior Assistant (Clerk / Typist)',
      roleMr: 'कनिष्ठ सहाय्यक (लिपिक टंकलेखक)',
      qual: '10th / 12th Pass + Marathi 30 wpm or English 40 wpm typing + MS-CIT',
      age: '18 to 38 Years',
      pay: 'Level S-6 (₹19,900 – ₹63,200)',
      selection: 'Written CBT Exam (Marathi, English, GK, Reasoning)',
      jobQuery: 'Clerk',
    },
    {
      role: 'Extension Officer (Agriculture / Panchayat)',
      roleMr: 'विस्तार अधिकारी (कृषी / पंचायत / शिक्षण)',
      qual: 'B.Sc Agriculture / Degree in Arts, Science, Commerce or Agriculture',
      age: '18 to 38 Years',
      pay: 'Level S-13 (₹35,400 – ₹1,12,400)',
      selection: 'Online CBT Examination + Document Verification',
      jobQuery: 'Extension Officer',
    },
    {
      role: 'Pharmacist & Laboratory Technician',
      roleMr: 'औषध निर्माण अधिकारी व प्रयोगशाळा तंत्रज्ञ',
      qual: 'Diploma / Degree in Pharmacy (D.Pharm / B.Pharm) with State Council Reg.',
      age: '18 to 38 Years',
      pay: 'Level S-10 (₹29,200 – ₹92,300)',
      selection: 'Online CBT (Technical Pharmacy 80 Marks + Non-tech 120 Marks)',
      jobQuery: 'Pharmacist',
    },
  ]

  const faqList = [
    {
      q: 'Which agency conducts the Maharashtra Zilla Parishad examinations?',
      a: 'Zilla Parishad Bharti examinations across all 34 district councils are centrally conducted in online Computer-Based Test (CBT) format through IBPS (Institute of Banking Personnel Selection) under guidelines from the Rural Development Department (RDD).',
    },
    {
      q: 'Is MS-CIT certificate mandatory for Zilla Parishad Gramsevak and Clerk posts?',
      a: 'Yes, candidates must possess computer qualification certificate (MS-CIT or equivalent accredited IT course) or obtain it within the government-stipulated probationary period.',
    },
    {
      q: 'Can a candidate apply for multiple districts in ZP Bharti?',
      a: 'As per RDD rules, candidates may apply to different districts provided the exam dates and shift timings do not clash. Separate applications and examination fees are required per district council cadre.',
    },
    {
      q: 'What is the negative marking policy in ZP IBPS exams?',
      a: 'Historically, Maharashtra ZP Bharti examinations conducted by IBPS have not had negative marking. However, candidates must verify the specific instructions on their official admit card and notification PDF.',
    },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Zilla Parishad Bharti 2026 (ZP Maharashtra): Gramsevak, Arogya Sevak & RDD Updates',
    description: 'Comprehensive directory of Maharashtra Zilla Parishad recruitment notifications, district council vacancies, and official government resolutions.',
    url: 'https://examudaan.in/zilla-parishad-bharti-2026',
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
            <span className={styles.pillBadgeSuccess}>Official RDD & 34 Zilla Parishads</span>
            <span className={styles.pillBadge}>{totalCount > 0 ? `${totalCount}+ Live Notifications` : 'Active Hub'}</span>
            <span className={styles.updatedDate}>
              <span className="material-symbols-outlined">verified</span>
              rdd.maharashtra.gov.in Official Source
            </span>
          </div>

          <h1 className={styles.heroTitle}>
            Zilla Parishad Bharti 2026 <span className={styles.heroTitleHighlight}>(ग्रामपंचायत व जिल्हा परिषद)</span>
          </h1>

          <p className={styles.heroSubtitle}>
            Maharashtra Rural Development Department (RDD) & 34 Zilla Parishad recruitment notifications, Gramsevak, Arogya Sevak, Junior Engineer, Clerk, examination schedules, official government resolutions (शासन निर्णय), and merit lists.
          </p>

          <div className={styles.actionRow}>
            <a
              href="https://rdd.maharashtra.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnPrimaryPortal}
            >
              <span className="material-symbols-outlined">open_in_new</span> Go to Official RDD Portal ↗
            </a>
            <Link href="/jobs" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">work</span> All Maharashtra Govt Jobs
            </Link>
            <Link href="/salary-calculator" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">calculate</span> 7th CPC Salary Calculator
            </Link>
            <Link href="/mock-tests" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">quiz</span> CBT Mock Tests
            </Link>
          </div>
        </div>
      </section>

      {/* ── Cadres Overview ── */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Key Posts</span>
            <h2 className={styles.sectionTitle}>Popular Zilla Parishad Cadres & Eligibility</h2>
            <p className={styles.sectionDesc}>
              Standard qualification criteria, 7th Pay Commission salary, and selection pattern for rural development posts.
            </p>
          </div>

          <div className={styles.cadreGrid}>
            {zpCadres.map((cadre, idx) => (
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
                  <Link href="/talathi-question-papers" className={styles.btnCadreSecondary}>
                    <span className="material-symbols-outlined">history_edu</span> PYQ Papers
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
            <h2 className={styles.sectionTitle}>Official ZP Notifications & Government Resolutions (GR)</h2>
            <p className={styles.sectionDesc}>
              Verified notifications and resolutions scraped directly from RDD Maharashtra and district administrative portals.
            </p>
          </div>

          <div className={styles.studyBanner}>
            <span className="material-symbols-outlined">lightbulb</span>
            <div>
              <strong>💡 कसे वाचावे (How to Read):</strong> खालील कोणत्याही जिल्हा परिषद भरती सूचनेसाठी &ldquo;View Full Details&rdquo; वर क्लिक करा — परीक्षेचा तपशील, पात्रता, वयोमर्यादा व अधिकृत शासन निर्णय थेट उघडेल.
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
                    <span className={styles.badgeYear}>ZP 2026</span>
                    <span className={styles.badgeMedium}>महाराष्ट्र शासन (RDD)</span>
                  </div>

                  <Link href={detailUrl} className={styles.paperTitleLink}>
                    <h3 className={styles.paperTitle}>{item.title}</h3>
                  </Link>

                  <div className={styles.paperMeta}>
                    <span>Vibhag: Gram Vikas & Zilla Parishad</span>
                    <span className={styles.metaBullet}>•</span>
                    <span>State: Maharashtra</span>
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
                        <span className="material-symbols-outlined">picture_as_pdf</span> Official Notice / GR (PDF) ↗
                      </a>
                    )}
                    <a
                      href="https://rdd.maharashtra.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.btnOutline}
                    >
                      <span className="material-symbols-outlined">apartment</span> RDD Portal ↗
                    </a>
                  </div>
                </div>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              {page > 1 ? (
                <Link href={`/zilla-parishad-bharti-2026?page=${page - 1}`} className={styles.pageBtn}>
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
                      href={`/zilla-parishad-bharti-2026?page=${p}`}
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
                <Link href={`/zilla-parishad-bharti-2026?page=${page + 1}`} className={styles.pageBtn}>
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
            <span className={styles.sectionTag}>Clarifications</span>
            <h2 className={styles.sectionTitle}>Frequently Asked Questions (ZP Bharti 2026)</h2>
            <p className={styles.sectionDesc}>Answers regarding eligibility criteria, exams, and reservations.</p>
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
