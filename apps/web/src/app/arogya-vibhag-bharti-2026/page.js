// ============================================================
// app/arogya-vibhag-bharti-2026/page.js — Maharashtra Arogya Vibhag & DMER Bharti 2026 Hub
// Target Queries: "arogya vibhag bharti 2026", "dmer bharti 2026", "maharashtra health department recruitment"
// ExamUdaan | Official Directorate of Medical Education & Research (DMER) & Public Health Department
// Sourced strictly from dmer.maharashtra.gov.in
// Zero Inline Styles Policy Compliant
// ============================================================

import React from 'react'
import Link from 'next/link'
import { query } from '@/lib/pgdb'
import styles from './arogya.module.css'

export const metadata = {
  title: {
    absolute: 'Arogya Vibhag Bharti 2026: DMER, Staff Nurse & Medical Officer | ExamUdaan',
  },
  description: 'Maharashtra Arogya Vibhag & DMER Bharti 2026: Official notification, Staff Nurse (अधिपरिचारिका), Medical Officer (MBBS/BAMS), Pharmacist, Lab Tech, Group C & Group D vacancy breakdown, walk-in dates & official PDF.',
  keywords: [
    'arogya vibhag bharti 2026', 'dmer bharti 2026', 'maharashtra arogya vibhag recruitment',
    'staff nurse bharti 2026', 'dmer staff nurse vacancy', 'medical officer walk in interview',
    'dmer maharashtra gov in', 'arogya vibhag hall ticket', 'group c group d health'
  ],
  alternates: {
    canonical: 'https://examudaan.in/arogya-vibhag-bharti-2026',
  },
  openGraph: {
    title: 'Arogya Vibhag Bharti 2026: DMER, Staff Nurse & Medical Officer | ExamUdaan',
    description: 'Official Maharashtra Health Department & DMER recruitment notifications, medical college vacancies, walk-in interviews, and answer keys.',
    url: 'https://examudaan.in/arogya-vibhag-bharti-2026',
    siteName: 'ExamUdaan.in',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Arogya Vibhag Bharti 2026 (DMER Maharashtra) | ExamUdaan',
    description: 'Latest official DMER notifications, Staff Nurse, Medical Officer vacancies, and walk-in interviews across Maharashtra.',
  },
}

