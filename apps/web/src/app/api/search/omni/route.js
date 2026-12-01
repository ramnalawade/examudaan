// ============================================================
// app/api/search/omni/route.js — Unified Omni-Search API
// ExamUdaan | High-speed multi-entity discovery across:
// 1. Live Jobs & Official Notices (PostgreSQL exam_notifications)
// 2. Exam Syllabi & Schemes (SYLLABUS_EXAMS + MPSC Syllabus)
// 3. Live Mock Tests & Sectional Drills (MOCK_TESTS)
// 4. Official Question Papers & Verified Keys (MPSC, Police, Talathi, BHC, MahaTET)
// 5. Curated AI Study Tools (AI_TOOLS)
// 6. Preparation Strategies & Blogs (BLOG_POSTS)
// 7. Career Exploration Pathways (CAREER_PATHS)
// ============================================================

import { query as pgQuery } from '../../../../lib/pgdb.js'
import { ok } from '../../../../lib/apiResponse.js'
import { withValidation, schemas } from '../../../../lib/validate.js'
import { SYLLABUS_EXAMS } from '../../../../lib/syllabusData.js'
import { MOCK_TESTS } from '../../../../lib/mockTestsData.js'
import { AI_TOOLS } from '../../../../lib/aiToolsData.js'
import { BLOG_POSTS } from '../../../../lib/blogData.js'
import { CAREER_PATHS } from '../../../../lib/careerGuideData.js'
import mpscCatalog from '../../../../lib/mpscOfficialCatalog.json'
import mpscSyllabusCatalog from '../../../../lib/mpscSyllabusCatalog.json'
import policePyqManifest from '../../../../lib/policePyqManifest.json'
import talathiPyqManifest from '../../../../lib/talathiPyqManifest.json'
import bhcPyqManifest from '../../../../lib/bhcPyqManifest.json'
import mahatetPyqManifest from '../../../../lib/mahatetPyqManifest.json'

