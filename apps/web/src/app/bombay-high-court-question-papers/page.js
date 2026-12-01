// ============================================================
// app/bombay-high-court-question-papers/page.js
// Bombay High Court Junior Clerk, Peon & Hamal Question Papers & Answer Keys
// Target Queries: "bombay high court question paper", "bhc junior clerk question paper pdf"
// ExamUdaan | Official Papers & Final Keys Sourced from bombayhighcourt.gov.in
// Zero Inline Styles Policy Compliant
// ============================================================

import React from 'react'
import Link from 'next/link'
import manifestData from '@/lib/bhcPyqManifest.json'
import curatedData from '@/lib/curatedExamPyqs.json'
import BhcPyqClient from './BhcPyqClient'
import styles from './bhcPyq.module.css'

export const metadata = {
  title: {
    absolute: 'Bombay High Court Question Papers & Answer Keys (PDF) | Junior Clerk & Peon | ExamUdaan',
  },
  description: 'Download official Bombay High Court previous year question papers (2018–2024) and verified answer keys for Junior Clerk (90 Marks) and Peon/Hamal (30 Marks). Read online or solve PYQs free.',
  keywords: [
    'bombay high court question paper', 'bhc junior clerk question paper pdf',
    'bombay high court peon question paper', 'bombay high court screening test paper',
    'bhc clerk answer key 2024', 'bombay high court previous year papers',
    'high court clerk exam pattern', 'bombayhighcourt.gov.in recruitment pyq'
  ],
  alternates: {
    canonical: 'https://examudaan.in/bombay-high-court-question-papers',
  },
  openGraph: {
    title: 'Bombay High Court Question Papers & Answer Keys (PDF) | ExamUdaan',
    description: 'Download official Bombay High Court previous year question papers (2018–2024) and verified answer keys for Junior Clerk and Peon/Hamal screening exams.',
    url: 'https://examudaan.in/bombay-high-court-question-papers',
    siteName: 'ExamUdaan.in',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Bombay High Court Question Papers & Answer Keys | ExamUdaan',
    description: 'Official Bombay High Court Junior Clerk & Peon/Hamal screening test papers with verified answer keys.',
  },
}

export default async function BombayHighCourtPapersPage({ searchParams }) {
  const resolvedParams = await Promise.resolve(searchParams)
  const initialDocId = resolvedParams?.docId || null

  const catalog = manifestData?.items || []
  const curatedQuestions = curatedData?.bhc || []
  const totalSets = catalog.length
  const totalWithKey = catalog.filter(c => c.hasKey).length
  const totalYears = (manifestData.yearsCovered || []).length || 4

  const faqList = [
    {
      q: 'What is the screening test pattern for Bombay High Court Junior Clerk recruitment?',
      a: 'The Junior Clerk screening test consists of 90 multiple choice questions for 90 marks with a duration of 90 minutes. Subjects include General Knowledge (Grammar, Geography, History, Civics), English Language, Marathi Grammar, and Computer Knowledge. There is no negative marking.'
    },
    {
      q: 'What is the exam pattern for Bombay High Court Peon / Hamal post?',
      a: 'The Peon/Hamal screening test consists of 30 objective questions carrying 30 marks with a duration of 30 minutes, covering General Knowledge, Civics, and Basic Marathi Language comprehension.'
    },
    {
      q: 'Where can I find official Bombay High Court screening question papers and answer keys?',
      a: 'ExamUdaan provides official shift papers and final answer keys from the Bombay High Court centralized recruitment cycles (2018, 2019, 2022, 2024) with interactive study workspace reading and online PYQ solving.'
    },
    {
      q: 'Is typing skill test mandatory for Bombay High Court Junior Clerk?',
      a: 'Yes. Candidates shortlisted from the screening test must qualify the Marathi Typing Test (30 wpm — 20 marks) and English Typing Test (40 wpm — 20 marks), followed by a viva-voce interview of 20 marks.'
    }
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Bombay High Court Previous Year Question Papers & Official Answer Keys',
    description: `Official archive of ${totalSets} Bombay High Court screening question papers and final answer keys across Junior Clerk (90 Marks) and Peon/Hamal (30 Marks) from 2018 to 2024.`,
    url: 'https://examudaan.in/bombay-high-court-question-papers',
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
            <span className={styles.breadcrumbCurrent}>Bombay High Court</span>
          </nav>

          {/* Hero Section */}
          <section className={styles.hero}>
            <div className={styles.heroBadgeRow}>
              <span className={styles.pillBadgeSuccess}>Official Archive 2018–2024</span>
              <span className={styles.pillBadgeOrg}>High Court of Judicature at Bombay</span>
              <span className={styles.pillBadge}>Verified Final Keys</span>
            </div>

            <h1 className={styles.heroTitle}>
              Bombay High Court <span className={styles.heroTitleHighlight}>Screening Papers & Answer Keys</span>
            </h1>

            <p className={styles.heroSubtitle}>
              Download authentic Bombay High Court previous year question papers (PDF) and verified final answer keys for Junior Clerk (कनिष्ठ लिपिक — 90 Marks) and Peon/Hamal (शिपाई/हमाल — 30 Marks). Practice directly in the official study workspace.
            </p>

            <div className={styles.heroStatsRow}>
              <div className={styles.statCard}>
                <div className={styles.statNumber}>{totalSets} Papers</div>
                <div className={styles.statLabel}>Screening Test Shifts</div>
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
                <div className={styles.statNumber}>{curatedQuestions.length} PYQs</div>
                <div className={styles.statLabel}>Interactive Practice Bank</div>
              </div>
            </div>
          </section>

          {/* Client Interactive Workspace & Catalog */}
          <BhcPyqClient
            catalog={catalog}
            initialDocId={initialDocId}
            curatedQuestions={curatedQuestions}
            stats={{ totalSets, totalWithKey, totalYears }}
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