export default async function ArogyaVibhagBharti2026Page({ searchParams }) {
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
      WHERE UPPER(o.acronym) IN ('DMER', 'NHM', 'PHD') OR en.title ILIKE '%DMER%' OR en.title ILIKE '%वैद्यकीय%' OR en.title ILIKE '%Arogya%'
    `)
    totalCount = countRes?.[0]?.count ?? countRes?.rows?.[0]?.count ?? 0

    const listRes = await query(`
      SELECT 
        en.id, en.title, en.slug, en.notification_pdf, en.notification_type,
        en.status, en.published_at, en.exam_cities, en.source_url,
        en.application_links, en.ai_extracted_data
      FROM exam_notifications en
      JOIN organizations o ON o.id = en.organization_id
      WHERE UPPER(o.acronym) IN ('DMER', 'NHM', 'PHD') OR en.title ILIKE '%DMER%' OR en.title ILIKE '%वैद्यकीय%' OR en.title ILIKE '%Arogya%'
      ORDER BY en.id DESC
      LIMIT $1 OFFSET $2
    `, [pageSize, offset])
    notifications = Array.isArray(listRes) ? listRes : (listRes?.rows || [])
  } catch (err) {
    console.error('Failed to load DMER notifications from DB:', err)
  }

  const totalPages = Math.ceil(totalCount / pageSize) || 1

  const arogyaCadres = [
    {
      role: 'Staff Nurse (अधिपरिचारिका)',
      roleMr: 'स्टाफ नर्स / अधिपरिचारिका (गट क)',
      qual: 'GNM (General Nursing & Midwifery) Diploma or B.Sc Nursing + MNC Reg.',
      age: '18 to 38 Years (Reserved: 43 Years)',
      pay: 'Level S-14 (₹38,600 – ₹1,22,800)',
      selection: 'Online Computer-Based Test (CBT) + MNC Verification',
      jobQuery: 'Staff Nurse',
    },
    {
      role: 'Medical Officer (Group A / Contract)',
      roleMr: 'वैद्यकीय अधिकारी (MBBS / BAMS / Specialist)',
      qual: 'MBBS / BAMS from MCI/NMC recognized institute + MMC Reg.',
      age: '18 to 38 / 45 Years',
      pay: 'Level S-20 (₹56,100 – ₹1,77,500) + NPA Allowance',
      selection: 'Direct Walk-in Interview + Academic Merit Score',
      jobQuery: 'Medical Officer',
    },
    {
      role: 'Pharmacist (औषध निर्माण अधिकारी)',
      roleMr: 'औषध निर्माता / औषध निर्माण अधिकारी',
      qual: 'Diploma in Pharmacy (D.Pharm) or B.Pharm with State Council Reg.',
      age: '18 to 38 Years',
      pay: 'Level S-10 (₹29,200 – ₹92,300)',
      selection: 'Online CBT (Technical Pharmacy 80 Marks + General 120 Marks)',
      jobQuery: 'Pharmacist',
    },
    {
      role: 'Laboratory Technician / Scientific Officer',
      roleMr: 'प्रयोगशाळा तंत्रज्ञ / वैज्ञानिक अधिकारी',
      qual: 'B.Sc in Chemistry / Biology / Microbiology + DMLT Diploma',
      age: '18 to 38 Years',
      pay: 'Level S-13 (₹35,400 – ₹1,12,400)',
      selection: 'Computer-Based Written Examination + Lab Skill Test',
      jobQuery: 'Technician',
    },
    {
      role: 'X-Ray & Radiography Technician',
      roleMr: 'क्ष-किरण तंत्रज्ञ / रेडिओग्राफर',
      qual: '12th Science + Diploma in Radiography / Medical Imaging',
      age: '18 to 38 Years',
      pay: 'Level S-10 (₹29,200 – ₹92,300)',
      selection: 'Online CBT Examination + Practical Document Verification',
      jobQuery: 'Radiography',
    },
    {
      role: 'Professor & Asst Professor (Govt Medical Colleges)',
      roleMr: 'प्राध्यापक / सहयोगी प्राध्यापक (शासकीय वैद्यकीय महाविद्यालये)',
      qual: 'MD / MS / DNB in relevant clinical or non-clinical specialty + Teaching Exp.',
      age: 'Up to 45 / 50 Years',
      pay: 'Level S-27 (₹1,31,400 – ₹2,17,100) / Level S-23',
      selection: 'Institutional Selection Board Walk-in Interview',
      jobQuery: 'Professor',
    },
  ]

  const faqList = [
    {
      q: 'What is the official website for DMER Maharashtra recruitments?',
      a: 'The official portal for Directorate of Medical Education & Research Maharashtra notifications is https://dmer.maharashtra.gov.in. Advertisements for GMC Gondia, BJMC Pune, Grant Medical College, and Nagpur GMC are published here.',
    },
    {
      q: 'Is Maharashtra Nursing Council (MNC) registration mandatory for Staff Nurse posts?',
      a: 'Yes, candidates applying for Staff Nurse (अधिपरिचारिका) must possess a valid, active registration with Maharashtra Nursing Council (MNC) on the date of application.',
    },
    {
      q: 'What is the selection process for DMER Medical Officer and Professor posts?',
      a: 'Medical Officer and Professor recruitments in Government Medical Colleges frequently follow a direct walk-in interview model based on MBBS/MD percentage, academic experience, and interview performance.',
    },
    {
      q: 'What is the salary of an Arogya Vibhag Staff Nurse in Maharashtra?',
      a: 'A Staff Nurse receives salary under 7th Pay Commission Level S-14 (Basic Pay ₹38,600 to ₹1,22,800). Total gross salary is approximately ₹54,000 to ₹58,000 per month including DA, HRA, and Nursing Allowance.',
    },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Arogya Vibhag Bharti 2026: DMER, Staff Nurse & Medical Officer Updates',
    description: 'Comprehensive directory of Maharashtra Health Department & DMER recruitment notifications, hospital vacancies, and official medical college walk-in dates.',
    url: 'https://examudaan.in/arogya-vibhag-bharti-2026',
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
            <span className={styles.pillBadgeSuccess}>Official DMER & Arogya Vibhag</span>
            <span className={styles.pillBadge}>{totalCount > 0 ? `${totalCount}+ Live Notifications` : 'Active Hub'}</span>
            <span className={styles.updatedDate}>
              <span className="material-symbols-outlined">verified</span>
              dmer.maharashtra.gov.in Official Source
            </span>
          </div>

          <h1 className={styles.heroTitle}>
            Arogya Vibhag Bharti 2026 <span className={styles.heroTitleHighlight}>(DMER & वैद्यकीय शिक्षण)</span>
          </h1>

          <p className={styles.heroSubtitle}>
            Directorate of Medical Education & Research (DMER) & Public Health Department official recruitment notifications, Staff Nurse (अधिपरिचारिका), Medical Officer, Pharmacist, Lab Technician, and Government Medical College walk-in interviews.
          </p>

          <div className={styles.actionRow}>
            <a
              href="https://dmer.maharashtra.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnPrimaryPortal}
            >
              <span className="material-symbols-outlined">open_in_new</span> Go to Official DMER Portal ↗
            </a>
            <Link href="/walk-in-interviews" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">badge</span> Walk-in Interviews
            </Link>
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
            <span className={styles.sectionTag}>Medical & Paramedical</span>
            <h2 className={styles.sectionTitle}>Key Arogya Vibhag & DMER Cadres</h2>
            <p className={styles.sectionDesc}>
              Eligibility criteria, 7th Pay Commission pay matrix, and selection modes across health institutes.
            </p>
          </div>

          <div className={styles.cadreGrid}>
            {arogyaCadres.map((cadre, idx) => (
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
                  <Link href="/walk-in-interviews" className={styles.btnCadreSecondary}>
                    <span className="material-symbols-outlined">badge</span> Walk-ins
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
            <h2 className={styles.sectionTitle}>Official DMER Maharashtra Notifications & Advertisements</h2>
            <p className={styles.sectionDesc}>
              Verified notices and doctor/nurse recruitments scraped directly from dmer.maharashtra.gov.in.
            </p>
          </div>

          <div className={styles.studyBanner}>
            <span className="material-symbols-outlined">lightbulb</span>
            <div>
              <strong>💡 कसे वाचावे (How to Read):</strong> खालील कोणत्याही आरोग्य विभाग सूचनेसाठी &ldquo;View Full Details&rdquo; वर क्लिक करा — परीक्षेचा तपशील, पात्रता, वयोमर्यादा व अधिकृत जाहिरात थेट उघडेल.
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
                    <span className={styles.badgeYear}>DMER 2026</span>
                    <span className={styles.badgeMedium}>वैद्यकीय शिक्षण व संशोधन</span>
                  </div>

                  <Link href={detailUrl} className={styles.paperTitleLink}>
                    <h3 className={styles.paperTitle}>{item.title}</h3>
                  </Link>

                  <div className={styles.paperMeta}>
                    <span>Vibhag: DMER / Arogya Vibhag</span>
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
                        <span className="material-symbols-outlined">picture_as_pdf</span> View Official Notice / PDF ↗
                      </a>
                    )}
                    <a
                      href="https://dmer.maharashtra.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.btnOutline}
                    >
                      <span className="material-symbols-outlined">apartment</span> DMER Website ↗
                    </a>
                  </div>
                </div>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              {page > 1 ? (
                <Link href={`/arogya-vibhag-bharti-2026?page=${page - 1}`} className={styles.pageBtn}>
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
                      href={`/arogya-vibhag-bharti-2026?page=${p}`}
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
                <Link href={`/arogya-vibhag-bharti-2026?page=${page + 1}`} className={styles.pageBtn}>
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
            <span className={styles.sectionTag}>Details</span>
            <h2 className={styles.sectionTitle}>Frequently Asked Questions (Arogya Vibhag 2026)</h2>
            <p className={styles.sectionDesc}>Guidelines regarding medical council registration, exam format, and postings.</p>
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
