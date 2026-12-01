// ============================================================
// app/railway-recruitment-2026/[cadre]/page.js — Dedicated Railway Cadre Hub
// Detailed Syllabus, 7th CPC Salary, Eligibility, CBT Pattern & Live Notices
// Zero Inline Styles Policy Compliant | ExamUdaan
// ============================================================

import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { query } from '@/lib/pgdb'
import { RRB_CADRES, getRailwayCadre } from '@/lib/railwayCadresData'
import styles from './cadre.module.css'

export async function generateStaticParams() {
  return RRB_CADRES.map(c => ({ cadre: c.slug }))
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params
  const cadre = getRailwayCadre(resolvedParams.cadre)
  if (!cadre) return { title: { absolute: 'Cadre Not Found | ExamUdaan' } }

  const title = `RRB ${cadre.role}: Syllabus, Eligibility, 7th CPC Salary & Mock Test | ExamUdaan`
  const description = `Complete official guide for Indian Railways ${cadre.role} (${cadre.cen}): Detailed educational qualifications, age limit, medical fitness standards, CBT-1 & CBT-2 syllabus breakdown, salary scale and online apply.`

  return {
    title: { absolute: title },
    description,
    keywords: [
      `rrb ${cadre.slug} syllabus`,
      `railway ${cadre.slug} eligibility`,
      `rrb ${cadre.slug} salary`,
      `rrb ${cadre.cen}`,
      'rrb railway recruitment 2026',
      'rrbapply.gov.in online apply',
    ],
    alternates: {
      canonical: `https://examudaan.in/railway-recruitment-2026/${cadre.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://examudaan.in/railway-recruitment-2026/${cadre.slug}`,
      siteName: 'ExamUdaan.in',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

export default async function RailwayCadrePage({ params }) {
  const resolvedParams = await params
  const cadre = getRailwayCadre(resolvedParams.cadre)
  if (!cadre) notFound()

  // Query live matching notifications for this cadre from Postgres
  let liveNotices = []
  try {
    const listRes = await query(`
      SELECT 
        en.id, en.title, en.slug, en.notification_pdf, en.notification_type,
        en.status, en.published_at, en.application_links, en.ai_extracted_data
      FROM exam_notifications en
      JOIN organizations o ON o.id = en.organization_id
      WHERE UPPER(o.acronym) = 'RRB' 
        AND (en.title ILIKE $1 OR en.title ILIKE $2 OR en.title ILIKE $3)
      ORDER BY en.id DESC
      LIMIT 8
    `, [`%${cadre.slug}%`, `%${cadre.jobQuery}%`, `%${cadre.cen}%`])

    liveNotices = Array.isArray(listRes) ? listRes : (listRes?.rows || [])
  } catch (err) {
    console.error(`Failed to load notices for cadre ${cadre.slug}:`, err)
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${cadre.role} Official Recruitment Guide & Syllabus`,
    description: cadre.shortDesc,
    url: `https://examudaan.in/railway-recruitment-2026/${cadre.slug}`,
    publisher: {
      '@type': 'Organization',
      name: 'ExamUdaan',
      url: 'https://examudaan.in',
    },
  }

  const faqList = [
    {
      q: `What is the minimum educational qualification for RRB ${cadre.role}?`,
      a: cadre.qual,
    },
    {
      q: `What is the pay scale of an RRB ${cadre.role}?`,
      a: `Under 7th CPC recommendations, RRB ${cadre.role} receives salary under ${cadre.payDetails?.payLevel || cadre.pay} with basic starting pay of ${cadre.payDetails?.basicPay || 'Level scale'}. Total gross salary in metro cities is approx ${cadre.payDetails?.approxGross || cadre.pay}.`,
    },
    {
      q: `What are the stages of examination for RRB ${cadre.role}?`,
      a: cadre.selection,
    },
    {
      q: `What is the medical fitness standard required for ${cadre.role}?`,
      a: cadre.medicalStandard || 'Candidates must meet the vision and fitness requirements prescribed in the official CEN notification.',
    },
    {
      q: `Where do candidates apply online for ${cadre.cen}?`,
      a: 'The centralized application portal for all 21 Railway Recruitment Boards is https://rrbapply.gov.in.',
    },
  ]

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

      {/* ── Breadcrumb Bar ── */}
      <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
        <div className={styles.breadcrumbContainer}>
          <ol className={styles.breadcrumbList}>
            <li>
              <Link href="/" className={styles.breadcrumbLink}>Home</Link>
            </li>
            <li className={styles.breadcrumbSep}>/</li>
            <li>
              <Link href="/railway-recruitment-2026" className={styles.breadcrumbLink}>Railway Recruitment 2026</Link>
            </li>
            <li className={styles.breadcrumbSep}>/</li>
            <li className={styles.breadcrumbCurrent}>{cadre.role}</li>
          </ol>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.badgeRow}>
            <span className={styles.pillBadgeCen}>{cadre.cen}</span>
            <span className={styles.pillBadgeSuccess}>Official Central Railways</span>
            <span className={styles.pillBadge}>{cadre.payDetails?.payLevel || '7th CPC Scale'}</span>
          </div>

          <h1 className={styles.heroTitle}>{cadre.role}</h1>
          <div className={styles.heroTitleMr}>{cadre.roleMr}</div>

          <p className={styles.heroSubtitle}>
            {cadre.shortDesc} {cadre.shortDescMr}
          </p>

          <div className={styles.actionRow}>
            <a href="#syllabus" className={styles.btnPrimary}>
              <span className="material-symbols-outlined">menu_book</span> Full Syllabus & Pattern
            </a>
            <a href="#notices" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">notifications</span> Live Notices ({liveNotices.length})
            </a>
            <Link href="/mock-tests" className={styles.btnSecondary}>
              <span className="material-symbols-outlined">quiz</span> Free CBT Mock Test
            </Link>
            <a
              href="https://rrbapply.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnSecondary}
            >
              <span className="material-symbols-outlined">open_in_new</span> Apply on rrbapply.gov.in ↗
            </a>
          </div>
        </div>
      </section>

      {/* ── Key Eligibility & Salary Highlights Table ── */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Key Parameters</span>
            <h2 className={styles.sectionTitle}>Eligibility Criteria, Age Limit & 7th CPC Salary</h2>
            <p className={styles.sectionDesc}>
              Official parameters published under Ministry of Railways Central Employment Notice {cadre.cen}.
            </p>
          </div>

          <div className={styles.tableCard}>
            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <tbody>
                  <tr>
                    <td className={styles.paramLabel}>Conducting Body</td>
                    <td className={styles.paramValue}>
                      Railway Recruitment Control Board (RRCB) / Railway Recruitment Board (RRB Mumbai)
                    </td>
                  </tr>
                  <tr>
                    <td className={styles.paramLabel}>Central Employment Notice (CEN)</td>
                    <td className={styles.paramValue}>
                      <strong>{cadre.cen}</strong> (Centralized Railway Recruitment)
                    </td>
                  </tr>
                  <tr>
                    <td className={styles.paramLabel}>Essential Qualifications</td>
                    <td className={styles.paramValue}>
                      <ul className={styles.bulletList}>
                        {cadre.qualDetails?.map((q, idx) => (
                          <li key={idx}>{q}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                  <tr>
                    <td className={styles.paramLabel}>Age Limit Criteria</td>
                    <td className={styles.paramValue}>
                      {cadre.age}
                      {cadre.ageDetails && (
                        <div className={styles.paramNote}>
                          Open/General: 18 to {cadre.ageDetails.max} Years | OBC (Non-Creamy): Up to {cadre.ageDetails.obcMax} Years | SC/ST: Up to {cadre.ageDetails.scStMax} Years
                        </div>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className={styles.paramLabel}>7th CPC Pay Scale & Allowances</td>
                    <td className={styles.paramValue}>
                      <strong>{cadre.payDetails?.payLevel || cadre.pay}</strong> — Basic starting pay: {cadre.payDetails?.basicPay || 'Applicable Scale'}.
                      <div className={styles.paramHighlight}>
                        Approx Gross Monthly Salary: <strong>{cadre.payDetails?.approxGross || cadre.pay}</strong>
                      </div>
                      {cadre.payDetails?.allowanceNote && (
                        <div className={styles.paramTip}>
                          💡 <em>{cadre.payDetails.allowanceNote}</em>
                        </div>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className={styles.paramLabel}>Medical Fitness Standard</td>
                    <td className={styles.paramValue}>
                      <strong>{cadre.medicalStandard}</strong>
                      {cadre.medicalDetails && (
                        <ul className={styles.bulletList}>
                          {cadre.medicalDetails.map((m, idx) => (
                            <li key={idx}>{m}</li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className={styles.paramLabel}>Selection Stages</td>
                    <td className={styles.paramValue}>
                      {cadre.selection}
                    </td>
                  </tr>
                  <tr>
                    <td className={styles.paramLabel}>Official Central Portal</td>
                    <td className={styles.paramValue}>
                      <a
                        href={cadre.officialPortal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.paramPortalLink}
                      >
                        {cadre.officialPortal.replace(/^https?:\/\//, '')} ↗
                      </a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ── Examination Pattern & Syllabus Breakdown ── */}
      <section id="syllabus" className={styles.sectionAlt}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Exam Pattern</span>
            <h2 className={styles.sectionTitle}>Computer-Based Test (CBT) Syllabus & Marks Scheme</h2>
            <p className={styles.sectionDesc}>
              Stage-wise examination pattern, subject weightage, duration and negative marking guidelines.
            </p>
          </div>

          <div className={styles.stagesGrid}>
            {cadre.selectionStages?.map((stage, idx) => (
              <div key={idx} className={styles.stageCard}>
                <div className={styles.stageHeader}>
                  <h3 className={styles.stageTitle}>
                    <span className={`material-symbols-outlined ${styles.stageTitleIcon}`}>assignment_turned_in</span>
                    {stage.stage}
                  </h3>
                </div>
                <div className={styles.stageDesc}>{stage.details}</div>

                {stage.subjects && stage.subjects.length > 0 && (
                  <div className={styles.subjectGrid}>
                    {stage.subjects.map((sub, sIdx) => (
                      <div key={sIdx} className={styles.subjectBox}>
                        <div className={styles.subjectName}>{sub.name}</div>
                        <div className={styles.subjectQs}>{sub.qs}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Live Database Notifications for this Cadre ── */}
      <section id="notices" className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Live Notices</span>
            <h2 className={styles.sectionTitle}>Active RRB Notices & Question Papers for {cadre.role}</h2>
            <p className={styles.sectionDesc}>
              Verified official notifications, answer key trackers, and gazettes ingested directly from rrb.indianrailways.gov.in.
            </p>
          </div>

          {liveNotices.length > 0 ? (
            <div className={styles.notificationList}>
              {liveNotices.map((item) => {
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
                      <span className={styles.badgeYear}>{cadre.cen}</span>
                      <span className={styles.badgeMedium}>RRB Mumbai</span>
                    </div>

                    <Link href={detailUrl} className={styles.paperTitleLink}>
                      <h3 className={styles.paperTitle}>{item.title}</h3>
                    </Link>

                    <div className={styles.paperMeta}>
                      <span>Exam Board: Railway Recruitment Board</span>
                      <span className={styles.metaBullet}>•</span>
                      <span>Cadre: {cadre.role}</span>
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
                          <span className="material-symbols-outlined">picture_as_pdf</span> Official PDF Notice ↗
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
          ) : (
            <div className={styles.emptyStateBox}>
              <span className={`material-symbols-outlined ${styles.emptyStateIcon}`}>notifications_active</span>
              <h3 className={styles.emptyStateTitle}>
                New CEN Recruitment Notices For {cadre.role}
              </h3>
              <p className={styles.emptyStateDesc}>
                All upcoming central notifications, exam schedules, and city slips are monitored 24/7 directly from official railway servers.
              </p>
              <Link href={`/jobs?q=${encodeURIComponent(cadre.jobQuery)}`} className={styles.btnPrimary}>
                <span className="material-symbols-outlined">search</span> Search Jobs Directory
              </Link>
            </div>
          )}

          {/* ── Practice & Preparation Callout ── */}
          <div className={styles.practiceBox}>
            <div className={styles.practiceContent}>
              <h3 className={styles.practiceTitle}>Practice for RRB {cadre.role} Computer-Based Test (CBT)</h3>
              <p className={styles.practiceDesc}>
                Attempt full-length timed mock tests simulated according to the official RDSO / RRB question pattern, solve previous year papers, and calculate expected 7th CPC in-hand earnings.
              </p>
            </div>
            <div className={styles.practiceActions}>
              <Link href="/mock-tests" className={styles.btnPrimary}>
                <span className="material-symbols-outlined">quiz</span> Free CBT Mock Test
              </Link>
              <Link href="/question-papers" className={styles.btnSecondary}>
                <span className="material-symbols-outlined">history_edu</span> Previous Papers
              </Link>
              <Link href="/salary-calculator" className={styles.btnSecondary}>
                <span className="material-symbols-outlined">calculate</span> Salary Calculator
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQs Section ── */}
      <section className={styles.sectionAlt}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Frequently Asked Questions</span>
            <h2 className={styles.sectionTitle}>RRB {cadre.role} FAQs</h2>
            <p className={styles.sectionDesc}>
              Common queries answered regarding eligibility, exam stages, syllabus, and pay scale.
            </p>
          </div>

          <div className={styles.faqGrid}>
            {faqList.map((item, idx) => (
              <div key={idx} className={styles.faqItem}>
                <h3 className={styles.faqQuestion}>{item.q}</h3>
                <div className={styles.faqAnswer}>{item.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
