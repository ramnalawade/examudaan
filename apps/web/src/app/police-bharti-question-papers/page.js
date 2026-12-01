// ============================================================
// app/police-bharti-question-papers/page.js
// Maharashtra Police Bharti Question Papers & Official Answer Keys
// Target Queries: "police bharti question paper", "maharashtra police bharti question paper"
// ExamUdaan | Official 2018–2024 PDF Papers, Answer Keys & Solved Questions
// Zero Inline Styles Policy Compliant
// ============================================================

import React from 'react'
import Link from 'next/link'
import { query } from '@/lib/pgdb'
import manifestData from '@/lib/policePyqManifest.json'
import curatedData from '@/lib/curatedExamPyqs.json'
import PolicePyqClient from './PolicePyqClient'
import styles from './policePyq.module.css'

export const metadata = {
  title: {
    absolute: 'Maharashtra Police Bharti Question Papers & Answer Keys (पोलीस भरती प्रश्नपत्रिका) | ExamUdaan',
  },
  description: 'View official Maharashtra Police Bharti previous year question papers (2018–2024) and verified answer keys (पोलीस भरती प्रश्नपत्रिका व उत्तरतालिका) for Constable, Driver & SRPF in browser.',
  keywords: [
    'police bharti question paper', 'maharashtra police bharti question paper',
    'police bharti question paper with answer key pdf', 'police constable question paper',
    'police bharti 2024 question paper pdf', 'police bharti 2023 paper',
    'maharashtra police pyq', 'police driver question paper'
  ],
  alternates: {
    canonical: 'https://examudaan.in/police-bharti-question-papers',
  },
  openGraph: {
    title: 'Maharashtra Police Bharti Question Papers & Answer Keys (PDF) | ExamUdaan',
    description: 'Download official Maharashtra Police Bharti previous year question papers (2018–2024) and verified answer keys for Police Constable, Driver & SRPF with solved questions.',
    url: 'https://examudaan.in/police-bharti-question-papers',
    siteName: 'ExamUdaan.in',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Maharashtra Police Bharti Question Papers & Answer Keys | ExamUdaan',
    description: 'Download official Maharashtra Police Bharti previous year question papers & answer keys for Constable, Driver & SRPF.',
  },
}

export default async function PoliceBhartiQuestionPapersPage({ searchParams }) {
  const resolvedParams = await Promise.resolve(searchParams)
  const initialDocId = resolvedParams?.docId || null

  const catalog = manifestData?.items || []
  const curatedQuestions = curatedData?.police || []
  const totalSets = catalog.length
  const totalWithKey = catalog.filter(c => c.hasKey).length
  const totalYears = (manifestData.yearsCovered || []).length || 4

  // Live pyq_questions count for Maharashtra Police
  let liveQuestionCount = 0
  try {
    const qRes = await query(`
      SELECT COUNT(*)::int AS count 
      FROM pyq_questions 
      WHERE exam ILIKE '%police%' OR exam ILIKE '%पोलीस%'
    `)
    const qRows = Array.isArray(qRes) ? qRes : (qRes?.rows || [])
    if (qRows.length > 0) {
      liveQuestionCount = parseInt(qRows[0].count, 10) || 0
    }
  } catch (err) {
    console.warn('[PolicePage] Could not query live question counts:', err.message)
  }

  const faqList = [
    {
      q: 'Where can I download Maharashtra Police Bharti previous year question papers with answer keys?',
      a: 'ExamUdaan provides official Maharashtra Police Constable, Driver, and SRPF previous year question papers (2018–2024) with official final answer keys in browser-readable PDF format.',
    },
    {
      q: 'What is the written exam pattern for Maharashtra Police Bharti?',
      a: 'The written exam consists of 100 objective questions for 100 marks: Marathi Grammar (25 Qs), Mathematics (25 Qs), Intellectual Test / Reasoning (25 Qs), and General Knowledge & Current Affairs (25 Qs). Exam duration is 90 minutes. There is no negative marking.',
    },
    {
      q: 'Are previous year question papers repeated in Police Bharti exams?',
      a: 'Yes, topic weightage and grammatical patterns in Marathi, recurring numeric formulas in Arithmetic, and standard Maharashtra GK questions have shown high repeat frequency across district papers.',
    },
    {
      q: 'How many marks are required in Police Bharti written exam to qualify?',
      a: 'Candidates must score a minimum of 40% marks (40 out of 100) to qualify in the written exam. The final merit list is prepared out of 150 marks (50 Physical + 100 Written).',
    },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Maharashtra Police Bharti Question Papers & Answer Keys',
    description: `Official archive of ${totalSets} Maharashtra Police Constable, Driver, and SRPF previous year question papers and verified final answer keys from 2018 to 2024.`,
    url: 'https://examudaan.in/police-bharti-question-papers',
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
            <span className={styles.breadcrumbCurrent}>Maharashtra Police Bharti</span>
          </nav>

          {/* Hero Section */}
          <section className={styles.hero}>
            <div className={styles.heroBadgeRow}>
              <span className={styles.pillBadgeSuccess}>Official Archive 2018–2024</span>
              <span className={styles.pillBadgeOrg}>Maharashtra State Police</span>
              <span className={styles.pillBadge}>100 Marks Written Test</span>
            </div>

            <h1 className={styles.heroTitle}>
              Maharashtra Police Bharti <span className={styles.heroTitleHighlight}>Question Papers & Answer Keys (पोलीस भरती प्रश्नपत्रिका)</span>
            </h1>

            <p className={styles.heroSubtitle}>
              View authentic district-wise Maharashtra Police Constable, Driver, and SRPF previous year question papers with verified final answer keys directly in your browser. Practice with solved high-frequency questions and topic-wise weightage.
            </p>

            <div className={styles.heroStatsRow}>
              <div className={styles.statCard}>
                <div className={styles.statNumber}>{totalSets} Papers</div>
                <div className={styles.statLabel}>District & Unit Papers</div>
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
          <PolicePyqClient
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
