// ============================================================
// app/mock-tests/[slug]/TestEngineClient.js — Live CBT MCQ Test Engine
// ExamUdaan.in — Timer, Sections, 5-State Palette, Cutoffs & Scorecard
// Client component — all state local (no login required)
// ============================================================
'use client'
import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import Link from 'next/link'
import {
  trackMockTestStart,
  trackMockTestComplete,
  trackMockTestView,
  trackMockTestSectionStart,
  trackMockTestAnswerReview,
  trackSignInRecommendationShown,
  trackSignInRecommendationClick,
  trackNextActionClick,
} from '@/lib/analytics'
import { getSyllabusForMockTest, getPyqArchiveForSlug } from '@/lib/syllabusData'
import MpscFeedbackModal from '@/components/MpscFeedbackModal'
import { recordTestAttempt } from '@/lib/prepVault'
import styles from './testEngine.module.css'

function getSectionPracticeUrl(section) {
  const id = (section?.id || '').toLowerCase()
  const name = (section?.name || '').toLowerCase()
  if (id.includes('marathi') || name.includes('मराठी')) return '/pyq/marathi'
  if (id.includes('english') || name.includes('english') || name.includes('इंग्रजी')) return '/pyq/english'
  if (id.includes('math') || id.includes('reason') || name.includes('अंकगणित') || name.includes('बुद्धिमत्ता')) return '/pyq/reasoning'
  if (id.includes('science') || name.includes('विज्ञान')) return '/pyq/science'
  if (id.includes('geography') || name.includes('भूगोल')) return '/pyq/geography'
  if (id.includes('history') || name.includes('इतिहास')) return '/pyq/history'
  if (id.includes('polity') || name.includes('राज्यघटना') || name.includes('पंचायतराज')) return '/pyq/polity'
  if (id.includes('economy') || name.includes('अर्थव्यवस्था')) return '/pyq/economy'
  if (id.includes('law') || name.includes('कायदा') || name.includes('विधी')) return '/pyq/law'
  if (id.includes('gk') || id.includes('general') || name.includes('सामान्य ज्ञान') || name.includes('चालू घडामोडी')) return '/pyq/polity'
  return '/pyq'
}

function TestProgressFillBar({ percent }) {
  const fillRef = useRef(null)
  useEffect(() => {
    if (fillRef.current) fillRef.current.style.width = `${percent}%`
  }, [percent])
  return <div ref={fillRef} className={styles.progressFill} />
}

