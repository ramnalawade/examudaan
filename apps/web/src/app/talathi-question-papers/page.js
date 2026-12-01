// ============================================================
// app/talathi-question-papers/page.js
// Maharashtra Talathi Bharti Question Papers & Official Answer Keys
// Target Queries: "talathi bharti question paper", "talathi question paper with answers pdf"
// ExamUdaan | TCS Pattern 2019–2023 Shift Papers, Answer Keys & Solved Questions
// Zero Inline Styles Policy Compliant
// ============================================================

import React from 'react'
import Link from 'next/link'
import { query } from '@/lib/pgdb'
import manifestData from '@/lib/talathiPyqManifest.json'
import curatedData from '@/lib/curatedExamPyqs.json'
import TalathiPyqClient from './TalathiPyqClient'
import styles from './talathiPyq.module.css'

export const metadata = {
  title: {
    absolute: 'Talathi Bharti Question Papers & Answer Keys (तलाठी भरती प्रश्नपत्रिका) | ExamUdaan',
  },
  description: 'View Maharashtra Talathi Bharti previous year question papers (2019–2023 TCS pattern) and official answer keys (तलाठी भरती प्रश्नपत्रिका व उत्तरतालिका) directly in browser.',
  keywords: [
    'talathi bharti question paper', 'talathi question paper with answers pdf',
    'talathi question paper 2023', 'tcs talathi pyq', 'talathi bharti 2019 question paper',
    'talathi syllabus', 'tcs pattern question paper talathi', 'mahabhumi talathi paper'
  ],
  alternates: {
    canonical: 'https://examudaan.in/talathi-question-papers',
  },
  openGraph: {
    title: 'Talathi Bharti Question Papers & Answer Keys (TCS Pattern PDF) | ExamUdaan',
    description: 'Download Maharashtra Talathi Bharti previous year question papers (2019–2023 TCS pattern) and official answer keys. Read shift-wise solved papers free.',
    url: 'https://examudaan.in/talathi-question-papers',
    siteName: 'ExamUdaan.in',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Talathi Bharti Question Papers & Answer Keys | ExamUdaan',
    description: 'Download Maharashtra Talathi Bharti previous year question papers & official answer keys (TCS pattern).',
  },
}

export default async function TalathiQuestionPapersPage({ searchParams }) {
  const resolvedParams = await Promise.resolve(searchParams)
  const initialDocId = resolvedParams?.docId || null

  const catalog = manifestData?.items || []
  const curatedQuestions = curatedData?.talathi || []
  const totalSets = catalog.length
  const totalWithKey = catalog.filter(c => c.hasKey).length
  const totalYears = (manifestData.yearsCovered || []).length || 2

  // Live pyq_questions count for Maharashtra Talathi
  let liveQuestionCount = 0
  try {
    const qRes = await query(`
      SELECT COUNT(*)::int AS count 
      FROM pyq_questions 
      WHERE exam ILIKE '%talathi%' OR exam ILIKE '%तलाठी%'
    `)
    const qRows = Array.isArray(qRes) ? qRes : (qRes?.rows || [])
    if (qRows.length > 0) {
      liveQuestionCount = parseInt(qRows[0].count, 10) || 0
    }
  } catch (err) {
    console.warn('[TalathiPage] Could not query live question counts:', err.message)
  }

  const faqList = [
    {
      q: 'What is the TCS pattern for Maharashtra Talathi Bharti?',
      a: 'The TCS computer-based test (CBT) consists of 100 objective questions carrying 200 marks (2 marks per question) with a duration of 120 minutes. There is NO negative marking. Subjects: Marathi (25 Qs/50 M), English (25 Qs/50 M), General Knowledge (25 Qs/50 M), and Intellectual Test/Maths (25 Qs/50 M).',
    },
    {
      q: 'Where can I download Talathi Bharti 2023 question papers with official answer keys?',
      a: 'ExamUdaan provides official shift-wise question papers and verified final answer keys from the 2023 TCS Talathi examination, viewable and downloadable in clean PDF format.',
    },
    {
      q: 'What is the difficulty level of TCS Talathi question papers?',
      a: 'Marathi and English sections follow Senior Secondary / 12th standard level, while General Knowledge and Intellectual Tests are at Graduate degree level. Repeated practice with past TCS shifts is critical for speed and accuracy.',
    },
    {
      q: 'Is normalisation applied to TCS Talathi examination marks?',
      a: 'Yes, because the exam is held across multiple shifts over several weeks, the Revenue Department applies standard equipercentile normalisation formula across all shifts.',
    },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Maharashtra Talathi Bharti Question Papers & Answer Keys (TCS Pattern)',
    description: `Official archive of ${totalSets} TCS pattern Talathi Bharti shift-wise question papers and verified final answer keys.`,
    url: 'https://examudaan.in/talathi-question-papers',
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <Link href="/" className={styles.breadcrumbLink}>Home</Link>
            <span>/</span>
            <Link href="/question-papers" className={styles.breadcrumbLink}>Question Papers</Link>
            <span>/</span>
            <span className={styles.breadcrumbCurrent}>Talathi Bharti (TCS Pattern)</span>
          </nav>

          {/* Hero Section */}
          <section className={styles.hero}>
            <div className={styles.heroBadgeRow}>
              <span className={styles.pillBadgeSuccess}>Official TCS Shifts 2019–2023</span>
              <span className={styles.pillBadgeOrg}>Revenue Department Maharashtra</span>
              <span className={styles.pillBadge}>200 Marks Written Test</span>
            </div>

            <h1 className={styles.heroTitle}>
              Talathi Bharti <span className={styles.heroTitleHighlight}>Question Papers & Answer Keys (तलाठी भरती प्रश्नपत्रिका)</span>
            </h1>

            <p className={styles.heroSubtitle}>
              View authentic TCS pattern Maharashtra Talathi Bharti previous year question papers with verified final answer keys directly in the official browser study workspace.
            </p>

            <div className={styles.heroStatsRow}>
              <div className={styles.statCard}>
                <div className={styles.statNumber}>{totalSets} Papers</div>
                <div className={styles.statLabel}>TCS Shifts & District Papers</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statNumber}>{totalWithKey} Keys</div>
                <div className={styles.statLabel}>Official Final Answer Keys</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statNumber}>{totalYears} Years</div>
                <div className={styles.statLabel}>Recruitment Cycles Covered</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statNumber}>{liveQuestionCount > 0 ? liveQuestionCount : curatedQuestions.length} PYQs</div>
                <div className={styles.statLabel}>Database Solved Questions</div>
              </div>
            </div>
          </section>

          {/* Client Interactive Workspace & Catalog */}
          <TalathiPyqClient
            catalog={catalog}
            initialDocId={initialDocId}
            curatedQuestions={curatedQuestions}
            liveQuestionCount={liveQuestionCount}
          />

          {/* Frequently Asked Questions */}
          <section className={styles.faqSection} aria-label="Frequently Asked Questions">
            <h2 className={styles.faqTitle}>
              Frequently Asked Questions (सतत विचारले जाणारे प्रश्न)
            </h2>
            <div className={styles.faqGrid}>
              {faqList.map((item, idx) => (
                <article key={idx} className={styles.faqItem}>
                  <h3 className={styles.faqQ}>{item.q}</h3>
                  <p className={styles.faqA}>{item.a}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
