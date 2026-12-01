'use client'

// ============================================================
// app/bombay-high-court-question-papers/BhcPyqClient.js
// Bombay High Court Junior Clerk, Peon & Hamal Screening Papers Hub
// 100% Sourced from bombayhighcourt.gov.in | Zero Inline Styles
// Features: Official Study Workspace with In-Browser PDF Reader,
// Paired Exam Cards, Interactive PYQ Solver & Numbered Pagination
// ============================================================

import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import OfficialPdfViewer from '@/components/OfficialPdfViewer'
import PaperQuestionSolver from '@/components/PaperQuestionSolver'
import styles from './bhcPyq.module.css'

export default function BhcPyqClient({
  catalog = [],
  initialDocId = null,
  curatedQuestions = [],
  stats = {}
}) {
  // ── All states declared upfront (TDZ verification) ──
  const [selectedPost, setSelectedPost] = useState('all') // 'all' | 'junior-clerk' | 'peon-hamal'
  const [selectedYear, setSelectedYear] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Active study workspace selection state
  const [activeExamId, setActiveExamId] = useState(initialDocId || catalog[0]?.id || null)
  const [activeDocType, setActiveDocType] = useState('qp') // 'qp' | 'ak' | 'solve'
  const [activeQuestions, setActiveQuestions] = useState(curatedQuestions)
  const [solverLoading, setSolverLoading] = useState(false)

  const workspaceRef = useRef(null)
  const listTopRef = useRef(null)
  const ITEMS_PER_PAGE = 6

  // Distinct available years
  const availableYears = useMemo(() => {
    const yrs = Array.from(new Set(catalog.map(c => c.year).filter(Boolean)))
    return yrs.sort((a, b) => b - a)
  }, [catalog])

  // Active exam set
  const activeExamSet = useMemo(() => {
    return catalog.find(c => c.id === activeExamId) || catalog[0] || null
  }, [catalog, activeExamId])

  // Filtered catalog
  const filteredCatalog = useMemo(() => {
    return catalog.filter(item => {
      // 1. Post filter
      if (selectedPost !== 'all' && item.postSlug !== selectedPost) {
        return false
      }
      // 2. Year filter
      if (selectedYear !== 'all' && String(item.year) !== String(selectedYear)) {
        return false
      }
      // 3. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const matchTitle = (item.title || '').toLowerCase().includes(q)
        const matchTitleMr = (item.titleMr || '').toLowerCase().includes(q)
        const matchPost = (item.post || '').toLowerCase().includes(q)
        const matchPattern = (item.pattern || '').toLowerCase().includes(q)
        const matchYear = String(item.year).includes(q)
        if (!matchTitle && !matchTitleMr && !matchPost && !matchPattern && !matchYear) {
          return false
        }
      }
      return true
    })
  }, [catalog, selectedPost, selectedYear, searchQuery])

  // Pagination calculation
  const totalItems = filteredCatalog.length
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE))
  const validPage = Math.min(currentPage, totalPages)
  const startIndex = (validPage - 1) * ITEMS_PER_PAGE
  const pagedSets = useMemo(() => {
    return filteredCatalog.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredCatalog, startIndex, ITEMS_PER_PAGE])

  // Handlers
  const handleFilterChange = useCallback((setter, val) => {
    setter(val)
    setCurrentPage(1)
  }, [])

  const handleOpenInWorkspace = useCallback((item, docType = 'qp') => {
    setActiveExamId(item.id)
    setActiveDocType(docType)
    if (docType === 'solve') {
      setSolverLoading(true)
      setActiveQuestions(curatedQuestions)
      setSolverLoading(false)
    }
    if (workspaceRef.current) {
      workspaceRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [curatedQuestions])

  // Scroll to workspace on initial load if requested via URL
  useEffect(() => {
    if (initialDocId) {
      setActiveExamId(initialDocId)
      if (workspaceRef.current) {
        workspaceRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }, [initialDocId])

  // Active viewer papers list
  const activeViewerPapers = useMemo(() => {
    if (!activeExamSet) return []
    const list = []
    if (activeExamSet.questionPaper?.downloadUrl) {
      list.push({
        id: 1,
        title: `${activeExamSet.title} (Question Paper)`,
        titleMr: `${activeExamSet.titleMr} (अधिकृत प्रश्नपत्रिका)`,
        year: String(activeExamSet.year),
        url: activeExamSet.questionPaper.downloadUrl,
        type: 'Question Paper',
        date: `${activeExamSet.year} Official`
      })
    }
    if (activeExamSet.answerKey?.downloadUrl) {
      list.push({
        id: 2,
        title: `${activeExamSet.title} (Final Answer Key)`,
        titleMr: `${activeExamSet.titleMr} (अंतिम उत्तरतालिका)`,
        year: String(activeExamSet.year),
        url: activeExamSet.answerKey.downloadUrl,
        type: 'Answer Key',
        date: `${activeExamSet.year} Verified Key`
      })
    }
    return list
  }, [activeExamSet])

  // Pagination button array generator (Locked Standard)
  const paginationRange = useMemo(() => {
    const delta = 2
    const range = []
    const rangeWithDots = []
    let l

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= validPage - delta && i <= validPage + delta)) {
        range.push(i)
      }
    }

    range.forEach(i => {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1)
        } else if (i - l !== 1) {
          rangeWithDots.push('...')
        }
      }
      rangeWithDots.push(i)
      l = i
    })

    return rangeWithDots
  }, [totalPages, validPage])

  return (
    <>
      {/* ── Official Study Workspace ── */}
      <section ref={workspaceRef} className={styles.workspaceSection} aria-label="Official Study Workspace">
        <div className={styles.workspaceHeader}>
          <div className={styles.workspaceMeta}>
            <span className={styles.workspaceTag}>⚡ Live Official Study Workspace</span>
            <h2 className={styles.workspaceTitle}>
              {activeExamSet?.title || 'Bombay High Court Screening Paper & Answer Key'}
            </h2>
            <div className={styles.workspaceSubtitle}>
              {activeExamSet?.titleMr} • {activeExamSet?.year} ({activeExamSet?.post})
            </div>
          </div>

          <div className={styles.workspaceActions}>
            <div className={styles.workspaceToggleRow}>
              <button
                type="button"
                className={`${styles.toggleBtn} ${activeDocType === 'qp' ? styles.toggleBtnActive : ''}`}
                onClick={() => setActiveDocType('qp')}
              >
                📄 प्रश्नपत्रिका (Question Paper)
              </button>
              <button
                type="button"
                className={`${styles.toggleBtn} ${activeDocType === 'ak' ? styles.toggleBtnActive : ''}`}
                onClick={() => setActiveDocType('ak')}
              >
                🔑 अंतिम उत्तरतालिका (Final Key)
              </button>
              <button
                type="button"
                className={`${styles.toggleBtn} ${styles.toggleBtnHighlight} ${activeDocType === 'solve' ? styles.toggleBtnActive : ''}`}
                onClick={() => setActiveDocType('solve')}
              >
                📝 सोडवा (Solve PYQs) ({curatedQuestions.length})
              </button>
            </div>

            <Link
              href={`/feedback?topic=bhc_paper_request&ref=${encodeURIComponent(activeExamSet?.id || '')}`}
              className={styles.reportPaperBtn}
              title="Request additional Bombay High Court screening shifts or report an issue"
            >
              💬 Request Paper / Report
            </Link>
          </div>
        </div>

        {/* Workspace Display */}
        {activeDocType === 'solve' ? (
          <div className={styles.solverWorkspaceWrapper}>
            {solverLoading ? (
              <div className={styles.solverLoading}>
                <span>⏳</span> लोड होत आहे... Loading {curatedQuestions.length} Questions for {activeExamSet?.title}...
              </div>
            ) : activeQuestions.length > 0 ? (
              <PaperQuestionSolver
                questions={activeQuestions}
                paperSlug={activeExamSet?.id || 'bhc-screening'}
                paperTitle={activeExamSet?.title || 'Bombay High Court Screening Test'}
                pdfUrl={activeExamSet?.questionPaper?.downloadUrl || null}
              />
            ) : (
              <div className={styles.solverLoading}>
                प्रश्न लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा किंवा PDF पहा.
              </div>
            )}
          </div>
        ) : (
          <OfficialPdfViewer
            papers={activeViewerPapers}
            conductingBody="High Court of Judicature at Bombay (मुंबई उच्च न्यायालय)"
            officialWebsite="https://bombayhighcourt.gov.in/bhc/"
            examName={activeExamSet?.title || 'Bombay High Court Centralized Recruitment'}
            initialSelectedId={activeDocType === 'ak' ? 2 : 1}
            onSelectDoc={(docId) => {
              if (docId === 2) {
                setActiveDocType('ak')
              } else {
                setActiveDocType('qp')
              }
            }}
            showSelectorChips={false}
            showDirectorySection={false}
          />
        )}
      </section>

      {/* ── High-CTR Instant Practice Strip ── */}
      <div className={styles.practiceStrip}>
        <div className={styles.practiceStripLeft}>
          <span>⚡</span>
          <strong className={styles.practiceTitle}>
            उच्च न्यायालय चाळणी परीक्षेचा ऑनलाइन सराव करा (Online Mock Drill):
          </strong>
        </div>
        <Link href="/mock-tests/bombay-high-court-clerk-peon" className={styles.practiceStripBtn}>
          Start 90-Mark BHC CBT Mock →
        </Link>
      </div>

      {/* ── Filter & Search Bar ── */}
      <div className={styles.filterBar} ref={listTopRef}>
        <div className={styles.filterRowTop}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search Bombay High Court Clerk, Peon, Hamal papers, years..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              aria-label="Search question papers"
            />
            {searchQuery && (
              <button
                type="button"
                className={styles.clearFiltersBtn}
                onClick={() => {
                  setSearchQuery('')
                  setCurrentPage(1)
                }}
              >
                Clear
              </button>
            )}
          </div>

          <div className={styles.yearSelectWrap}>
            <span className={styles.filterLabel}>Jump to Year:</span>
            <select
              aria-label="Filter by Exam Year"
              className={styles.yearSelect}
              value={selectedYear}
              onChange={(e) => handleFilterChange(setSelectedYear, e.target.value)}
            >
              <option value="all">All Years (2018–2024)</option>
              {availableYears.map(yr => (
                <option key={yr} value={yr}>
                  {yr} ({catalog.filter(c => c.year === yr).length} papers)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.filterControlsRow}>
          <div className={styles.stageButtonGroup}>
            <span className={styles.filterLabel}>Filter by Post:</span>
            <button
              type="button"
              className={`${styles.stageBtn} ${selectedPost === 'all' ? styles.stageBtnActive : ''}`}
              onClick={() => handleFilterChange(setSelectedPost, 'all')}
            >
              All Posts ({catalog.length})
            </button>
            <button
              type="button"
              className={`${styles.stageBtn} ${selectedPost === 'junior-clerk' ? styles.stageBtnActive : ''}`}
              onClick={() => handleFilterChange(setSelectedPost, 'junior-clerk')}
            >
              Junior Clerk (90 Marks) ({catalog.filter(c => c.postSlug === 'junior-clerk').length})
            </button>
            <button
              type="button"
              className={`${styles.stageBtn} ${selectedPost === 'peon-hamal' ? styles.stageBtnActive : ''}`}
              onClick={() => handleFilterChange(setSelectedPost, 'peon-hamal')}
            >
              Peon / Hamal (30 Marks) ({catalog.filter(c => c.postSlug === 'peon-hamal').length})
            </button>
          </div>
        </div>
      </div>

      {/* ── Results Summary Bar ── */}
      <div className={styles.resultsSummaryBar}>
        <div>
          Showing <span className={styles.resultsCount}>{totalItems > 0 ? startIndex + 1 : 0}–{Math.min(startIndex + ITEMS_PER_PAGE, totalItems)}</span> of{' '}
          <span className={styles.resultsCount}>{totalItems}</span> exam papers
          {totalPages > 1 ? ` (Page ${validPage} of ${totalPages})` : ''}
        </div>
        <div className={styles.sourceHint}>
          <span>🏛️ Official Source: bombayhighcourt.gov.in</span>
        </div>
      </div>

      {/* ── How to Study Tip Banner (LOCKED STANDARD) ── */}
      <div className={styles.tipBanner}>
        <span>💡</span>
        <span>
          <strong>कसे वाचावे (How to Study):</strong> खालील कोणत्याही परीक्षेसाठी &quot;View Paper&quot; वर क्लिक करा — तो पेपर वरील अभ्यासिकेत त्वरित उघडेल, किंवा &quot;Solve PYQs Online&quot; वरून थेट प्रश्न सोडवा.
        </span>
      </div>

      {/* ── Paper Cards List (LOCKED STANDARD) ── */}
      {pagedSets.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyEmoji}>🔎</div>
          <h3 className={styles.emptyTitle}>कोणतीही प्रश्नपत्रिका सापडली नाही (No papers found)</h3>
          <p className={styles.emptyDesc}>
            No question papers match your current search criteria. Try resetting filters.
          </p>
          <button
            type="button"
            className={styles.btnWorkspaceOrange}
            onClick={() => {
              setSelectedPost('all')
              setSelectedYear('all')
              setSearchQuery('')
              setCurrentPage(1)
            }}
          >
            Show All {catalog.length} Papers
          </button>
        </div>
      ) : (
        <div className={styles.paperList}>
          {pagedSets.map((item) => {
            const isSelected = activeExamId === item.id
            const isViewingPaper = isSelected && activeDocType === 'qp'
            const isViewingKey = isSelected && activeDocType === 'ak'
            const isSolving = isSelected && activeDocType === 'solve'
            const hasKey = Boolean(item.hasKey)

            return (
              <article
                key={item.id}
                className={`${styles.paperCard} ${isSelected ? styles.paperCardActive : ''}`}
              >
                {/* 1. Badge Row */}
                <div className={styles.badgeRow}>
                  <span className={styles.badgeStage}>{item.stageLabel}</span>
                  <span className={styles.badgeYear}>Exam Year: {item.year}</span>
                  <span className={styles.badgeMedium}>{item.mediumMr || item.medium}</span>
                  {hasKey && (
                    <span className={styles.badgeKey}>Official Final Answer Key</span>
                  )}
                  <span className={styles.badgePyqLive}>
                    ✨ {curatedQuestions.length} Solved PYQs in Database
                  </span>
                </div>

                {/* 2. Dual Headings */}
                <h2 className={styles.paperTitle}>
                  <button
                    type="button"
                    onClick={() => handleOpenInWorkspace(item, 'qp')}
                    className={styles.paperTitleBtn}
                    title="Click to view question paper in study workspace"
                  >
                    {item.title}
                  </button>
                </h2>

                {item.titleMr && (
                  <div className={styles.paperTitleMr}>
                    <button
                      type="button"
                      onClick={() => handleOpenInWorkspace(item, 'qp')}
                      className={styles.paperTitleMrBtn}
                      title="Click to view question paper in study workspace"
                    >
                      {item.titleMr} अधिकृत चाळणी परीक्षा व अंतिम उत्तरतालिका
                    </button>
                  </div>
                )}

                {/* 3. Metadata Row */}
                <div className={styles.paperMeta}>
                  <span>Max Marks: <strong>{item.maxMarks}</strong></span>
                  <span>•</span>
                  <span>Duration: <strong>{item.duration}</strong></span>
                  <span>•</span>
                  <span>Pattern: <strong>{item.pattern}</strong></span>
                  <span>•</span>
                  <span>Medium: <strong>{item.medium}</strong></span>
                </div>

                {/* 4. Action Buttons (LOCKED ORDER) */}
                <div className={styles.actionsGrid}>
                  {/* Button 1: Solid Deep Saffron */}
                  <button
                    type="button"
                    onClick={() => handleOpenInWorkspace(item, 'qp')}
                    className={isViewingPaper ? styles.btnWorkspaceOrangeActive : styles.btnWorkspaceOrange}
                    title="View official question paper in study workspace"
                  >
                    {isViewingPaper ? '📄 Currently Viewing Paper' : '📄 View Paper'}
                  </button>

                  {/* Button 2: Green View Answer Key (ONLY if available) */}
                  {hasKey && (
                    <button
                      type="button"
                      onClick={() => handleOpenInWorkspace(item, 'ak')}
                      className={isViewingKey ? styles.btnAnswerKeyGreenActive : styles.btnAnswerKeyGreen}
                      title="View official final answer key in study workspace"
                    >
                      {isViewingKey ? '🔑 Currently Viewing Key' : '🔑 View Answer Key'}
                    </button>
                  )}

                  {/* Button 3: Solid Green Solve PYQs Online */}
                  <button
                    type="button"
                    onClick={() => handleOpenInWorkspace(item, 'solve')}
                    className={isSolving ? styles.btnSolvePyqActive : styles.btnSolvePyq}
                    title={`Solve ${curatedQuestions.length} questions online with instant scores`}
                  >
                    {isSolving ? '📝 Currently Solving PYQs' : `📝 Solve PYQs (${curatedQuestions.length} Qs) Online`}
                  </button>

                  {/* Button 4: Solutions & Explanations */}
                  <Link
                    href="/syllabus/bombay-high-court-clerk-peon"
                    className={styles.btnOutline}
                    title="View official syllabus and exam pattern"
                  >
                    Official Syllabus & Pattern →
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* ── Unified Numbered Pagination (LOCKED STANDARD) ── */}
      {totalPages > 1 && (
        <nav aria-label="Pagination Navigation" className={styles.paginationWrapper}>
          <button
            type="button"
            className={styles.pageBtn}
            onClick={() => {
              setCurrentPage(p => Math.max(1, p - 1))
              if (listTopRef.current) listTopRef.current.scrollIntoView({ behavior: 'smooth' })
            }}
            disabled={validPage === 1}
            aria-label="Previous Page"
          >
            ← Prev
          </button>

          {paginationRange.map((page, idx) => {
            if (page === '...') {
              return (
                <span key={`dots-${idx}`} className={styles.pageEllipsis}>
                  ...
                </span>
              )
            }
            const isCurrent = page === validPage
            return (
              <button
                key={`page-${page}`}
                type="button"
                className={`${styles.pageBtn} ${isCurrent ? styles.pageBtnActive : ''}`}
                onClick={() => {
                  setCurrentPage(page)
                  if (listTopRef.current) listTopRef.current.scrollIntoView({ behavior: 'smooth' })
                }}
                aria-current={isCurrent ? 'page' : undefined}
                aria-label={`Page ${page}`}
              >
                {page}
              </button>
            )
          })}

          <button
            type="button"
            className={styles.pageBtn}
            onClick={() => {
              setCurrentPage(p => Math.min(totalPages, p + 1))
              if (listTopRef.current) listTopRef.current.scrollIntoView({ behavior: 'smooth' })
            }}
            disabled={validPage === totalPages}
            aria-label="Next Page"
          >
            Next →
          </button>
        </nav>
      )}
    </>
  )
}