// Marathi & Hinglish Synonym Lexicon for Government Exam Discovery
const MARATHI_SYNONYMS = {
  // Police
  'पोलीस': ['police', 'constable', 'शिपाई', 'पोलीस', 'mahapolice'],
  'पोलीस भरती': ['police', 'constable', 'शिपाई', 'पोलीस', 'mahapolice'],
  'police': ['पोलीस', 'constable', 'शिपाई', 'police', 'mahapolice'],
  'constable': ['पोलीस', 'constable', 'शिपाई', 'police'],
  'शिपाई': ['police', 'constable', 'peon', 'शिपाई'],

  // Talathi
  'तलाठी': ['talathi', 'तलाठी', 'mahabhumi', 'tcs'],
  'तलाठी भरती': ['talathi', 'तलाठी', 'mahabhumi', 'tcs'],
  'talathi': ['तलाठी', 'talathi', 'mahabhumi', 'tcs'],

  // High Court
  'हायकोर्ट': ['bombay', 'court', 'high court', 'bhc', 'लिपिक', 'clerk', 'उच्च न्यायालय'],
  'उच्च न्यायालय': ['bombay', 'court', 'high court', 'bhc', 'लिपिक', 'clerk'],
  'मुंबई उच्च न्यायालय': ['bombay', 'court', 'high court', 'bhc', 'लिपिक'],
  'bhc': ['bombay', 'court', 'high court', 'bhc', 'लिपिक', 'clerk'],
  'clerk': ['लिपिक', 'clerk', 'कनिष्ठ लिपिक', 'junior clerk'],
  'लिपिक': ['लिपिक', 'clerk', 'कनिष्ठ लिपिक', 'junior clerk'],

  // TET
  'महाटेट': ['mahatet', 'tet', 'msce', 'teacher', 'शिक्षक'],
  'शिक्षक पात्रता': ['mahatet', 'tet', 'msce', 'teacher', 'शिक्षक'],
  'टीईटी': ['mahatet', 'tet', 'msce', 'teacher', 'शिक्षक'],
  'tet': ['mahatet', 'tet', 'msce', 'teacher', 'शिक्षक'],
  'mahatet': ['mahatet', 'tet', 'msce', 'teacher', 'शिक्षक'],

  // MPSC
  'राज्यसेवा': ['rajyaseva', 'civil services', 'राज्यसेवा', 'mpsc'],
  'rajyaseva': ['राज्यसेवा', 'civil services', 'mpsc'],
  'संयुक्त': ['combined', 'group b', 'group c', 'संयुक्त', 'psi', 'sti', 'aso'],
  'संयुक्त पूर्व परीक्षा': ['combined', 'group b', 'group c', 'संयुक्त', 'psi', 'sti', 'aso'],
  'ग्रुप बी': ['group b', 'गट ब', 'संयुक्त', 'psi', 'sti', 'aso'],
  'ग्रुप सी': ['group c', 'गट क', 'संयुक्त', 'tax assistant', 'clerk'],
  'गट ब': ['group b', 'गट ब', 'संयुक्त', 'psi', 'sti', 'aso'],
  'गट क': ['group c', 'गट क', 'संयुक्त', 'tax assistant', 'clerk'],
  'combined': ['संयुक्त', 'group b', 'group c', 'psi', 'sti', 'aso'],
  'mpsc': ['mpsc', 'महाराष्ट्र लोकसेवा आयोग', 'स्पर्धा परीक्षा'],

  // Forest & Agri
  'वनरक्षक': ['mahaforest', 'forest', 'वनरक्षक', 'वन विभाग'],
  'वन विभाग': ['mahaforest', 'forest', 'वनरक्षक', 'वन विभाग'],
  'mahaforest': ['वनरक्षक', 'forest', 'vanrakshak', 'वन विभाग'],
  'कृषी सेवक': ['krishi', 'krishi sevak', 'कृषी', 'कृषी सेवक'],
  'कृषी विभाग': ['krishi', 'krishi sevak', 'कृषी', 'कृषी विभाग'],
  'krishi': ['कृषी', 'krishi sevak', 'कृषी सेवक'],

  // Subject terms
  'राज्यशास्त्र': ['polity', 'राज्यशास्त्र', 'राज्यघटना'],
  'भूगोल': ['geography', 'भूगोल'],
  'इतिहास': ['history', 'इतिहास'],
  'अर्थशास्त्र': ['economy', 'अर्थशास्त्र', 'अर्थव्यवस्था'],
  'विज्ञान': ['science', 'सामान्य विज्ञान', 'विज्ञान'],
  'मराठी': ['marathi', 'मराठी व्याकरण', 'मराठी भाषा'],
  'गणित': ['math', 'mathematics', 'गणित', 'अंकगणित'],
  'बुद्धिमत्ता': ['reasoning', 'intellectual test', 'बुद्धिमत्ता'],

  // Exam Entity Types
  'उत्तरपत्रिका': ['answer key', 'answer_key', 'key', 'उत्तरतालिका'],
  'उत्तरतालिका': ['answer key', 'answer_key', 'key', 'उत्तरपत्रिका'],
  'हॉल तिकीट': ['admit card', 'admit_card', 'hall ticket', 'प्रवेशपत्र'],
  'प्रवेशपत्र': ['admit card', 'admit_card', 'hall ticket', 'हॉल तिकीट'],
  'निकाल': ['result', 'merit', 'निकाल', 'यादी'],
  'अभ्यासक्रम': ['syllabus', 'अभ्यासक्रम', 'pattern'],
  'प्रश्नपत्रिका': ['question paper', 'pyq', 'paper', 'प्रश्नपत्रिका'],
  'पेपर': ['question paper', 'pyq', 'paper', 'प्रश्नपत्रिका']
}

// Common Typos to Normalized Query Term
const TYPO_MAP = {
  'peper': 'paper',
  'papre': 'paper',
  'syllbus': 'syllabus',
  'syllubus': 'syllabus',
  'talati': 'talathi',
  'polees': 'police',
  'bhartii': 'bharti',
  'recrutment': 'recruitment',
  'admt': 'admit',
  'answr': 'answer'
}