export default function TestEngineClient({ test }) {
  const [phase, setPhase] = useState('idle') // idle | running | submitted
  const [answers, setAnswers] = useState({}) // { [questionId]: 'A' | 'B' | 'C' | 'D' }
  const [marked, setMarked] = useState({}) // { [questionId]: true }
  const [visited, setVisited] = useState({ 1: true }) // { [questionId]: true }
  const [current, setCurrent] = useState(0) // question index 0..N-1
  const [timeLeft, setTimeLeft] = useState((test?.durationMinutes || 60) * 60)
  const [paletteFilter, setPaletteFilter] = useState('all') // 'all' | section.id
  const matchedSyllabus = useMemo(() => getSyllabusForMockTest(test), [test])
  const pyqArchiveUrl = useMemo(() => getPyqArchiveForSlug(test?.slug), [test?.slug])
  const [result, setResult] = useState(null) // evaluation result metrics
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false)

  // ── Personalized Roadmap & Lead Capture State ──
  const [candidateName, setCandidateName] = useState('')
  const [candidatePhone, setCandidatePhone] = useState('')
  const [targetExam, setTargetExam] = useState(test?.exam || 'MPSC State Services')
  const [isSavingLead, setIsSavingLead] = useState(false)
  const [hasSavedLead, setHasSavedLead] = useState(false)
  const [roadmapData, setRoadmapData] = useState(null)
  const [leadError, setLeadError] = useState('')

  // Automatically prompt feedback modal after completing test
  useEffect(() => {
    if (phase === 'submitted' && test) {
      const storageKey = `mpsc_feedback_shown_${test.slug || 'mpsc'}`
      const alreadyShown = typeof window !== 'undefined' ? sessionStorage.getItem(storageKey) : null
      if (!alreadyShown) {
        const timer = setTimeout(() => {
          setFeedbackModalOpen(true)
          try {
            sessionStorage.setItem(storageKey, 'true')
          } catch (e) {}
        }, 1600)
        return () => clearTimeout(timer)
      }
    }
  }, [phase, test])

  // Track Sign-in recommendation shown on result scorecard
  useEffect(() => {
    if (phase === 'submitted' && test?.title) {
      trackSignInRecommendationShown({
        source: 'mock_test_result',
        exam_name: test.title,
      })
    }
  }, [phase, test?.title])

  // Track mock test page view on mount
  useEffect(() => {
    if (test?.title) {
      trackMockTestView({ exam_name: test.title, test_id: test.slug })
    }
  }, [test?.title, test?.slug])

  // Mark current question as visited
  useEffect(() => {
    if (phase === 'running' && test?.questions?.[current]) {
      const qId = test.questions[current].id
      setVisited(prev => ({ ...prev, [qId]: true }))
    }
  }, [current, phase, test?.questions])

  // Timer countdown
  useEffect(() => {
    if (phase !== 'running') return
    if (timeLeft <= 0) {
      handleSubmit()
      return
    }
    const interval = setInterval(() => setTimeLeft(t => t - 1), 1000)
    return () => clearInterval(interval)
  }, [phase, timeLeft])

  // Format seconds → MM:SS or HH:MM:SS
  const formatTime = (sec) => {
    const h = Math.floor(sec / 3600)
    const m = Math.floor((sec % 3600) / 60).toString().padStart(2, '0')
    const s = (sec % 60).toString().padStart(2, '0')
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`
  }

  // Current active section
  const currentSection = useMemo(() => {
    if (!test?.sections || test.sections.length === 0) return null
    const qNum = current + 1
    return test.sections.find(s => qNum >= s.qStart && qNum <= s.qEnd) || test.sections[0]
  }, [test?.sections, current])

  // Filter palette questions based on selected section or all
  const displayedPaletteQuestions = useMemo(() => {
    if (paletteFilter === 'all' || !test?.sections) return test?.questions || []
    const sec = test.sections.find(s => s.id === paletteFilter)
    if (!sec) return test?.questions || []
    return test.questions.slice(sec.qStart - 1, sec.qEnd)
  }, [paletteFilter, test?.questions, test?.sections])

  // Select an answer
  const selectAnswer = (qId, option) => {
    if (phase !== 'running') return
    setAnswers(prev => ({ ...prev, [qId]: option }))
  }

  // Clear answer
  const clearAnswer = (qId) => {
    setAnswers(prev => {
      const copy = { ...prev }
      delete copy[qId]
      return copy
    })
  }

  // Toggle mark for review
  const toggleMark = (qId) => {
    setMarked(prev => ({ ...prev, [qId]: !prev[qId] }))
  }

  // Save & Next
  const handleSaveAndNext = () => {
    if (current < (test?.questions?.length || 0) - 1) {
      setCurrent(c => c + 1)
    }
  }

  // Mark for review & Next
  const handleMarkAndNext = (qId) => {
    toggleMark(qId)
    if (current < (test?.questions?.length || 0) - 1) {
      setCurrent(c => c + 1)
    }
  }

  // Submit test and evaluate full metrics
  const handleSubmit = useCallback(() => {
    if (phase === 'submitted' || !test) return

    let correct = 0, wrong = 0, skipped = 0
    test.questions.forEach(q => {
      const ans = answers[q.id]
      if (!ans) { skipped++ }
      else if (ans === q.correct) { correct++ }
      else { wrong++ }
    })

    const marksEarned = Math.max(0, (correct * test.marksPerQuestion) - (wrong * test.negativeMark))
    const maxMarks = test.totalQuestions * test.marksPerQuestion
    const percent = Math.round((marksEarned / maxMarks) * 100)
    const grade = percent >= 80 ? 'Distinction' : percent >= 60 ? 'First Class' : percent >= 40 ? 'Qualified' : 'Needs Practice'

    // Section-wise breakdown
    const sectionStats = (test.sections || []).map(sec => {
      const secQs = test.questions.slice(sec.qStart - 1, sec.qEnd)
      let sCorrect = 0, sWrong = 0, sSkipped = 0
      secQs.forEach(sq => {
        const a = answers[sq.id]
        if (!a) sSkipped++
        else if (a === sq.correct) sCorrect++
        else sWrong++
      })
      const sEarned = Math.max(0, (sCorrect * (sec.marksPerQuestion || test.marksPerQuestion)) - (sWrong * test.negativeMark))
      const sMax = secQs.length * (sec.marksPerQuestion || test.marksPerQuestion)
      const sAcc = (sCorrect + sWrong > 0) ? Math.round((sCorrect / (sCorrect + sWrong)) * 100) : 0
      return {
        name: sec.name,
        total: secQs.length,
        attempted: sCorrect + sWrong,
        correct: sCorrect,
        wrong: sWrong,
        skipped: sSkipped,
        earned: sEarned.toFixed(1),
        maxMarks: sMax,
        accuracy: sAcc
      }
    })

    // Simulated State Percentile (Normal distribution against 50,000 aspirants)
    const z = (percent - 42) / 16
    const normCDF = 1 / (1 + Math.exp(-0.07056 * z * z * z - 1.5976 * z))
    const percentile = Math.min(99.9, Math.max(1.0, normCDF * 100)).toFixed(1)
    const stateRank = Math.max(1, Math.round(50000 * (1 - normCDF)))

    setResult({
      correct,
      wrong,
      skipped,
      marksEarned: parseFloat(marksEarned.toFixed(2)),
      negativeDeducted: parseFloat((wrong * test.negativeMark).toFixed(2)),
      maxMarks,
      percent,
      grade,
      sectionStats,
      percentile,
      stateRank
    })
    setPhase('submitted')

    trackMockTestComplete({
      exam_name: test.title,
      test_id: test.slug,
      score: parseFloat(marksEarned.toFixed(2)),
      percentage: percent,
      rank: stateRank ? `#${stateRank}` : '',
    })

    // Local preparation vault recording (100% offline & private)
    try {
      const questionsWithUserAnswers = (test.questions || []).map(q => ({
        id: q.id,
        question: q.text || q.question,
        options: q.options || {},
        correct: q.correct,
        userAnswer: answers[q.id] || null,
        explanation: q.explanation,
        subject: q.subject || test.subject || 'General Studies',
        topic: q.topic || 'General'
      }))

      recordTestAttempt({
        testSlug: test.slug,
        testTitle: test.title,
        examCadre: test.exam || 'MPSC',
        score: parseFloat(marksEarned.toFixed(2)),
        maxMarks,
        percentage: percent,
        timeSpentSeconds: ((test.durationMinutes || 60) * 60) - timeLeft,
        questions: questionsWithUserAnswers
      })
    } catch (vaultErr) {
      console.warn('[prepVault] Error recording attempt in vault:', vaultErr)
    }

    // Auto-record attempt in database and pre-fetch personalized roadmap
    try {
      fetch('/api/mock-tests/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          test_slug: test.slug,
          test_title: test.title,
          score: parseFloat(marksEarned.toFixed(2)),
          max_marks: maxMarks,
          percentage: percent,
          accuracy: (correct + wrong > 0) ? Math.round((correct / (correct + wrong)) * 100) : 0,
          section_breakdown: sectionStats,
          target_exam: test.exam || 'MPSC State Services',
        }),
      })
        .then(res => res.json())
        .then(data => {
          if (data?.roadmap) {
            setRoadmapData(data.roadmap)
          }
        })
        .catch(err => console.warn('[mock-tests] Auto-submit background ping error:', err))
    } catch (e) {}
  }, [phase, answers, test])

  // Lead capture submission handler
  const handleSaveScorecard = async (e) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault()
    }
    const cleanPhone = String(candidatePhone || '').trim().replace(/[^\d]/g, '')
    if (cleanPhone.length < 10) {
      setLeadError('Please enter a valid 10-digit mobile / WhatsApp number')
      return
    }
    setLeadError('')
    setIsSavingLead(true)

    try {
      const res = await fetch('/api/mock-tests/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          test_slug: test.slug,
          test_title: test.title,
          candidate_name: candidateName,
          candidate_phone: cleanPhone,
          target_exam: targetExam,
          score: result?.marksEarned || 0,
          max_marks: result?.maxMarks || 100,
          percentage: result?.percent || 0,
          accuracy: (result?.correct + result?.wrong > 0)
            ? Math.round((result.correct / (result.correct + result.wrong)) * 100)
            : 0,
          section_breakdown: result?.sectionStats || [],
        }),
      })

      const data = await res.json()
      if (data?.roadmap) {
        setRoadmapData(data.roadmap)
      }
      setHasSavedLead(true)
    } catch (err) {
      console.error('Failed to save lead scorecard:', err)
      setHasSavedLead(true) // Still show roadmap even if network issue
    } finally {
      setIsSavingLead(false)
    }
  }

  const handleStartAtSection = (s, idx) => {
    trackMockTestStart({ exam_name: test?.title, test_id: test?.slug, section: s?.name })
    if (typeof trackMockTestSectionStart === 'function') {
      trackMockTestSectionStart({ exam_name: test?.title, section_name: s?.name, section_index: idx + 1 })
    }
    setPhase('running')
    const qIdx = Math.max(0, (s?.qStart || 1) - 1)
    setCurrent(qIdx)
    const targetQ = test?.questions?.[qIdx]
    if (targetQ) {
      setVisited(prev => ({ ...prev, [targetQ.id]: true }))
    }
    if (s?.id) {
      setPaletteFilter(s.id)
    }
  }

  const handleScrollToExam = () => {
    const target = document.getElementById('examination-sections-box') || document.getElementById('start-test-btn')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  if (!test) return null

  // ── IDLE Phase (Pre-test screen) ──────────────────────────
  if (phase === 'idle') {
    return (
      <main className={styles.page}>
        <div className="container">
          <nav className={`breadcrumb ${styles.breadcrumbNav}`}>
            <Link href="/">Home</Link><span>/</span>
            <Link href="/mock-tests">Mock Tests</Link><span>/</span>
            <span>{test.title}</span>
          </nav>

          <div className={styles.startCard}>
            <div className={styles.startTop}>
              <span className={styles.examBadge} data-exam={test.examType}>{test.examType}</span>
              <span className={styles.diffBadge} data-diff={test.difficulty}>{test.difficulty}</span>
              {test.isFullMock && (
                <span className={styles.blueprintBadge}>
                  💯 Official Blueprint (100 Qs)
                </span>
              )}
            </div>
            <h1 className={styles.startTitle}>{test.title}</h1>
            <p className={styles.startDesc}>{test.description}</p>

            <div className={styles.startMeta} aria-label="Exam Overview & Specifications">
              <div
                className={`${styles.metaItem} ${styles.metaItemInteractive}`}
                onClick={handleScrollToExam}
                role="button"
                tabIndex={0}
                title="Exam Duration — Click to view examination sections & start test"
              >
                <span className="material-symbols-outlined">timer</span>
                <div>
                  <strong>{test.durationMinutes} Minutes</strong>
                  <span>Exam Duration ↓</span>
                </div>
              </div>

              <div
                className={`${styles.metaItem} ${styles.metaItemInteractive}`}
                onClick={handleScrollToExam}
                role="button"
                tabIndex={0}
                title="Total MCQs — Click to view examination sections & questions"
              >
                <span className="material-symbols-outlined">quiz</span>
                <div>
                  <strong>{test.totalQuestions} Questions</strong>
                  <span>Total MCQs (View Qs ↓)</span>
                </div>
              </div>

              <div
                className={`${styles.metaItem} ${styles.metaItemInteractive}`}
                onClick={handleScrollToExam}
                role="button"
                tabIndex={0}
                title="Maximum Marks — Click to view section marks weightage"
              >
                <span className="material-symbols-outlined">grade</span>
                <div>
                  <strong>{test.marksPerQuestion * test.totalQuestions} Marks</strong>
                  <span>Maximum Marks ↓</span>
                </div>
              </div>

              <div
                className={`${styles.metaItem} ${styles.metaItemInteractive}`}
                onClick={handleScrollToExam}
                role="button"
                tabIndex={0}
                title="Negative Marking Rule — Click to view instructions"
              >
                <span className="material-symbols-outlined">remove_circle</span>
                <div>
                  <strong>{test.negativeMark > 0 ? `-${test.negativeMark} per wrong` : 'No Negative'}</strong>
                  <span>Negative Marking ↓</span>
                </div>
              </div>
            </div>

            {/* Sections Breakdown if full exam */}
            {test.sections && test.sections.length > 0 && (
              <div className={styles.sectionsBox} id="examination-sections-box">
                <h3 className={styles.sectionsTitle}>
                  📚 Examination Sections &amp; Marks Weightage:
                </h3>
                <div className={styles.sectionsGrid}>
                  {test.sections.map((s, idx) => {
                    const qCount = s.qEnd - s.qStart + 1
                    const practiceUrl = getSectionPracticeUrl(s)
                    return (
                      <div key={s.id || idx} className={styles.sectionCard}>
                        <div className={styles.sectionCardHeader}>
                          <span className={styles.sectionCardBadge}>Section {idx + 1}</span>
                          <span className={styles.sectionCardCount}>{qCount} Questions</span>
                        </div>
                        <h4 className={styles.sectionCardName}>{s.name}</h4>
                        <div className={styles.sectionCardMeta}>
                          <span>Questions: <strong>Q{s.qStart} – Q{s.qEnd}</strong></span>
                          <span>•</span>
                          <span>Marks: <strong>{qCount * (s.marksPerQuestion || test.marksPerQuestion || 1)}</strong></span>
                        </div>
                        <div className={styles.sectionCardActions}>
                          <button
                            type="button"
                            className={styles.sectionBtnStart}
                            onClick={() => handleStartAtSection(s, idx)}
                            title={`Start CBT test directly at Section ${idx + 1}: ${s.name}`}
                          >
                            <span>▶ Start Section {idx + 1}</span>
                          </button>
                          <Link
                            href={practiceUrl}
                            className={styles.sectionBtnPractice}
                            title={`Practice ${s.name} Solved PYQs in question bank`}
                          >
                            <span>📚 PYQ Bank ↗</span>
                          </Link>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <div className={styles.startInstructions}>
              <h3>📋 Real Exam Instructions (TCS / MPSC CBT Pattern)</h3>
              <ul>
                <li>The countdown timer starts as soon as you click <strong>Start Test</strong>. It cannot be paused.</li>
                <li><strong>Green</strong> indicates an Answered question. <strong>Red</strong> indicates a question you visited but skipped.</li>
                <li><strong>Purple</strong> indicates Marked for Review. If you answer and mark a question, it will be evaluated in the final score!</li>
                <li>You can freely navigate between questions and sections using the Question Palette on the right.</li>
                {test.negativeMark > 0 ? (
                  <li>⚠️ <strong>Negative Marking:</strong> Each incorrect answer deducts {test.negativeMark} marks from your score.</li>
                ) : (
                  <li>ℹ️ <strong>Marking:</strong> No negative marking for wrong answers. Attempt all questions!</li>
                )}
                <li>Instant scorecard displays your accuracy, category-wise cutoff comparison, and simulated state rank.</li>
              </ul>
            </div>

            <button
              id="start-test-btn"
              className={styles.startBtn}
              onClick={() => {
                trackMockTestStart({ exam_name: test?.title, test_id: test?.slug })
                setPhase('running')
                if (test?.questions?.[0]) {
                  setVisited({ [test.questions[0].id]: true })
                }
              }}
            >
              Start Official Mock Test →
            </button>
          </div>
        </div>
      </main>
    )
  }

  // ── SUBMITTED Phase (Comprehensive Scorecard) ──────────────
  if (phase === 'submitted' && result) {
    return (
      <main className={styles.page}>
        <div className="container">
          <div className={styles.resultCard}>
            {/* Score Overview */}
            <div className={styles.scoreHeader} data-grade={result.grade}>
              <div className={styles.scoreCircle}>
                <svg viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#ffffff22" strokeWidth="10" />
                  <circle
                    cx="60" cy="60" r="52"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="10"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    strokeDashoffset={`${2 * Math.PI * 52 * (1 - result.percent / 100)}`}
                    strokeLinecap="round"
                    transform="rotate(-90 60 60)"
                  />
                </svg>
                <div className={styles.scoreText}>
                  <span className={styles.scorePercent}>{result.percent}%</span>
                  <span className={styles.scoreGrade}>{result.grade}</span>
                </div>
              </div>
              <div className={styles.scoreSummary}>
                <h2>{test.title}</h2>
                <div className={styles.scoreStats}>
                  <div className={styles.scoreStat} data-type="correct">
                    <strong>{result.correct}</strong><span>Correct</span>
                  </div>
                  <div className={styles.scoreStat} data-type="wrong">
                    <strong>{result.wrong}</strong><span>Wrong</span>
                  </div>
                  <div className={styles.scoreStat} data-type="skipped">
                    <strong>{result.skipped}</strong><span>Skipped</span>
                  </div>
                  <div className={styles.scoreStat} data-type="marks">
                    <strong>{result.marksEarned}/{result.maxMarks}</strong><span>Net Score</span>
                  </div>
                </div>
              </div>
            </div>

            {/* State Rank & Percentile Banner */}
            <div className={styles.rankBanner}>
              <div className={styles.rankText}>
                <h4>🏆 Simulated Maharashtra State Rank & Percentile</h4>
                <p>Benchmarked across 50,000+ aspirants on official bell-curve scoring.</p>
              </div>
              <div className={styles.rankMetaGroup}>
                <span className={styles.rankBadge}>Top {result.percentile}%</span>
                <span className={styles.stateRankText}>State Rank #{result.stateRank}</span>
              </div>
            </div>

            {/* ── 1. Section-wise Performance Breakdown & Weak Topic Action ── */}
            {result.sectionStats && result.sectionStats.length > 0 && (
              <div className={styles.sectionBreakdownCard}>
                <div className={styles.sectionBreakdownHeader}>
                  <h3 className={styles.sectionBreakdownTitle}>
                    📊 Section-wise Score, Accuracy &amp; Practice Action
                  </h3>
                  <div className={styles.sectionBreakdownLegend}>
                    <span className={styles.secLegendStrong}>≥70% Strong</span>
                    <span className={styles.secLegendMid}>45-69% Needs Practice</span>
                    <span className={styles.secLegendLow}>&lt;45% Critical Weakness</span>
                  </div>
                </div>
                <table className={styles.sectionScoreTable}>
                  <thead>
                    <tr>
                      <th>Section</th>
                      <th>Total Qs</th>
                      <th>Attempted</th>
                      <th>Correct</th>
                      <th>Wrong</th>
                      <th>Marks</th>
                      <th>Accuracy</th>
                      <th>Practice Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.sectionStats.map((s, idx) => (
                      <tr key={idx}>
                        <td className={styles.secName}>{s.name}</td>
                        <td>{s.total}</td>
                        <td>{s.attempted}</td>
                        <td className={styles.secCorrect}>{s.correct}</td>
                        <td className={styles.secWrong}>{s.wrong}</td>
                        <td className={styles.secEarned}>{s.earned}/{s.maxMarks}</td>
                        <td>
                          <span className={`${styles.secAccuracyBadge} ${s.accuracy >= 70 ? styles.secAccuracyHigh : s.accuracy >= 45 ? styles.secAccuracyMid : styles.secAccuracyLow}`}>
                            {s.accuracy}%
                          </span>
                        </td>
                        <td>
                          <Link
                            href={getSectionPracticeUrl(s)}
                            className={styles.secPracticeBtn}
                            onClick={() => trackNextActionClick({
                              action_type: 'practice_section_pyq',
                              destination: getSectionPracticeUrl(s),
                              test_id: test.slug,
                              section: s.name,
                            })}
                          >
                            <span>🎯 सराव करा (Practice)</span>
                            <span className={`material-symbols-outlined ${styles.secPracticeArrow}`}>arrow_forward</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* ── 2. Where ExamUdaan Helps You Score Higher (Next Action Center) ── */}
            <div className={styles.nextStepsHub} id="next-steps-action-center">
              <div className={styles.nextStepsHeader}>
                <div className={styles.nextStepsBadge}>
                  <span className="material-symbols-outlined">psychology</span>
                  <span>ExamUdaan Score Booster Engine</span>
                </div>
                <h3 className={styles.nextStepsTitle}>
                  🎯 Where ExamUdaan Helps You Score Higher in {test.title}
                </h3>
                <p className={styles.nextStepsSubtitle}>
                  Based on your {result.percent}% score and diagnostic analysis, here are your fastest paths to boost your score:
                </p>
              </div>

              <div className={styles.nextStepsGrid}>
                {/* Action Card 1: Weak Subject PYQs */}
                <Link
                  href={getSectionPracticeUrl(result.sectionStats?.find(s => s.accuracy < 65) || result.sectionStats?.[0])}
                  className={styles.nextStepCard}
                  onClick={() => trackNextActionClick({
                    action_type: 'practice_weak_topic',
                    destination: getSectionPracticeUrl(result.sectionStats?.find(s => s.accuracy < 65) || result.sectionStats?.[0]),
                    test_id: test.slug,
                  })}
                >
                  <div className={styles.nextStepCardTop}>
                    <span className={`material-symbols-outlined ${styles.nextStepCardIcon}`}>bolt</span>
                    <div className={styles.nextStepCardContent}>
                      <h4 className={styles.nextStepCardTitle}>1. Practice Weak-Subject PYQs</h4>
                      <p className={styles.nextStepCardDesc}>
                        Solve 1,500+ curated Maharashtra exam MCQs with detailed explanations for your lowest-scoring topics.
                      </p>
                    </div>
                  </div>
                  <span className={styles.nextStepCardBtn}>
                    <span>कमकुवत घटकांचा सराव करा (Practice)</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </span>
                </Link>

                {/* Action Card 2: Official PYQ Directory */}
                <Link
                  href={pyqArchiveUrl}
                  className={styles.nextStepCard}
                  onClick={() => trackNextActionClick({
                    action_type: 'view_pyq_archive',
                    destination: pyqArchiveUrl,
                    test_id: test.slug,
                  })}
                >
                  <div className={styles.nextStepCardTop}>
                    <span className={`material-symbols-outlined ${styles.nextStepCardIcon}`}>description</span>
                    <div className={styles.nextStepCardContent}>
                      <h4 className={styles.nextStepCardTitle}>2. Official Previous Year Papers</h4>
                      <p className={styles.nextStepCardDesc}>
                        View, solve, and analyze actual official previous year question papers in our distraction-free study workspace.
                      </p>
                    </div>
                  </div>
                  <span className={styles.nextStepCardBtn}>
                    <span>मूळ प्रश्नपत्रिका पहा (View Papers)</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </span>
                </Link>

                {/* Action Card 3: Syllabus Tracker */}
                <Link
                  href={matchedSyllabus?.path || '/syllabus'}
                  className={styles.nextStepCard}
                  onClick={() => trackNextActionClick({
                    action_type: 'view_syllabus_tracker',
                    destination: matchedSyllabus?.path || '/syllabus',
                    test_id: test.slug,
                  })}
                >
                  <div className={styles.nextStepCardTop}>
                    <span className={`material-symbols-outlined ${styles.nextStepCardIcon}`}>menu_book</span>
                    <div className={styles.nextStepCardContent}>
                      <h4 className={styles.nextStepCardTitle}>3. Step-by-Step Syllabus Tracker</h4>
                      <p className={styles.nextStepCardDesc}>
                        Check topic weightage, book recommendations, and track your syllabus completion percentage.
                      </p>
                    </div>
                  </div>
                  <span className={styles.nextStepCardBtn}>
                    <span>अभ्यासक्रम ट्रॅकर उघडा (Syllabus)</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </span>
                </Link>

                {/* Action Card 4: Cutoff Strategy */}
                <Link
                  href="/cutoffs"
                  className={styles.nextStepCard}
                  onClick={() => trackNextActionClick({
                    action_type: 'view_cutoff_strategy',
                    destination: '/cutoffs',
                    test_id: test.slug,
                  })}
                >
                  <div className={styles.nextStepCardTop}>
                    <span className={`material-symbols-outlined ${styles.nextStepCardIcon}`}>analytics</span>
                    <div className={styles.nextStepCardContent}>
                      <h4 className={styles.nextStepCardTitle}>4. Category Cutoff Benchmarks</h4>
                      <p className={styles.nextStepCardDesc}>
                        Compare your net score ({result.marksEarned}) against official category cutoffs to plan your target marks.
                      </p>
                    </div>
                  </div>
                  <span className={styles.nextStepCardBtn}>
                    <span>कटऑफ विश्लेषण पहा (Cutoffs)</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </span>
                </Link>
              </div>
            </div>

            {/* ── 3. Sign-In Value Recommendation Box ── */}
            <div className={styles.signInRecCard} id="signin-recommendation-card">
              <div className={styles.signInRecHeader}>
                <div className={styles.signInRecBadge}>
                  <span className="material-symbols-outlined">lock_open</span>
                  <span>100% Free Aspirant Account</span>
                </div>
                <h3 className={styles.signInRecTitle}>
                  💾 Don't Lose Your Mock Test Performance &amp; Mistake Notebook
                </h3>
                <p className={styles.signInRecDesc}>
                  Create your free ExamUdaan account in 5 seconds to automatically save this test attempt, track rank improvements, and bookmark wrong answers:
                </p>
              </div>

              <div className={styles.signInRecBenefits}>
                <div className={styles.signInRecBenefitItem}>
                  <span className={`material-symbols-outlined ${styles.signInRecBenefitIcon}`}>trending_up</span>
                  <div className={styles.signInRecBenefitText}>
                    <strong>Score Improvement Graph</strong>
                    Track your growth across all mock tests with visual section accuracy charts.
                  </div>
                </div>

                <div className={styles.signInRecBenefitItem}>
                  <span className={`material-symbols-outlined ${styles.signInRecBenefitIcon}`}>bookmark</span>
                  <div className={styles.signInRecBenefitText}>
                    <strong>Personal Mistake Notebook</strong>
                    All questions you answered wrong are automatically saved for quick revision before exam day.
                  </div>
                </div>

                <div className={styles.signInRecBenefitItem}>
                  <span className={`material-symbols-outlined ${styles.signInRecBenefitIcon}`}>leaderboard</span>
                  <div className={styles.signInRecBenefitText}>
                    <strong>Maharashtra State Leaderboard</strong>
                    Simulate your real rank among 50,000+ Maharashtra government exam aspirants.
                  </div>
                </div>

                <div className={styles.signInRecBenefitItem}>
                  <span className={`material-symbols-outlined ${styles.signInRecBenefitIcon}`}>notifications_active</span>
                  <div className={styles.signInRecBenefitText}>
                    <strong>Hall Ticket &amp; Exam Alerts</strong>
                    Receive instant WhatsApp and email notifications for your target exams.
                  </div>
                </div>
              </div>

              <div className={styles.signInRecActions}>
                <a
                  href="/api/auth/google"
                  className={styles.btnGoogleSignIn}
                  onClick={() => trackSignInRecommendationClick({
                    source: 'mock_test_result',
                    exam_name: test.title,
                    destination: '/api/auth/google',
                  })}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  <span>Continue with Google (One-Click)</span>
                </a>

                <Link
                  href={`/login?redirect=${encodeURIComponent(`/mock-tests/${test.slug}`)}`}
                  className={styles.btnEmailSignIn}
                  onClick={() => trackSignInRecommendationClick({
                    source: 'mock_test_result',
                    exam_name: test.title,
                    destination: '/login',
                  })}
                >
                  <span className="material-symbols-outlined">mail</span>
                  <span>Sign In with Email / Password</span>
                </Link>
              </div>
            </div>

            {/* ── 4. Category Cutoff Gauge ── */}
            {test.cutoffs && (
              <div className={styles.cutoffCard}>
                <h3 className={styles.cutoffCardTitle}>
                  <span className={`material-symbols-outlined ${styles.cutoffVerifiedIcon}`}>verified</span>
                  Official Category Cutoff Analysis (Your Score: {result.marksEarned})
                </h3>
                <div className={styles.cutoffGrid}>
                  {Object.entries(test.cutoffs).map(([cat, cutoff]) => {
                    const isPass = result.marksEarned >= cutoff
                    const diff = Math.abs(result.marksEarned - cutoff).toFixed(1)
                    return (
                      <div key={cat} className={styles.cutoffPill}>
                        <span className={styles.cutoffPillTitle}>{cat.toUpperCase()} Cutoff</span>
                        <span className={styles.cutoffScore}>{cutoff}</span>
                        {isPass ? (
                          <span className={styles.cutoffStatusPass}>
                            <span className={`material-symbols-outlined ${styles.cutoffStatusIcon}`}>check_circle</span>
                            Cleared (+{diff})
                          </span>
                        ) : (
                          <span className={styles.cutoffStatusFail}>
                            <span className={`material-symbols-outlined ${styles.cutoffStatusIcon}`}>cancel</span>
                            Missed by {diff}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── 5. Optional Scorecard PDF & WhatsApp Alerts Form ── */}
            <div className={styles.roadmapLeadCard}>
              <div className={styles.roadmapLeadHeader}>
                <div className={styles.roadmapLeadBadge}>
                  <span className="material-symbols-outlined">chat</span>
                  <span>WhatsApp Alert Service (Optional)</span>
                </div>
                <h3 className={styles.roadmapLeadTitle}>
                  {hasSavedLead
                    ? '✅ Scorecard & Rank Verified on WhatsApp'
                    : '📲 Send Your PDF Scorecard & Rank to WhatsApp'}
                </h3>
                <p className={styles.roadmapLeadDesc}>
                  {hasSavedLead
                    ? 'Your scorecard has been registered! You will receive relevant recruitment notices and rank updates on your phone.'
                    : 'Want a downloadable PDF copy of your performance summary and instant notification when official exam dates are announced? Enter your WhatsApp number below:'}
                </p>
              </div>

              {!hasSavedLead ? (
                <div className={styles.leadFormContainer}>
                  <form onSubmit={handleSaveScorecard}>
                    <div className={styles.leadFormInputs}>
                      <input
                        type="text"
                        placeholder="Your Full Name"
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        className={styles.leadInput}
                        required
                      />
                      <input
                        type="tel"
                        placeholder="WhatsApp Number (10 Digits)"
                        value={candidatePhone}
                        onChange={(e) => setCandidatePhone(e.target.value)}
                        className={styles.leadInput}
                        maxLength={15}
                        required
                      />
                      <select
                        value={targetExam}
                        onChange={(e) => setTargetExam(e.target.value)}
                        className={styles.leadSelect}
                        aria-label="Target Exam"
                      >
                        <option value="MPSC State Services">MPSC State Services (Rajyaseva)</option>
                        <option value="MPSC Combined Group B & C">MPSC Combined (Group B &amp; C)</option>
                        <option value="Maharashtra Police Bharti">Maharashtra Police Bharti</option>
                        <option value="Maharashtra Talathi Bharti">Maharashtra Talathi Bharti</option>
                        <option value="Banking (IBPS PO / Clerk / SBI)">Banking (IBPS / SBI / RBI)</option>
                        <option value="SSC CGL / CHSL">SSC (CGL / CHSL / MTS)</option>
                        <option value="UPSC Civil Services">UPSC Civil Services (IAS / IPS)</option>
                        <option value="Railway (RRB NTPC / Group D)">Railway Recruitment (RRB)</option>
                      </select>
                      <button
                        type="submit"
                        disabled={isSavingLead}
                        className={styles.leadSubmitBtn}
                      >
                        <span className="material-symbols-outlined">send</span>
                        <span>{isSavingLead ? 'Sending...' : 'Get on WhatsApp 📲'}</span>
                      </button>
                    </div>
                    {leadError && (
                      <div className={styles.leadErrorText}>
                        <span className="material-symbols-outlined">error</span>
                        <span>{leadError}</span>
                      </div>
                    )}
                    <div className={styles.leadPrivacyNotice}>
                      <span className="material-symbols-outlined">verified_user</span>
                      <span>100% Free &amp; Spam-Free. We only send syllabus breakdowns and matching recruitment notifications.</span>
                    </div>
                  </form>
                </div>
              ) : (
                <div className={styles.whatsappShareBar}>
                  <div className={styles.saveConfirmedNote}>
                    <span className="material-symbols-outlined">check_circle</span>
                    <span>Scorecard &amp; Rank Registered Successfully!</span>
                  </div>
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                      `🚨 I scored ${result.percent}% on ExamUdaan's official mock test for ${test.title}! State Rank: #${result.stateRank}. Can you beat my score? Check your rank here: https://examudaan.in/mock-tests/${test.slug}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.whatsappShareBtn}
                  >
                    <span className="material-symbols-outlined">share</span>
                    <span>Share Scorecard on WhatsApp</span>
                  </a>
                </div>
              )}
            </div>

            {/* Syllabus Topic Revision & Learning Loop Card */}
            {matchedSyllabus && (
              <div className={styles.syllabusSuggestion}>
                <span className="material-symbols-outlined">menu_book</span>
                <div>
                  <strong>अभ्यासक्रम तपासा व कच्चे मुद्दे सुधारा (Revise Full Syllabus)</strong>
                  <p>
                    {matchedSyllabus.name} च्या अधिकृत परीक्षा योजना, घटकनिहाय गुण आणि संदर्भ पुस्तके पाहून तयारी पूर्ण करा.
                  </p>
                </div>
                <Link
                  href={matchedSyllabus.path}
                  className="btn-outline"
                >
                  अभ्यासक्रम ट्रॅकर उघडा →
                </Link>
              </div>
            )}

            {/* YouTube Suggestion */}
            {test.youtubeQuery && (
              <div className={styles.ytSuggestion}>
                <span className="material-symbols-outlined">smart_display</span>
                <div>
                  <strong>Watch Free Lectures for this Topic</strong>
                  <p>Strengthen your weak areas with curated YouTube videos on ExamUdaan Hub.</p>
                </div>
                <Link
                  href={`/youtube?q=${encodeURIComponent(test.youtubeQuery)}`}
                  className="btn-outline"
                >
                  Watch on YouTube Hub →
                </Link>
              </div>
            )}

            {/* Per-question Review */}
            <div className={styles.reviewSection}>
              <h3 className={styles.reviewTitle}>📝 Detailed Solutions & Official PYQ Citations</h3>
              {test.questions.map((qItem, i) => {
                const userAns = answers[qItem.id]
                const isCorrect = userAns === qItem.correct
                const isSkipped = !userAns
                return (
                  <div
                    key={qItem.id}
                    onClick={() => trackMockTestAnswerReview({ exam_name: test.title, question_id: qItem.id })}
                    className={`${styles.reviewItem} ${isCorrect ? styles.reviewCorrect : isSkipped ? styles.reviewSkipped : styles.reviewWrong}`}
                  >
                    <div className={styles.reviewHeader}>
                      <span className={styles.reviewNum}>Q{i + 1}</span>
                      <span className={styles.reviewStatus}>
                        {isSkipped ? '⏭ Skipped' : isCorrect ? '✅ Correct' : '❌ Wrong'}
                      </span>
                    </div>
                    <p className={styles.reviewQuestion}>{qItem.text}</p>
                    <div className={styles.reviewOptions}>
                      {Object.entries(qItem.options).map(([key, val]) => (
                        <div
                          key={key}
                          className={`${styles.reviewOption}
                            ${key === qItem.correct ? styles.reviewOptionCorrect : ''}
                            ${userAns === key && key !== qItem.correct ? styles.reviewOptionWrong : ''}
                          `}
                        >
                          <span className={styles.optKey}>{key}</span>
                          <span>{val}</span>
                          {key === qItem.correct && <span className={styles.correctLabel}>✓ Correct</span>}
                          {userAns === key && key !== qItem.correct && <span className={styles.wrongLabel}>✗ Your Answer</span>}
                        </div>
                      ))}
                    </div>
                    <div className={styles.reviewExplanation}>
                      <span className="material-symbols-outlined">lightbulb</span>
                      <div>
                        <p>{qItem.explanation}</p>
                        <span className={styles.pyqBadge}>📚 Verified 20-Year Exam Pattern</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Bottom CTA */}
            <div className={styles.resultFooter}>
              <button
                className="btn-outline"
                onClick={() => {
                  setPhase('idle')
                  setAnswers({})
                  setMarked({})
                  setVisited({ 1: true })
                  setCurrent(0)
                  setTimeLeft((test?.durationMinutes || 60) * 60)
                  setResult(null)
                }}
              >
                Retry Test
              </button>
              {matchedSyllabus && (
                <Link href={matchedSyllabus.path} className="btn-outline">
                  📖 {matchedSyllabus.name} अभ्यासक्रम →
                </Link>
              )}
              <button
                type="button"
                className={styles.feedbackTriggerBtn}
                onClick={() => setFeedbackModalOpen(true)}
              >
                📝 Feedback & Report (अभिप्राय / त्रुटी)
              </button>
              <Link href="/mpsc/my-preparation" className={`btn-primary ${styles.btnPreparation}`}>
                📓 View in Mistake Notebook (चूक वही) →
              </Link>
              <Link href="/mock-tests" className="btn-outline">Browse All Mock Tests →</Link>
            </div>
          </div>
          <MpscFeedbackModal
            isOpen={feedbackModalOpen}
            onClose={() => setFeedbackModalOpen(false)}
            examContext={{
              title: test.title,
              type: 'mock_test',
              slug: test.slug,
              score: result ? `${result.marksEarned}/${result.maxMarks} (${result.percent}%)` : null,
              rank: result?.stateRank ? `#${result.stateRank}` : null,
            }}
            defaultCategory="general_feedback"
          />
        </div>
      </main>
    )
  }

  // ── RUNNING Phase (CBT Interface) ──────────────────────────
  const q = test.questions[current] || test.questions[0]
  const answered = Object.keys(answers).length
  const timerWarning = timeLeft < 300 // < 5 min

  // Count 5-state statistics
  const answeredCount = Object.keys(answers).filter(id => !marked[id]).length
  const ansMarkedCount = Object.keys(answers).filter(id => marked[id]).length
  const markedOnlyCount = Object.keys(marked).filter(id => !answers[id]).length
  const notAnsweredCount = Object.keys(visited).filter(id => !answers[id] && !marked[id]).length
  const notVisitedCount = Math.max(0, test.totalQuestions - Object.keys(visited).length)

  return (
    <main className={styles.page} data-phase="running">
      {/* ── Fixed Top Bar ── */}
      <div className={styles.topBar}>
        <div className={styles.topTitle}>{test.title}</div>
        <div className={`${styles.timer} ${timerWarning ? styles.timerWarning : ''}`}>
          <span className="material-symbols-outlined">timer</span>
          {formatTime(timeLeft)}
        </div>
        <button
          className={styles.submitTopBtn}
          onClick={() => {
            if (confirm(`Submit Test?\nAnswered: ${answered}\nUnanswered: ${test.totalQuestions - answered}\nThis action cannot be undone.`)) {
              handleSubmit()
            }
          }}
        >
          Submit Test
        </button>
      </div>

      {/* ── Section Switcher Bar (TCS iON Pattern) ── */}
      {test.sections && test.sections.length > 1 && (
        <div className={styles.sectionTabs}>
          {test.sections.map((sec, idx) => {
            const isActive = currentSection && currentSection.id === sec.id
            const secAnsCount = test.questions
              .slice(sec.qStart - 1, sec.qEnd)
              .filter(sq => answers[sq.id]).length
            return (
              <button
                key={sec.id || idx}
                className={`${styles.sectionTab} ${isActive ? styles.sectionTabActive : ''}`}
                onClick={() => {
                  trackMockTestSectionStart({ exam_name: test?.title, section_name: sec.name })
                  setCurrent(sec.qStart - 1)
                  setPaletteFilter(sec.id)
                }}
              >
                <span>Section {idx + 1}: {sec.name}</span>
                <span className={styles.sectionTabCount}>
                  {secAnsCount}/{sec.qEnd - sec.qStart + 1}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* ── Main Layout ── */}
      <div className={styles.testLayout}>
        {/* ── Left: Question Card & CBT Actions ── */}
        <div className={styles.questionArea}>
          <div className={styles.questionCard}>
            <div className={styles.questionHeader}>
              <div>
                <span className={styles.questionNum}>
                  Question {current + 1} of {test.totalQuestions}
                </span>
                {currentSection && (
                  <span className={styles.sectionHeaderMeta}>
                    • {currentSection.name}
                  </span>
                )}
              </div>
              <span className={styles.marksPill}>
                +{test.marksPerQuestion} / -{test.negativeMark}
              </span>
            </div>

            <p className={styles.questionText}>{q?.text}</p>

            <div className={styles.options}>
              {q?.options && Object.entries(q.options).map(([key, val]) => (
                <button
                  key={key}
                  className={`${styles.option} ${answers[q.id] === key ? styles.optionSelected : ''}`}
                  onClick={() => selectAnswer(q.id, key)}
                >
                  <span className={styles.optionKey}>{key}</span>
                  <span className={styles.optionVal}>{val}</span>
                </button>
              ))}
            </div>

            {/* CBT Action Bar */}
            <div className={styles.cbtActions}>
              <button
                className={styles.btnSaveNext}
                onClick={handleSaveAndNext}
              >
                Save & Next →
              </button>
              <button
                className={styles.btnMarkNext}
                onClick={() => q && handleMarkAndNext(q.id)}
              >
                {q && marked[q.id] ? '🔖 Unmark & Next' : '📌 Mark for Review & Next'}
              </button>
              {q && answers[q.id] && (
                <button
                  className={styles.btnClear}
                  onClick={() => clearAnswer(q.id)}
                >
                  Clear Response
                </button>
              )}
              <div className={styles.cbtNavGroup}>
                <button
                  className={`btn-outline ${styles.cbtNavBtn}`}
                  disabled={current === 0}
                  onClick={() => setCurrent(c => c - 1)}
                >
                  ← Prev
                </button>
                <button
                  className={`btn-outline ${styles.cbtNavBtn}`}
                  disabled={current === test.questions.length - 1}
                  onClick={() => setCurrent(c => c + 1)}
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: 5-State Question Palette ── */}
        <div className={styles.sidebar}>
          <div className={styles.sidebarCard}>
            <div className={styles.sidebarHeaderFlex}>
              <h3 className={`${styles.sidebarTitle} ${styles.sidebarHeaderTitle}`}>Question Palette</h3>
              {test.sections && (
                <select
                  value={paletteFilter}
                  onChange={(e) => setPaletteFilter(e.target.value)}
                  className={styles.sectionFilterSelect}
                >
                  <option value="all">All ({test.totalQuestions})</option>
                  {test.sections.map((s, i) => (
                    <option key={s.id || i} value={s.id}>Sec {i + 1} ({s.qEnd - s.qStart + 1})</option>
                  ))}
                </select>
              )}
            </div>

            {/* TCS 5-State Legend */}
            <div className={styles.legend}>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} data-s="answered" /> Answered ({answeredCount})
              </span>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} data-s="ansMarked" /> Answered & Marked ({ansMarkedCount})
              </span>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} data-s="marked" /> Marked for Review ({markedOnlyCount})
              </span>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} data-s="notAnswered" /> Not Answered ({notAnsweredCount})
              </span>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} data-s="notVisited" /> Not Visited ({notVisitedCount})
              </span>
            </div>

            {/* Palette Grid */}
            <div className={styles.questionGrid}>
              {displayedPaletteQuestions.map((qItem) => {
                const idx = test.questions.findIndex(x => x.id === qItem.id)
                const isCur = current === idx
                const isAns = !!answers[qItem.id]
                const isMrk = !!marked[qItem.id]
                const isVis = !!visited[qItem.id]

                let stateClass = styles.gridBtnNotVisited
                if (isAns && isMrk) stateClass = styles.gridBtnAnsweredMarked
                else if (isAns) stateClass = styles.gridBtnAnswered
                else if (isMrk) stateClass = styles.gridBtnMarked
                else if (isVis) stateClass = styles.gridBtnNotAnswered

                return (
                  <button
                    key={qItem.id}
                    className={`${styles.gridBtn} ${stateClass} ${isCur ? styles.gridBtnCurrent : ''}`}
                    onClick={() => setCurrent(idx)}
                    title={`Question ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>

            <div className={styles.progressBar}>
              <TestProgressFillBar percent={(answered / test.totalQuestions) * 100} />
            </div>
            <p className={styles.progressText}>{answered} of {test.totalQuestions} questions answered</p>

            <button
              className={`${styles.submitSideBtn} btn-primary`}
              onClick={() => {
                if (confirm(`Submit Test?\nAnswered: ${answered}\nUnanswered: ${test.totalQuestions - answered}\nThis cannot be undone.`)) {
                  handleSubmit()
                }
              }}
            >
              Submit & View Scorecard
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
