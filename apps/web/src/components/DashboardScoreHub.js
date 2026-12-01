'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getPrepVault } from '../lib/prepVault'
import s from './DashboardScoreHub.module.css'

function resolveExamResources(attempt) {
  const slug = (attempt?.testSlug || '').toLowerCase()
  const title = (attempt?.testTitle || '').toLowerCase()
  if (slug.includes('police') || title.includes('police')) {
    return {
      syllabusUrl: '/syllabus/maharashtra-police',
      syllabusLabel: 'Police Bharti Official Syllabus & Weightage',
      papersUrl: '/police-bharti-question-papers',
      papersLabel: 'Revisit Police Bharti Question Papers & Keys',
    }
  }
  if (slug.includes('talathi') || title.includes('talathi')) {
    return {
      syllabusUrl: '/syllabus/maharashtra-talathi',
      syllabusLabel: 'Talathi Bharti Official TCS Syllabus',
      papersUrl: '/talathi-question-papers',
      papersLabel: 'Revisit Talathi Shift Papers & Answer Keys',
    }
  }
  if (slug.includes('ssc') || title.includes('ssc')) {
    return {
      syllabusUrl: '/syllabus/ssc-cgl',
      syllabusLabel: 'SSC CGL Tier-1 & Tier-2 Syllabus',
      papersUrl: '/ssc-recruitment-2026',
      papersLabel: 'Revisit SSC Notices & Official Keys',
    }
  }
  return {
    syllabusUrl: '/syllabus/mpsc-combined',
    syllabusLabel: 'MPSC Combined / Rajyaseva Syllabus',
    papersUrl: '/mpsc/group-b-previous-year-papers',
    papersLabel: 'Revisit MPSC Question Papers & Final Keys',
  }
}

function mapSubjectToPyqUrl(subjectName) {
  const sn = (subjectName || '').toLowerCase()
  if (sn.includes('marathi') || sn.includes('मराठी')) return '/pyq/marathi'
  if (sn.includes('english') || sn.includes('इंग्रजी')) return '/pyq/english'
  if (sn.includes('polity') || sn.includes('राज्य') || sn.includes('पॉलिट')) return '/pyq/polity'
  if (sn.includes('history') || sn.includes('इतिहास')) return '/pyq/history'
  if (sn.includes('geo') || sn.includes('भूगोल')) return '/pyq/geography'
  if (sn.includes('econ') || sn.includes('अर्थ')) return '/pyq/economy'
  if (sn.includes('science') || sn.includes('विज्ञान')) return '/pyq/science'
  if (sn.includes('law') || sn.includes('कायदे') || sn.includes('विधी')) return '/pyq/law'
  if (sn.includes('reason') || sn.includes('math') || sn.includes('गणित') || sn.includes('बुद्धिमत्ता')) return '/pyq/reasoning'
  return '/pyq'
}