// Helper: map notification_type to route
function getNotificationRoute(type, slug) {
  switch (type) {
    case 'recruitment': return `/jobs/${slug}`
    case 'result': return `/results/${slug}`
    case 'admit_card': return `/admit-cards/${slug}`
    case 'answer_key': return `/answer-keys/${slug}`
    case 'syllabus': return `/schemes/${slug}`
    default: return `/jobs/${slug}`
  }
}

function getNotificationTypeLabel(type) {
  switch (type) {
    case 'recruitment': return 'Job / Bharti'
    case 'result': return 'Result'
    case 'admit_card': return 'Admit Card'
    case 'answer_key': return 'Answer Key'
    case 'syllabus': return 'Scheme / Syllabus'
    default: return 'Notification'
  }
}

async function omniHandler(req) {
  const validated = req.validatedBody || {}
  const rawQ = (validated.q || '').trim()
  const categoryFilter = validated.category || 'all'

  // Expand / normalize query
  let normalizedQ = rawQ.toLowerCase()
  Object.entries(TYPO_MAP).forEach(([typo, fix]) => {
    normalizedQ = normalizedQ.replace(new RegExp(`\\b${typo}\\b`, 'gi'), fix)
  })

  const results = {
    jobs: [],
    syllabus: [],
    mock_tests: [],
    papers: [],
    ai_tools: [],
    blogs: [],
    career: []
  }

  // If query is empty or too short, return curated trending items for instant exploration
  if (!normalizedQ || normalizedQ.length < 2) {
    // 1. Curated Syllabi
    results.syllabus = (SYLLABUS_EXAMS || []).slice(0, 3).map(exam => ({
      id: `syl-${exam.slug}`,
      title: exam.nameEn || exam.name,
      subtitle: exam.conductingBody || 'Official Syllabus & Exam Pattern',
      category: 'syllabus',
      categoryLabel: 'Syllabus',
      icon: 'menu_book',
      badge: exam.examLevel ? `${exam.examLevel} Level` : 'Syllabus',
      url: `/syllabus/${exam.slug}`
    }))

    // 2. Curated Mock Tests
    results.mock_tests = (MOCK_TESTS || []).slice(0, 3).map(test => ({
      id: `mock-${test.slug}`,
      title: test.title,
      subtitle: test.exam ? `${test.exam} • ${test.totalQuestions || 100} MCQs` : `${test.totalQuestions || 25} MCQs`,
      category: 'mock_tests',
      categoryLabel: 'Mock Tests',
      icon: 'quiz',
      badge: 'Free CBT',
      url: `/mock-tests/${test.slug}`
    }))

    // 3. Curated AI Tools
    results.ai_tools = (AI_TOOLS || []).slice(0, 3).map(tool => ({
      id: `ai-${tool.slug}`,
      title: tool.name,
      subtitle: tool.tagline || tool.whatIs?.slice(0, 80),
      category: 'ai_tools',
      categoryLabel: 'AI Tools',
      icon: 'smart_toy',
      badge: tool.badge || (tool.free ? 'Free' : 'AI Aid'),
      url: `/ai-tools/${tool.slug}`
    }))

    // 4. Curated Blogs / Guides
    results.blogs = (BLOG_POSTS || []).slice(0, 3).map(post => ({
      id: `blog-${post.slug}`,
      title: post.title,
      subtitle: post.category || 'Preparation Strategy',
      category: 'blogs',
      categoryLabel: 'Guides & Strategy',
      icon: 'article',
      badge: post.readTime || 'Guide',
      url: `/blog/${post.slug}`
    }))

    // 5. Curated Papers (Representative mix: MPSC, Police, Talathi, Bombay HC)
    results.papers = [
      {
        id: 'paper-mpsc-latest',
        title: 'MPSC Combined Group B & C Exam 2024 Paper',
        subtitle: 'Maharashtra Public Service Commission • Prelims & Mains',
        category: 'papers',
        categoryLabel: 'MPSC PYQ',
        icon: 'description',
        badge: 'MPSC 2024',
        url: '/mpsc/group-b-previous-year-papers'
      },
      {
        id: 'paper-police-latest',
        title: 'Maharashtra Police Constable 2024 Paper',
        subtitle: 'Official 100-Mark Written Exam with Final Answer Key',
        category: 'papers',
        categoryLabel: 'Police Bharti',
        icon: 'description',
        badge: 'Police 2024',
        url: '/police-bharti-question-papers'
      },
      {
        id: 'paper-talathi-latest',
        title: 'Talathi Bharti TCS CBT Shift Papers',
        subtitle: 'All Shifts Official TCS Pattern Papers with Keys',
        category: 'papers',
        categoryLabel: 'Talathi Bharti',
        icon: 'description',
        badge: 'TCS Pattern',
        url: '/talathi-question-papers'
      },
      {
        id: 'paper-bhc-latest',
        title: 'Bombay High Court Junior Clerk Screening Test',
        subtitle: 'Official High Court of Bombay Screening Paper with Key',
        category: 'papers',
        categoryLabel: 'Bombay High Court',
        icon: 'description',
        badge: 'BHC Clerk',
        url: '/bombay-high-court-question-papers'
      }
    ]

    // 6. Curated Career Pathways
    results.career = (CAREER_PATHS || []).slice(0, 3).map(c => ({
      id: `career-${c.id || c.slug}`,
      title: c.title || c.name,
      subtitle: c.tagline || `${c.stream || 'Career'} Pathway`,
      category: 'career',
      categoryLabel: 'Career Roadmaps',
      icon: 'map',
      badge: c.stream || 'Career',
      url: `/career/${c.id || c.slug}`
    }))

    // 7. Latest active notifications from PostgreSQL
    try {
      const dbRows = await pgQuery(
        `SELECT en.id, en.title, en.slug, en.notification_type, en.status,
                en.total_vacancies, en.apply_end_date, coalesce(o.name, o.acronym) AS org_name
         FROM exam_notifications en
         LEFT JOIN organizations o ON o.id = en.organization_id
         WHERE en.status = 'published'
         ORDER BY en.published_at DESC NULLS LAST, en.id DESC
         LIMIT 4`
      )

      if (Array.isArray(dbRows)) {
        results.jobs = dbRows.map(row => ({
          id: `job-${row.id}`,
          title: row.title,
          subtitle: row.org_name || 'Government of Maharashtra / Central',
          category: 'jobs',
          categoryLabel: getNotificationTypeLabel(row.notification_type),
          icon: row.notification_type === 'result' ? 'workspace_premium' :
                row.notification_type === 'admit_card' ? 'badge' :
                row.notification_type === 'answer_key' ? 'key' : 'work',
          badge: row.total_vacancies ? `${row.total_vacancies} Posts` : 'Active',
          url: getNotificationRoute(row.notification_type, row.slug)
        }))
      }
    } catch (dbErr) {
      // Postgres error fallback gracefully
    }

    // 8. Fetch dynamic top trending queries from search_queries table
    let trendingSearches = []
    try {
      const topRows = await pgQuery(
        `SELECT query, COUNT(*) as count 
         FROM search_queries 
         WHERE created_at >= NOW() - INTERVAL '30 days'
         GROUP BY query 
         ORDER BY count DESC, MAX(created_at) DESC 
         LIMIT 8`
      )
      if (Array.isArray(topRows) && topRows.length > 0) {
        trendingSearches = topRows.map(r => r.query)
      }
    } catch {}

    const flat = [
      ...results.jobs,
      ...results.syllabus,
      ...results.mock_tests,
      ...results.papers,
      ...results.blogs,
      ...results.career,
      ...results.ai_tools
    ]

    return ok({
      query: '',
      isTrending: true,
      total: flat.length,
      categories: results,
      trendingSearches,
      flat
    })
  }

  // ── ACTIVE SEARCH MATCHING ──
  const qLower = normalizedQ
  const qWords = qLower.split(/\s+/).filter(Boolean)

  // Expand query with synonyms
  const expandedTerms = new Set(qWords)
  qWords.forEach(w => {
    if (MARATHI_SYNONYMS[w]) {
      MARATHI_SYNONYMS[w].forEach(t => expandedTerms.add(t.toLowerCase()))
    }
  })
  // Check full multi-word query in synonyms (e.g. "पोलीस भरती", "bombay high court")
  if (MARATHI_SYNONYMS[qLower]) {
    MARATHI_SYNONYMS[qLower].forEach(t => expandedTerms.add(t.toLowerCase()))
  }
  const expandedList = Array.from(expandedTerms)

  // Helper matcher function: checks if item matches either original words or any expanded synonym
  const matchesSearch = (text) => {
    if (!text) return false
    const t = text.toLowerCase()
    // Direct match: all words in query appear in text
    if (qWords.every(w => t.includes(w))) return true
    // Synonym match: any expanded synonym group matches
    if (expandedList.some(term => t.includes(term))) return true
    return false
  }

  // 1. PostgreSQL DB Query (uses ILIKE with primary term and expanded synonym terms)
  try {
    const searchTerm = `%${rawQ}%`
    const startsTerm = `${rawQ}%`

    // Build ILIKE conditions for top 4 expanded terms to catch cross-lingual matches
    const extraSynonyms = expandedList.filter(s => s !== qLower && s.length >= 3).slice(0, 4)
    let extraSql = ''
    const params = [searchTerm, startsTerm]

    extraSynonyms.forEach((syn, idx) => {
      params.push(`%${syn}%`)
      extraSql += ` OR en.title ILIKE $${params.length} OR o.name ILIKE $${params.length} OR o.acronym ILIKE $${params.length}`
    })

    const dbRows = await pgQuery(
      `SELECT en.id, en.title, en.slug, en.notification_type, en.status,
              en.total_vacancies, en.apply_end_date, coalesce(o.name, o.acronym, '') AS org_name
       FROM exam_notifications en
       LEFT JOIN organizations o ON o.id = en.organization_id
       WHERE en.status = 'published'
         AND (
           en.title ILIKE $1 
           OR o.name ILIKE $1
           OR o.acronym ILIKE $1
           OR en.slug ILIKE $1
           ${extraSql}
         )
       ORDER BY 
         CASE 
           WHEN o.acronym ILIKE $2 THEN 0 
           WHEN en.title ILIKE $2 THEN 1 
           WHEN o.name ILIKE $2 THEN 2
           ELSE 3 
         END,
         en.published_at DESC NULLS LAST
       LIMIT 8`,
      params
    )

    if (Array.isArray(dbRows)) {
      results.jobs = dbRows.map(row => ({
        id: `job-${row.id}`,
        title: row.title,
        subtitle: row.org_name || 'Government Department',
        category: 'jobs',
        categoryLabel: getNotificationTypeLabel(row.notification_type),
        icon: row.notification_type === 'result' ? 'workspace_premium' :
              row.notification_type === 'admit_card' ? 'badge' :
              row.notification_type === 'answer_key' ? 'key' : 'work',
        badge: row.total_vacancies ? `${row.total_vacancies} Posts` : 'Active',
        url: getNotificationRoute(row.notification_type, row.slug)
      }))
    }
  } catch (err) {
    console.warn('[omni-search] Postgres search error:', err.message)
  }

  // 2. Exam Syllabi Search (Structured Syllabi + MPSC Syllabi)
  try {
    const matchedSyllabus = (SYLLABUS_EXAMS || []).filter(exam => {
      const haystack = [
        exam.name,
        exam.nameEn,
        exam.shortName,
        exam.conductingBody,
        ...(exam.targetPosts || []),
        exam.slug,
        'syllabus',
        'अभ्यासक्रम'
      ].filter(Boolean).join(' ')

      return matchesSearch(haystack)
    }).slice(0, 5)

    const syllabusItems = []

    // If query matches syllabus/study/pattern, provide the main Syllabus Hub as first entry
    if (qLower.includes('syllab') || qLower.includes('अभ्यास') || qLower.includes('pattern')) {
      syllabusItems.push({
        id: 'syl-hub',
        title: 'Exam Syllabus & PYQ Study Guide',
        subtitle: 'Complete topic-wise syllabus, pattern & PYQs for 17+ exams',
        category: 'syllabus',
        categoryLabel: 'Syllabus Hub',
        icon: 'menu_book',
        badge: 'All Exams',
        url: '/syllabus'
      })
    }

    // Add matched structured syllabus exams
    matchedSyllabus.forEach(exam => {
      syllabusItems.push({
        id: `syl-${exam.slug}`,
        title: exam.nameEn || exam.name,
        subtitle: exam.conductingBody || 'Comprehensive Syllabus',
        category: 'syllabus',
        categoryLabel: 'Syllabus',
        icon: 'menu_book',
        badge: exam.examLevel ? `${exam.examLevel} Level` : 'Syllabus',
        url: `/syllabus/${exam.slug}`
      })
    })

    // Search MPSC Syllabus Catalog (343 official MPSC documents)
    const mpscSyllabusDocs = mpscSyllabusCatalog?.syllabusDocuments || []
    const matchedMpscDocs = mpscSyllabusDocs.filter(doc => {
      const text = `${doc.descInEnglish || ''} ${doc.descMr || ''} ${doc.id || ''} MPSC Syllabus`
      return matchesSearch(text)
    }).slice(0, 4)

    matchedMpscDocs.forEach(doc => {
      syllabusItems.push({
        id: `mpsc-syl-${doc.id}`,
        title: doc.descInEnglish || doc.descMr || `MPSC Syllabus #${doc.id}`,
        subtitle: `MPSC Official Syllabus (${doc.englishFileSize || 'PDF'})`,
        category: 'syllabus',
        categoryLabel: 'MPSC Syllabus',
        icon: 'menu_book',
        badge: 'MPSC',
        url: `/mpsc-syllabus/${doc.id}`
      })
    })

    results.syllabus = syllabusItems.slice(0, 8)
  } catch {}

  // 3. Mock Tests Search
  try {
    const matchedMocks = (MOCK_TESTS || []).filter(test => {
      const haystack = [
        test.title,
        test.titleMr,
        test.exam,
        test.category,
        test.slug
      ].filter(Boolean).join(' ')

      return matchesSearch(haystack)
    }).slice(0, 5)

    results.mock_tests = matchedMocks.map(test => ({
      id: `mock-${test.slug}`,
      title: test.title,
      subtitle: test.exam ? `${test.exam} • ${test.totalQuestions || 100} MCQs` : `${test.totalQuestions || 25} MCQs`,
      category: 'mock_tests',
      categoryLabel: 'Mock Tests',
      icon: 'quiz',
      badge: 'Free CBT',
      url: `/mock-tests/${test.slug}`
    }))
  } catch {}

  // 4. Official Question Papers & Answer Keys (Across All 5 Catalogs: MPSC, Police, Talathi, BHC, MAHA TET)
  try {
    const papersFound = []

    // 4A. Police Bharti Manifest Papers
    const policeItems = policePyqManifest?.items || []
    policeItems.forEach(p => {
      const text = `${p.title || ''} ${p.titleMr || ''} ${p.post || ''} ${p.unit || ''} Police Bharti ${p.year || ''}`
      if (matchesSearch(text)) {
        papersFound.push({
          id: `police-${p.id}`,
          title: p.title || `Police Bharti Paper ${p.year}`,
          subtitle: `${p.unit || 'Maharashtra Police'} • ${p.stageLabel || 'Written Exam'} (${p.year})`,
          category: 'papers',
          categoryLabel: 'Police Bharti Paper',
          icon: 'description',
          badge: `${p.year} • Police`,
          url: `/police-bharti-question-papers?docId=${p.id}`
        })
      }
    })

    // 4B. Talathi Bharti Manifest Papers
    const talathiItems = talathiPyqManifest?.items || []
    talathiItems.forEach(p => {
      const text = `${p.title || ''} ${p.titleMr || ''} ${p.shift || ''} ${p.district || ''} Talathi Bharti TCS CBT ${p.year || ''}`
      if (matchesSearch(text)) {
        papersFound.push({
          id: `talathi-${p.id}`,
          title: p.title || `Talathi Paper ${p.year}`,
          subtitle: `${p.shift || 'TCS CBT'} • ${p.pattern || '100 Qs / 200 Marks'}`,
          category: 'papers',
          categoryLabel: 'Talathi Bharti Paper',
          icon: 'description',
          badge: `${p.year} • TCS Pattern`,
          url: `/talathi-question-papers?docId=${p.id}`
        })
      }
    })

    // 4C. Bombay High Court Manifest Papers
    const bhcItems = bhcPyqManifest?.items || []
    bhcItems.forEach(p => {
      const text = `${p.title || ''} ${p.titleMr || ''} ${p.post || ''} Bombay High Court BHC Clerk Peon ${p.year || ''}`
      if (matchesSearch(text)) {
        papersFound.push({
          id: `bhc-${p.id}`,
          title: p.title || `Bombay High Court Paper ${p.year}`,
          subtitle: `${p.post || 'Clerk / Peon'} • ${p.stageLabel || 'Screening Test'}`,
          category: 'papers',
          categoryLabel: 'Bombay High Court Paper',
          icon: 'description',
          badge: `${p.year} • High Court`,
          url: `/bombay-high-court-question-papers?docId=${p.id}`
        })
      }
    })

    // 4D. MAHA TET Manifest Papers
    const tetItems = mahatetPyqManifest?.items || []
    tetItems.forEach(p => {
      const text = `${p.title || ''} ${p.titleMr || ''} ${p.paperName || ''} MAHA TET MSCE Pune ${p.year || ''}`
      if (matchesSearch(text)) {
        papersFound.push({
          id: `mahatet-${p.id}`,
          title: p.title || `MAHA TET Paper ${p.year}`,
          subtitle: `${p.paperName || 'Paper 1 / Paper 2'} • ${p.medium || 'Marathi'} Medium`,
          category: 'papers',
          categoryLabel: 'MAHA TET Paper',
          icon: 'description',
          badge: `${p.year} • TET`,
          url: `/mahatet-previous-year-papers?docId=${p.id}`
        })
      }
    })

    // 4E. Official MPSC Question Papers Catalog
    const allMpscPapers = mpscCatalog.questionPapers || []
    const matchedMpsc = allMpscPapers.filter(p => {
      const text = `${p.descInEnglish || ''} ${p.descMr || ''} ${p.yearOfAdvertisement || ''} MPSC`
      return matchesSearch(text)
    }).slice(0, 5)

    matchedMpsc.forEach(p => {
      papersFound.push({
        id: `paper-${p.id}`,
        title: p.descInEnglish?.trim() || `MPSC Question Paper ${p.yearOfAdvertisement}`,
        subtitle: `MPSC Official Paper • ${p.yearOfAdvertisement || '2026'} (${p.englishFileSize || 'PDF'})`,
        category: 'papers',
        categoryLabel: 'MPSC Paper (PDF)',
        icon: 'description',
        badge: p.yearOfAdvertisement ? `${p.yearOfAdvertisement}` : 'MPSC',
        url: `/mpsc-pyq?search=${encodeURIComponent(p.id)}`
      })
    })

    // 4F. If searching for PYQs or general papers, offer Topic-Wise PYQ Bank
    if (qLower.includes('pyq') || qLower.includes('प्रश्न') || qLower.includes('paper') || qLower.includes('पेपर')) {
      papersFound.unshift({
        id: 'pyq-bank-hub',
        title: '15-Year Topic-Wise PYQ Question Bank',
        subtitle: 'Polity, History, Geography, Science, Marathi & Reasoning Solved MCQs',
        category: 'papers',
        categoryLabel: 'Topic PYQ Bank',
        icon: 'quiz',
        badge: '15+ Years Solved',
        url: '/pyq'
      })
    }

    results.papers = papersFound.slice(0, 8)
  } catch (paperErr) {
    console.warn('[omni-search] Papers search error:', paperErr.message)
  }

  // 5. AI Tools Search
  try {
    const matchedAi = (AI_TOOLS || []).filter(tool => {
      const haystack = [
        tool.name,
        tool.tagline,
        tool.whatIs,
        tool.category,
        tool.badge,
        ...(tool.targetUsers || []),
        tool.slug
      ].filter(Boolean).join(' ')

      return matchesSearch(haystack)
    }).slice(0, 5)

    results.ai_tools = matchedAi.map(tool => ({
      id: `ai-${tool.slug}`,
      title: tool.name,
      subtitle: tool.tagline || (tool.whatIs ? tool.whatIs.slice(0, 80) : 'AI Study Assistant'),
      category: 'ai_tools',
      categoryLabel: 'AI Tools',
      icon: 'smart_toy',
      badge: tool.badge || (tool.free ? 'Free' : 'AI Tool'),
      url: `/ai-tools/${tool.slug}`
    }))
  } catch {}

  // 6. Blogs & Strategy Guides Search
  try {
    const matchedBlogs = (BLOG_POSTS || []).filter(post => {
      const haystack = [
        post.title,
        post.titleMr,
        post.excerpt,
        post.category,
        post.primaryKeyword,
        ...(post.secondaryKeywords || []),
        post.slug
      ].filter(Boolean).join(' ')

      return matchesSearch(haystack)
    }).slice(0, 5)

    results.blogs = matchedBlogs.map(post => ({
      id: `blog-${post.slug}`,
      title: post.title,
      subtitle: post.category || 'Preparation Strategy',
      category: 'blogs',
      categoryLabel: 'Guides',
      icon: 'article',
      badge: post.readTime || 'Guide',
      url: `/blog/${post.slug}`
    }))
  } catch {}

  // 7. Career Guide Pathways Search
  try {
    const matchedCareers = (CAREER_PATHS || []).filter(c => {
      const haystack = [
        c.title,
        c.name,
        c.stream,
        c.tagline,
        ...(c.targetRoles || []),
        c.id,
        c.slug
      ].filter(Boolean).join(' ')

      return matchesSearch(haystack)
    }).slice(0, 4)

    results.career = matchedCareers.map(c => ({
      id: `career-${c.id || c.slug}`,
      title: c.title || c.name,
      subtitle: c.tagline || `${c.stream || 'Career'} Pathway`,
      category: 'career',
      categoryLabel: 'Career Roadmaps',
      icon: 'map',
      badge: c.stream || 'Career',
      url: `/career/${c.id || c.slug}`
    }))
  } catch {}

  // Filter by category if requested
  let flat = []
  if (categoryFilter === 'all') {
    // Interleave top results from each matching category so Guides, Career Paths,
    // Syllabi, Mocks, Papers, and Jobs are visible immediately without being buried
    const topPicks = [
      ...results.jobs.slice(0, 3),
      ...results.papers.slice(0, 3),
      ...results.syllabus.slice(0, 2),
      ...results.mock_tests.slice(0, 2),
      ...results.blogs.slice(0, 2),
      ...results.career.slice(0, 2),
      ...results.ai_tools.slice(0, 2)
    ]
    const pickIds = new Set(topPicks.map(item => item.id))

    const remaining = [
      ...results.jobs,
      ...results.papers,
      ...results.syllabus,
      ...results.mock_tests,
      ...results.blogs,
      ...results.career,
      ...results.ai_tools
    ].filter(item => !pickIds.has(item.id))

    flat = [...topPicks, ...remaining]
  } else if (results[categoryFilter]) {
    flat = results[categoryFilter]
  }

  // Asynchronously record search query in PostgreSQL search_queries table for intelligence & gap discovery
  try {
    const forwarded = req.headers.get('x-forwarded-for') || ''
    const ip = forwarded ? forwarded.split(',')[0].trim() : ''
    const ipHash = ip ? ip.slice(0, 16) : null
    pgQuery(
      'INSERT INTO search_queries (query, category, results_count, ip_hash) VALUES ($1, $2, $3, $4)',
      [rawQ.slice(0, 255), categoryFilter, flat.length, ipHash]
    ).catch(() => {})
  } catch {}

  return ok({
    query: rawQ,
    isTrending: false,
    total: flat.length,
    categories: results,
    flat
  })
}

export const GET = withValidation(schemas.omniSearch, omniHandler)