export default function DashboardScoreHub() {
  const [vault, setVault] = useState({ attempts: [], subjectAccuracy: {}, mistakeNotebook: [] })

  useEffect(() => {
    setVault(getPrepVault())
    function onVaultUpdate(e) {
      setVault(e?.detail || getPrepVault())
    }
    window.addEventListener('examudaan:vault_updated', onVaultUpdate)
    return () => window.removeEventListener('examudaan:vault_updated', onVaultUpdate)
  }, [])

  const attemptsList = Array.isArray(vault?.attempts) ? vault.attempts : []
  const latestAttempt = attemptsList[0] || null
  const unrevisedMistakes = (Array.isArray(vault?.mistakeNotebook) ? vault.mistakeNotebook : []).filter(
    m => m.status !== 'mastered'
  )
  const weakSubjects = Object.entries(vault?.subjectAccuracy || {})
    .filter(([, st]) => st && st.attempted > 0)
    .map(([subject, st]) => ({ subject, ...st }))
    .sort((a, b) => (a.accuracyPercent || 0) - (b.accuracyPercent || 0))

  const matchedRes = resolveExamResources(latestAttempt)
  const topWeakSubject = weakSubjects[0] || null

  if (attemptsList.length === 0) {
    return (
      <section className={s.scoreHubCard} aria-label="Your Test Scores and Study Plan">
        <div className={s.scoreHubHeader}>
          <div>
            <h2 className={s.scoreHubTitle}>🎯 Your Test Scores &amp; Next Score-Booster Plan</h2>
            <p className={s.scoreHubSub}>
              Take a free CBT Mock Test to unlock your marks breakdown, weak-subject diagnosis, and personalized revision plan.
            </p>
          </div>
          <Link href="/mock-tests" className={s.scoreBtnPrimary}>
            ⏱️ Take Free Mock Test →
          </Link>
        </div>

        <div className={s.scorePlanGrid}>
          <div className={s.scorePlanItem}>
            <div>
              <span className={s.scorePlanBadge}>Step 1 • Baseline Test</span>
              <div className={s.scorePlanItemTitle}>MPSC Combined Prelims Full Mock (100 Qs)</div>
              <div className={s.scorePlanItemDesc}>60 Mins • Instant marks, subject accuracy &amp; rank analysis.</div>
            </div>
            <div className={s.ctaRow}>
              <Link href="/mock-tests/mpsc-combined-full-prelims" className={s.scoreBtnPrimary}>
                Start MPSC Mock →
              </Link>
              <Link href="/mock-tests/maharashtra-police-written-mock" className={s.scoreBtnSecondary}>
                Police Mock
              </Link>
            </div>
          </div>

          <div className={s.scorePlanItem}>
            <div>
              <span className={s.scorePlanBadge}>Step 2 • Revisit Papers &amp; Syllabus</span>
              <div className={s.scorePlanItemTitle}>Official Papers, Syllabus &amp; Study Planner</div>
              <div className={s.scorePlanItemDesc}>View Police, Talathi, Rajyaseva &amp; Group B/C papers in browser.</div>
            </div>
            <div className={s.ctaRow}>
              <Link href="/question-papers" className={s.scoreBtnSecondary}>📄 View Papers</Link>
              <Link href="/syllabus" className={s.scoreBtnSecondary}>📖 Syllabus</Link>
              <Link href="/study-planner" className={s.scoreBtnSecondary}>📅 Study Plan</Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className={s.scoreHubCard} aria-label="Your Test Scores and Next Steps">
      <div className={s.scoreHubHeader}>
        <div>
          <h2 className={s.scoreHubTitle}>🎯 Your Test Scores &amp; Next Score-Booster Plan</h2>
          <p className={s.scoreHubSub}>
            Latest: <strong>{latestAttempt.testTitle}</strong> — focus on your weakest subjects &amp; revisit official papers to boost your marks.
          </p>
        </div>
        <Link href={`/mock-tests/${latestAttempt.testSlug}`} className={s.scoreBtnPrimary}>
          🔄 Retake Latest Test
        </Link>
      </div>

      <div className={s.scoreMetricsGrid}>
        <div className={s.scoreMetricBox}>
          <div className={s.scoreMetricLabel}>Latest Marks</div>
          <div className={`${s.scoreMetricVal} ${s.scoreMetricAccent}`}>
            {latestAttempt.score} / {latestAttempt.maxMarks}
          </div>
        </div>
        <div className={s.scoreMetricBox}>
          <div className={s.scoreMetricLabel}>Latest Accuracy</div>
          <div className={`${s.scoreMetricVal} ${s.scoreMetricGreen}`}>
            {latestAttempt.percentage}%
          </div>
        </div>
        <div className={s.scoreMetricBox}>
          <div className={s.scoreMetricLabel}>Tests Completed</div>
          <div className={s.scoreMetricVal}>{attemptsList.length}</div>
        </div>
        <div className={s.scoreMetricBox}>
          <div className={s.scoreMetricLabel}>Mistakes to Revise</div>
          <div className={s.scoreMetricVal}>{unrevisedMistakes.length} Qs</div>
        </div>
      </div>

      <div className={s.scoreSectionLabel}>📊 Recent Tests &amp; Marks</div>
      <div className={s.scoreAttemptsList}>
        {attemptsList.slice(0, 4).map((att, idx) => (
          <div key={att.id || idx} className={s.scoreAttemptRow}>
            <div>
              <div className={s.scoreAttemptTitle}>{att.testTitle}</div>
              <div className={s.scoreAttemptMeta}>
                Marks: <strong>{att.score}/{att.maxMarks}</strong> ({att.percentage}%) • Correct: {att.correctCount} • Wrong: {att.wrongCount}
              </div>
            </div>
            <Link href={`/mock-tests/${att.testSlug}`} className={s.scoreBtnSecondary}>
              🔄 Retake / Improve
            </Link>
          </div>
        ))}
      </div>

      <div className={s.scoreSectionLabel}>🚀 Recommended Next Steps to Improve Your Score</div>
      <div className={s.scorePlanGrid}>
        <div className={s.scorePlanItem}>
          <div>
            <span className={s.scorePlanBadge}>Weakest Subject Focus</span>
            <div className={s.scorePlanItemTitle}>
              {topWeakSubject
                ? `Improve ${topWeakSubject.subject} (${topWeakSubject.accuracyPercent}% accuracy)`
                : 'Practice High-Frequency PYQs'}
            </div>
            <div className={s.scorePlanItemDesc}>
              {topWeakSubject
                ? `You got ${topWeakSubject.wrong} wrong out of ${topWeakSubject.attempted} in ${topWeakSubject.subject}. Practice topic-wise PYQs to close this gap.`
                : 'Solve topic-wise previous year questions with verified explanations.'}
            </div>
          </div>
          <Link
            href={topWeakSubject ? mapSubjectToPyqUrl(topWeakSubject.subject) : '/pyq'}
            className={s.scoreBtnPrimary}
          >
            📝 Practice {topWeakSubject ? topWeakSubject.subject : 'PYQ'} Questions →
          </Link>
        </div>

        <div className={s.scorePlanItem}>
          <div>
            <span className={s.scorePlanBadge}>Revisit Official Papers</span>
            <div className={s.scorePlanItemTitle}>{matchedRes.papersLabel}</div>
            <div className={s.scorePlanItemDesc}>
              View original commission question papers and official final answer keys in browser.
            </div>
          </div>
          <Link href={matchedRes.papersUrl} className={s.scoreBtnSecondary}>
            📄 View Papers &amp; Keys in Browser →
          </Link>
        </div>

        <div className={s.scorePlanItem}>
          <div>
            <span className={s.scorePlanBadge}>Syllabus &amp; Weightage</span>
            <div className={s.scorePlanItemTitle}>{matchedRes.syllabusLabel}</div>
            <div className={s.scorePlanItemDesc}>
              Review high-weightage topics and track completed syllabus units.
            </div>
          </div>
          <Link href={matchedRes.syllabusUrl} className={s.scoreBtnSecondary}>
            📖 Review Syllabus →
          </Link>
        </div>

        <div className={s.scorePlanItem}>
          <div>
            <span className={s.scorePlanBadge}>Daily Revision &amp; Mistakes</span>
            <div className={s.scorePlanItemTitle}>
              {unrevisedMistakes.length > 0
                ? `Revise ${unrevisedMistakes.length} Mistakes & Study Plan`
                : 'Generate Your Next Study Plan'}
            </div>
            <div className={s.scorePlanItemDesc}>
              Use spaced repetition on your Mistake Notebook and update your daily study timetable.
            </div>
          </div>
          <div className={s.ctaRow}>
            <Link href="/mpsc/my-preparation" className={s.scoreBtnSecondary}>📓 Mistake Notebook</Link>
            <Link href="/study-planner" className={s.scoreBtnSecondary}>📅 Study Planner</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
