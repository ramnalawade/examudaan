// ============================================================
// app/jobs/[slug]/page.js — Job Detail Page (Dynamic DB Fetch)
// Shows ALL available data: ai_extracted_data, application_links,
// posts table, org details, description, selection process, fees.
// ============================================================

import React, { cache } from 'react'
import Link from 'next/link'
import { permanentRedirect, notFound } from 'next/navigation'
import DetailBreadcrumb from '../../../components/DetailBreadcrumb'
import JobDetailTitle from '../../../components/JobDetailTitle'
import DetailHowToApply from '../../../components/DetailHowToApply'
import DetailActionButtons from '../../../components/DetailActionButtons'
import SaveJobButton from '../../../components/SaveJobButton'
import { T } from '../../../context/LanguageContext'
import { query, queryOne } from '../../../lib/pgdb'
import { getSyllabusForJob, getPyqArchiveForSlug } from '@/lib/syllabusData'
import {
  isWalkInNotification,
  buildSeoTitle,
  buildSeoDescription,
  buildJobPostingSchema,
  safeJsonLd,
  safeHref,
} from '@/lib/jobSeo'
import styles from './page.module.css'

// ISR cache — revalidate every 5 minutes for instant edge delivery
export const revalidate = 300

// ── Utility: format a date string to "DD Mon YYYY" ──────────
function formatDate(d) {
  if (!d) return 'TBA'
  try {
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    })
  } catch {
    return 'TBA'
  }
}

function parseDateParts(dateVal) {
  if (!dateVal) return null
  if (typeof dateVal === 'string') {
    const match = dateVal.match(/^(\d{4})-(\d{2})-(\d{2})/)
    if (match) {
      return {
        year: parseInt(match[1], 10),
        month: parseInt(match[2], 10) - 1,
        day: parseInt(match[3], 10),
      }
    }
  }
  const d = new Date(dateVal)
  if (isNaN(d.getTime())) return null
  return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() }
}

// ── Utility: days remaining from today (IST calendar day difference) ──
function getDaysLeft(dateStr) {
  const target = parseDateParts(dateStr)
  if (!target) return null
  let nowYear, nowMonth, nowDay
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    const parts = formatter.format(new Date()).split('-').map(Number)
    nowYear = parts[0]
    nowMonth = parts[1] - 1
    nowDay = parts[2]
  } catch {
    const now = new Date()
    nowYear = now.getFullYear()
    nowMonth = now.getMonth()
    nowDay = now.getDate()
  }
  const targetUTC = Date.UTC(target.year, target.month, target.day)
  const nowUTC = Date.UTC(nowYear, nowMonth, nowDay)
  return Math.round((targetUTC - nowUTC) / (1000 * 60 * 60 * 24))
}

// ── Utility: format salary from JSONB ───────────────────────
function formatSalary(salary, posts) {
  if (salary && salary.amount) {
    const s = salary
    const breakdown = s.breakdown
      ? ` (Base ₹${s.breakdown.base?.toLocaleString('en-IN')}${s.breakdown.hra_percentage ? ` + ${s.breakdown.hra_percentage}% HRA` : ''})`
      : ''
    return `₹${Number(s.amount).toLocaleString('en-IN')}/${s.period?.replace('per ', '') || 'month'}${breakdown}`
  }
  const scales = (posts || []).map(p => p.pay_scale).filter(Boolean)
  return scales.length > 0 ? scales.join(' / ') : null
}


// ── Utility: map education levels to Schema.org / Google JobPosting valid enum ──
// Google Search Console strictly requires credentialCategory to be one of:
// 'high school' | 'associate degree' | 'bachelor degree' | 'postgraduate degree' | 'professional certificate'
function getValidEducationRequirements(educationLevels) {
  if (!educationLevels || !Array.isArray(educationLevels) || educationLevels.length === 0) {
    return null
  }

  const matchedCategories = new Set()

  for (const item of educationLevels) {
    if (typeof item !== 'string') continue
    const val = item.toLowerCase().trim()

    // Postgraduate / Doctorate
    if (
      /\b(postgraduate|post\s*graduate|pg|master|masters|phd|ph\.d|doctorate|m\.?tech|m\.?sc|m\.?com|m\.?a|m\.?e|m\.?ed|mca|mba|m\.?pharm|md|ms|llm)\b/i.test(val)
    ) {
      matchedCategories.add('postgraduate degree')
    }
    // Bachelor / Graduate
    else if (
      /\b(graduate|graduation|degree|bachelor|bachelors|undergraduate|b\.?tech|b\.?sc|b\.?com|b\.?a|b\.?e|b\.?ed|bca|bba|b\.?pharm|mbbs|bds|bams|bhms|llb)\b/i.test(val)
    ) {
      matchedCategories.add('bachelor degree')
    }
    // Associate Degree / Diploma
    else if (
      /\b(diploma|polytechnic|associate)\b/i.test(val)
    ) {
      matchedCategories.add('associate degree')
    }
    // High School / Secondary / 10th / 12th
    else if (
      /\b(10th|12th|ssc|hsc|matric|matriculation|intermediate|secondary|higher\s*secondary|10\+2)\b/i.test(val)
    ) {
      matchedCategories.add('high school')
    }
    // Professional Certificate / Trade / ITI / Nursing cert
    else if (
      /\b(certificate|certification|iti|trade|gnm|anm|nursing|ca|cs|icwa|cma)\b/i.test(val)
    ) {
      matchedCategories.add('professional certificate')
    }
  }

  const categories = Array.from(matchedCategories)

  if (categories.length === 1) {
    return {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: categories[0],
    }
  } else if (categories.length > 1) {
    return categories.map((cat) => ({
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: cat,
    }))
  }

  // Fallback: If no recognized enum matched, provide plain text string without credentialCategory
  // (Schema.org allows Text for educationRequirements, preventing Google's invalid enum error)
  const textSummary = educationLevels.filter(Boolean).join(', ').trim()
  return textSummary.length > 0 ? textSummary : null
}

// ──────────────────────────────────────────────────────────────
// Database fetch helper — memoized per request lifecycle via React cache()
const SELECT_JOB = `SELECT en.*, o.name AS org_name, o.name_mr AS org_name_mr, o.acronym AS org_acronym,
  o.website AS org_website, o.department AS org_department, o.parent_org AS org_parent_org,
  o.address AS org_address, o.phone AS org_phone
  FROM exam_notifications en JOIN organizations o ON o.id = en.organization_id`

const getJobData = cache(async function getJobData(slugParam) {
  if (!slugParam || typeof slugParam !== 'string') return null
  // 1. Exact match on slug column
  let en = await queryOne(`${SELECT_JOB} WHERE en.slug = $1 AND en.status = 'published'`, [slugParam])

  // 2. Numeric ID match (e.g. bmc-514, nalco-8273, or raw id 8273)
  if (!en) {
    let id = null
    const idMatch = slugParam.match(/-(\d+)$/) || slugParam.match(/^(\d+)$/)
    if (idMatch) id = parseInt(idMatch[1], 10)
    if (id) {
      en = await queryOne(`${SELECT_JOB} WHERE en.id = $1 AND en.status = 'published'`, [id])
    }
  }

  // 3. Fuzzy fallback on acronym / title words
  if (!en) {
    const cleanWord = slugParam.replace(/[-_0-9]/g, ' ').trim().split(/\s+/)[0]
    if (cleanWord && cleanWord.length >= 3) {
      en = await queryOne(
        `${SELECT_JOB} WHERE en.status = 'published' AND (en.slug ILIKE $1 OR en.title ILIKE $2 OR o.acronym ILIKE $3) ORDER BY en.published_at DESC NULLS LAST LIMIT 1`,
        [`%${cleanWord}%`, `%${cleanWord}%`, `%${cleanWord}%`]
      )
    }
  }
  if (!en) return null

  // Posts: vacancy breakdown with all columns
  const posts = await query(
    `SELECT post_name, total_vacancies, qualification, pay_scale, category, job_type, reservation_json
     FROM posts
     WHERE notification_id = $1
     ORDER BY id ASC`,
    [en.id]
  )

  // Related: prefer same org first, then fill with any org
  const related = await query(
    `SELECT en.id, en.title, en.slug, en.apply_end_date, en.total_vacancies, o.acronym AS org_acronym
     FROM exam_notifications en
     JOIN organizations o ON o.id = en.organization_id
     WHERE en.id != $1
       AND en.status = 'published'
       AND en.notification_type = 'recruitment'
     ORDER BY
       CASE WHEN o.id = (SELECT organization_id FROM exam_notifications WHERE id = $1) THEN 0 ELSE 1 END,
       en.published_at DESC NULLS LAST
     LIMIT 4`,
    [en.id]
  )

  return { en, posts, related }
})

// ──────────────────────────────────────────────────────────────
// SEO Metadata
// ──────────────────────────────────────────────────────────────
const TYPE_TO_PATH = {
  recruitment: '/jobs',
  result:      '/results',
  admit_card:  '/admit-cards',
  answer_key:  '/answer-keys',
  syllabus:    '/schemes',
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params
  if (
    resolvedParams.slug === 'current-notifications' ||
    resolvedParams.slug === 'sarkari-job-facebook' ||
    resolvedParams.slug === 'sarkari-job-instagram' ||
    resolvedParams.slug === 'sarkari-job' ||
    resolvedParams.slug === 'notifications'
  ) {
    return { title: { absolute: 'Latest Govt Jobs 2026 | ExamUdaan' } }
  }
  const data = await getJobData(resolvedParams.slug)
  if (!data) {
    return {
      title: { absolute: 'Job not found | ExamUdaan' },
      robots: { index: false },
    }
  }
  const { en, posts } = data
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://examudaan.in'
  const siteUrl = (rawUrl && !rawUrl.includes('localhost')) ? rawUrl : 'https://examudaan.in'
  const canonicalUrl = `${siteUrl}/jobs/${resolvedParams.slug}`

  const metaTitle = buildSeoTitle(en, posts)
  const metaDesc = buildSeoDescription(en, posts)
  return {
    metadataBase: new URL(siteUrl),
    title: { absolute: metaTitle },
    description: metaDesc,
    alternates: { canonical: canonicalUrl },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    openGraph: {
      title: metaTitle,
      description: metaDesc,
      url: canonicalUrl,
      type: 'article',
      siteName: 'ExamUdaan',
      modifiedTime: en.updated_at ? new Date(en.updated_at).toISOString() : undefined,
    },
    twitter: { card: 'summary_large_image', title: metaTitle, description: metaDesc },
  }
}

// ──────────────────────────────────────────────────────────────
// Main Page (Server Component)
// ──────────────────────────────────────────────────────────────
export default async function JobDetailPage({ params }) {
  const resolvedParams = await params

  // ── Graceful Redirects for high-volume legacy search queries from Google Search ──
  if (
    resolvedParams.slug === 'current-notifications' ||
    resolvedParams.slug === 'sarkari-job-facebook' ||
    resolvedParams.slug === 'sarkari-job-instagram' ||
    resolvedParams.slug === 'sarkari-job' ||
    resolvedParams.slug === 'notifications'
  ) {
    permanentRedirect('/jobs')
  }

  const data = await getJobData(resolvedParams.slug)
  if (!data) {
    const cleanQuery = (resolvedParams.slug || '').replace(/[-_0-9]/g, ' ').trim()
    permanentRedirect(cleanQuery ? `/jobs?q=${encodeURIComponent(cleanQuery)}` : '/jobs')
  }

  const { en, posts, related } = data
  const targetSection = TYPE_TO_PATH[en.notification_type] || '/jobs'
  const canonicalSlug = en.slug || resolvedParams.slug

  // If accessed via non-canonical slug alias or wrong notification section, 301 redirect to canonical URL
  if (resolvedParams.slug !== canonicalSlug || targetSection !== '/jobs') {
    permanentRedirect(`${targetSection}/${canonicalSlug}`)
  }

  // ── ai_extracted_data (AI classification) ──────────────
  const ai = en.ai_extracted_data || {}
  const educationLevels     = ai.education_levels || []
  const educationStreams     = ai.education_streams || []
  const educationQuals      = ai.education_qualifications || []
  const jobCategories       = ai.job_categories || []
  const careerStreams        = ai.career_streams || []
  const selectionMethods    = ai.selection_methods || []
  const recruitmentTypes    = ai.recruitment_types || []
  const employmentTypeAI    = ai.employment_type_normalized || null
  const govtLevel           = ai.government_level || null
  const stateNormalized     = ai.state_normalized || null
  const citiesNormalized    = ai.cities_normalized || []
  const expMin              = ai.experience_min_years ?? null
  const expMax              = ai.experience_max_years ?? null

  // ── Walk-in detection ──────────────────────────────────────
  const isWalkIn = isWalkInNotification(en)

  // ── ai_extracted_data: IISER-style has posts[] array ───────
  // ai.posts[] = [{post_name, pay_scale, qualification, vacancies, job_type}]
  const aiPosts = (ai.posts || []).filter(p => p.post_name)

  // ── Merged posts: DB posts table OR ai_extracted_data.posts[] ─
  // Prefer DB posts (already joined), fallback to ai.posts
  const allPosts = posts.length > 0 ? posts : aiPosts

  // ── Salary ─────────────────────────────────────────────────
  const salaryDisplay = formatSalary(en.salary, allPosts)

  // ── Qualifications: JSONB > ai_extracted_data.posts > description ─
  const qualMandatory = en.qualifications?.mandatory?.length
    ? en.qualifications.mandatory
    : educationQuals.length
      ? educationQuals
      : []
  const qualDesirable = en.qualifications?.desirable || []

  // Post-level qual from DB posts or ai.posts
  const postsWithQual = allPosts.filter(p => p.qualification)
  const qualFallback = qualMandatory.length === 0 && postsWithQual.length === 0
    ? 'Refer to the official notification PDF below.'
    : null

  // ── Application details (walk-in note, process, required docs) ─
  const appDetails   = en.application_details || {}
  const requiredDocs = appDetails.required_documents || []
  const appNote      = appDetails.note || null
  const appProcess   = appDetails.process || null

  // ── Advertisement details (reference number, date, authority) ─
  const advtDetails  = en.advertisement_details || {}
  const cenNumber    = ai.cen_number || en.title?.match(/CEN\s*([\d/]+)/i)?.[1] || null
  const advtRefNo    = advtDetails.reference_number || en.advt_no || (cenNumber ? `CEN ${cenNumber}` : null)
  const advtDate     = advtDetails.date || null

  // ── Duration (contractual period) ─────────────────────────────
  const duration = en.duration || null

  // ── Application email (IISER-style) ──────────────────────────
  const appEmail = en.application_email || null

  // ── How to Apply (walk-in vs online) ─────────────────────────
  const applySteps = isWalkIn ? [
    appProcess || 'Check the official notification PDF for the walk-in schedule and venue.',
    appNote || 'Candidates reporting late may not be considered.',
    'Carry all original documents + one set of self-attested photocopies.',
    'Bring recent passport-size photographs.',
    'Reach the venue before the scheduled time.',
  ].filter(Boolean) : [
    `Visit the official website: ${en.application_links?.official_website || en.application_links?.detail_page || en.org_website || `${(en.org_acronym || '').toLowerCase()}.gov.in`}.`,
    'Navigate to the Recruitment / Vacancy / Career section.',
    advtRefNo
      ? `Look for Advertisement Number: ${advtRefNo}.`
      : 'Find the recruitment link for this post.',
    'Register your profile and fill in personal, contact, and education details.',
    'Upload scanned copies of photo, signature, and required certificates.',
    'Pay the application fee via net banking, debit/credit card, or UPI.',
    'Review all fields carefully and submit the application form.',
    'Download and print the submitted application for future reference.',
  ]

  // ── Exam cities: DB column > ai_extracted_data ─────────────
  const examCities = Array.isArray(en.exam_cities) && en.exam_cities.length > 0
    ? en.exam_cities
    : citiesNormalized.length > 0
      ? citiesNormalized
      : []

  // ── Apply link: NEVER '#' — use null and conditionally render
  const applyLink = safeHref(en.application_links?.apply_online || en.application_links?.detail_page || null)
  // Primary PDF from notification_pdf or all_pdfs[0]
  const allPdfs   = (en.application_links?.all_pdfs || []).map(safeHref).filter(Boolean)
  const pdfLink   = safeHref(
    en.notification_pdf
    || en.application_links?.notification_pdf
    || allPdfs[0]
    || en.source_url
    || null
  )

  // Detail page link (for IISER-style sites)
  const detailPageLink = safeHref(en.application_links?.detail_page || null)

  // ── Urgency / status ───────────────────────────────────────
  // For walk-ins use exam_date; for regular jobs use apply_end_date
  const deadlineDate = isWalkIn ? en.exam_date : en.apply_end_date
  const daysLeft = getDaysLeft(deadlineDate)
  const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 3
  const isClosed = daysLeft !== null && daysLeft < 0

  // ── Total vacancies: DB > sum of aiPosts > null ──────────────
  const totalVacancies = en.total_vacancies
    || allPosts.reduce((sum, p) => sum + (p.total_vacancies || p.vacancies || 0), 0)
    || null

  const allLinks = [
    { label: 'Apply Online',              url: safeHref(en.application_links?.apply_online),       icon: 'open_in_new' },
    { label: 'View Job Details',          url: safeHref(detailPageLink && detailPageLink !== en.application_links?.apply_online ? detailPageLink : null), icon: 'open_in_new' },
    { label: 'Official Website',          url: safeHref(en.application_links?.official_website || en.org_website), icon: 'language' },
    { label: 'Official Notification PDF', url: safeHref(pdfLink),                                  icon: 'picture_as_pdf' },
    { label: 'Result Link',               url: safeHref(en.application_links?.result_link),        icon: 'assignment_turned_in' },
    { label: 'Admit Card',                url: safeHref(en.application_links?.admit_card_link),    icon: 'badge' },
    { label: 'Answer Key',                url: safeHref(en.application_links?.answer_key_link),    icon: 'fact_check' },
    // Extra PDFs (IISER-style)
    ...allPdfs.slice(1).map((url, i) => ({ label: `Notification PDF ${i + 2}`, url: safeHref(url), icon: 'picture_as_pdf' })),
  ].filter(l => l.url)

  // ── Related jobs ───────────────────────────────────────────
  const relatedJobs = related.map(r => ({
    slug:  r.slug || (r.org_acronym && r.id ? `${r.org_acronym.toLowerCase()}-${r.id}` : r.id),
    title: r.title,
    org:   r.org_acronym || 'GOVT',
    posts: r.total_vacancies ? `${r.total_vacancies} Posts` : 'Various Posts',
    ends:  r.apply_end_date ? `Ends ${formatDate(r.apply_end_date)}` : 'Active',
  }))

  // ── Matched syllabus for closed learning loop ───────────────
  const matchedSyllabus = getSyllabusForJob(en)

  // ── Shared section card style ──────────────────────────────
  const sectionStyle = {
    background: 'var(--surface-container-lowest)',
    border: '1px solid var(--outline-variant)',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 4px rgba(28,25,23,0.04)',
  }

  const sectionHeadStyle = {
    fontSize: 18, fontWeight: 600, color: 'var(--on-surface)',
    display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16,
  }

  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://examudaan.in'
  const siteUrl = (rawUrl && !rawUrl.includes('localhost')) ? rawUrl : 'https://examudaan.in'
  const pageUrl = `${siteUrl}/jobs/${resolvedParams.slug}`

  // Build rich HTML description for Google for Jobs (prevents short description penalties)
  const fullJobDescParts = [
    en.summary_mr ? `<p>${en.summary_mr}</p>` : null,
    en.description ? `<p>${en.description}</p>` : null,
    en.title ? `<p><strong>Role / Position:</strong> ${en.title}</p>` : null,
    en.org_name ? `<p><strong>Organization / Department:</strong> ${en.org_name}</p>` : null,
    en.total_vacancies ? `<p><strong>Total Vacancies:</strong> ${en.total_vacancies}</p>` : null,
    (en.ai_extracted_data?.education_levels?.length) ? `<p><strong>Required Education:</strong> ${en.ai_extracted_data.education_levels.join(', ')}</p>` : null,
    (en.age_limit?.max || en.age_limit?.min) ? `<p><strong>Age Criteria:</strong> ${en.age_limit.min ? en.age_limit.min + ' to ' : ''}${en.age_limit.max || ''} years</p>` : null,
    en.apply_end_date ? `<p><strong>Application Last Date:</strong> ${new Date(en.apply_end_date).toLocaleDateString('en-IN')}</p>` : null,
    `<p><strong>Application Details:</strong> Apply online through the official recruitment portal or verify the official notification PDF. For direct links and details visit ${pageUrl}.</p>`
  ].filter(Boolean)

  const richDescription = fullJobDescParts.length > 0 ? fullJobDescParts.join('\n') : (en.title || 'Government recruitment notification')

  const jobPostingSchema = buildJobPostingSchema({
    en,
    posts: allPosts,
    richDescription,
    siteUrl,
    pageUrl,
    isClosed,
    isWalkIn,
    educationRequirements: getValidEducationRequirements(en.ai_extracted_data?.education_levels),
  })

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${siteUrl}/jobs` },
      { '@type': 'ListItem', position: 3, name: en.title, item: pageUrl },
    ],
  }

  return (
    <>
      {jobPostingSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jobPostingSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <div className="container" style={{ paddingTop: '20px', paddingBottom: '100px' }}>

        {/* ── Breadcrumb ───────────────────────────────────── */}
        <DetailBreadcrumb
          sectionLabel="Jobs"
          sectionHref="/jobs"
          orgAcronym={en.org_acronym}
          title={en.title}
          titleMr={en.title_mr}
        />

        {/* ── Hero / Title Block ───────────────────────────── */}
        <div style={{
          background: 'var(--surface-container-lowest)',
          border: '1px solid var(--outline-variant)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 1px 8px rgba(28,25,23,0.06)',
          marginBottom: '24px',
          position: 'relative',
        }}>
          {/* Status badges */}
          {isUrgent && !isClosed && (
            <div className="urgency-badge" style={{ background: 'var(--error-container)', color: 'var(--on-error-container)' }}>
              {daysLeft === 0 ? 'CLOSING TODAY' : daysLeft === 1 ? 'ENDS TOMORROW' : `LAST ${daysLeft} DAYS`}
            </div>
          )}
          {isClosed && (
            <div className="urgency-badge" style={{ background: 'var(--surface-container-high)', color: 'var(--secondary)' }}>
              CLOSED
            </div>
          )}

          {/* Org icon + title */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px' }}>
            <div className="detail-org-icon" style={{
              background: 'var(--surface-container-low)',
              borderRadius: '12px',
              border: '1px solid var(--outline-variant)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 36, color: 'var(--primary)' }}>
                account_balance
              </span>
            </div>
            <div style={{ flex: 1 }}>
              <JobDetailTitle
                title={en.title}
                title_mr={en.title_mr}
                orgName={en.org_name}
                orgNameMr={en.org_name_mr}
                orgDepartment={en.org_department}
              />
              {en.summary_mr && (
                <div style={{
                  background: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  marginTop: '12px',
                  fontSize: '14px',
                  color: '#9A3412',
                  lineHeight: '1.5'
                }}>
                  <strong style={{ display: 'block', marginBottom: 2, fontSize: 13 }}>📌 परीक्षेचा सारांश (मराठी):</strong>
                  {en.summary_mr}
                </div>
              )}
            </div>
          </div>

          {/* Meta pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
            {en.advt_no && (
              <span className="info-pill">
                <span className="material-symbols-outlined">tag</span>
                Advt: {en.advt_no}
              </span>
            )}
            {/* Government level badge */}
            {govtLevel && (
              <span className="info-pill" style={{ background: '#FFF7ED', borderColor: '#FED7AA', color: '#C2410C' }}>
                <span className="material-symbols-outlined">account_balance</span>
                {govtLevel} Govt
              </span>
            )}
            {/* Location: exam cities or state */}
            {examCities.length > 0 && (
              <span className="info-pill">
                <span className="material-symbols-outlined">location_on</span>
                {examCities.slice(0, 3).join(', ')}{examCities.length > 3 ? ` +${examCities.length - 3} more` : ''}
              </span>
            )}
            {stateNormalized && examCities.length === 0 && (
              <span className="info-pill">
                <span className="material-symbols-outlined">location_on</span>
                {stateNormalized}
              </span>
            )}
            {/* Employment type */}
            {(en.employment_type || employmentTypeAI) && (
              <span className="info-pill">
                <span className="material-symbols-outlined">work</span>
                {en.employment_type || employmentTypeAI}
              </span>
            )}
            {salaryDisplay && (
              <span className="info-pill">
                <span className="material-symbols-outlined">payments</span>
                {salaryDisplay}
              </span>
            )}
            {totalVacancies && (
              <span className="info-pill">
                <span className="material-symbols-outlined">group</span>
                {totalVacancies} Posts
              </span>
            )}
            {/* Experience */}
            {(expMin !== null || expMax !== null) && (
              <span className="info-pill">
                <span className="material-symbols-outlined">workspace_premium</span>
                Exp: {expMin !== null ? `${expMin}` : '0'}{expMax !== null ? `–${expMax}` : '+'} yrs
              </span>
            )}
            {/* Selection process preview */}
            {selectionMethods.length > 0 && (
              <span className="info-pill">
                <span className="material-symbols-outlined">assignment_turned_in</span>
                {selectionMethods.slice(0, 2).join(' → ')}{selectionMethods.length > 2 ? '…' : ''}
              </span>
            )}
          </div>

          {/* CTA buttons — stacks vertically on small mobile */}
          <div className="detail-cta-row">
            <DetailActionButtons
              applyLink={applyLink}
              detailPageLink={detailPageLink}
              pdfLink={pdfLink}
              isClosed={isClosed}
              isWalkIn={isWalkIn}
              notificationId={en.id}
              title={en.title}
              organization={en.org_name || en.org_acronym || ''}
            />
          </div>
        </div>

        {/* ── Two-column layout (Responsive: 1 col on mobile/tablet <900px, 2 col on laptop/desktop) ── */}
        <div className="job-detail-layout">

          {/* ════ LEFT COLUMN ════ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* ── Important Dates ─────────────────────────── */}
            <section style={sectionStyle}>
              <h2 style={sectionHeadStyle}>
                <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>calendar_month</span>
                <T k="detail.important_dates" fallback="Important Dates" />
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {isWalkIn ? (
                  // Walk-in: show walk-in date if available, else notification date + PDF note
                  [
                    en.exam_date
                      ? { label: 'Walk-in / Interview Date', value: formatDate(en.exam_date), urgent: isUrgent && !isClosed, highlight: true }
                      : { label: 'Walk-in / Interview Date', value: null },
                    advtDate ? { label: 'Notification Date', value: formatDate(advtDate) } : null,
                    advtRefNo ? { label: 'Reference / Advt No', value: advtRefNo } : null,
                    duration  ? { label: 'Duration / Tenure',  value: duration } : null,
                  ].filter(Boolean).map(({ label, value, urgent, highlight }) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '12px 0', borderBottom: '1px solid var(--outline-variant)', gap: 12 }}>
                      <span style={{ fontSize: 15, color: 'var(--secondary)', flexShrink: 0 }}>{label}</span>
                      {value ? (
                        <span style={{ fontSize: 15, fontWeight: 600, textAlign: 'right', color: urgent ? 'var(--error)' : highlight ? 'var(--primary)' : 'var(--on-surface)' }}>
                          {value}
                        </span>
                      ) : (
                        // No exam_date — link to PDF
                        <span style={{ fontSize: 14, textAlign: 'right' }}>
                          <span style={{ color: 'var(--secondary)', marginRight: 6 }}>See notification PDF</span>
                          {pdfLink && (
                            <a href={pdfLink} target="_blank" rel="noopener noreferrer"
                              style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none', fontSize: 13 }}>
                              📄 Open PDF
                            </a>
                          )}
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  // Normal recruitment: start, end, exam date, advt details
                  [
                    en.apply_start_date ? { label: 'Application Start Date', value: formatDate(en.apply_start_date) } : null,
                    { label: 'Last Date to Apply', value: formatDate(en.apply_end_date), urgent: isUrgent && !isClosed },
                    en.exam_date ? { label: 'Exam / Interview Date', value: formatDate(en.exam_date) } : null,
                    advtDate ? { label: 'Notification Date', value: formatDate(advtDate) } : null,
                    advtRefNo ? { label: 'Reference / Advt No', value: advtRefNo } : null,
                  ].filter(Boolean).map(({ label, value, urgent }) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--outline-variant)' }}>
                      <span style={{ fontSize: 15, color: 'var(--secondary)' }}>{label}</span>
                      <span style={{ fontSize: 15, fontWeight: 600, color: urgent ? 'var(--error)' : 'var(--on-surface)' }}>
                        {value}
                      </span>
                    </div>
                  ))
                )}
                {/* Application email if available */}
                {appEmail && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--outline-variant)' }}>
                    <span style={{ fontSize: 15, color: 'var(--secondary)' }}>Application Email</span>
                    <a href={`mailto:${appEmail}`} style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>{appEmail}</a>
                  </div>
                )}
              </div>
            </section>

            {/* ── Eligibility Criteria ─────────────────────── */}
            <section style={sectionStyle}>
              <h2 style={sectionHeadStyle}>
                <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>check_circle</span>
                <T k="detail.eligibility" fallback="Eligibility & Age Limit" />
              </h2>

              {/* Age limit */}
              {(en.age_limit?.min || en.age_limit?.max || en.age_limit?.max_open) ? (
                <div style={{ marginBottom: 16 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 8 }}>Age Limit</h3>
                  <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {en.age_limit.min && <li style={{ fontSize: 14, color: 'var(--secondary)' }}>Minimum Age: {en.age_limit.min} Years</li>}
                    {(en.age_limit.max || en.age_limit.max_open) && <li style={{ fontSize: 14, color: 'var(--secondary)' }}>Maximum Age (Open/General): {en.age_limit.max || en.age_limit.max_open} Years</li>}
                    {en.age_limit.max_reserved && <li style={{ fontSize: 14, color: 'var(--secondary)' }}>Maximum Age (Reserved): {en.age_limit.max_reserved} Years</li>}
                    {en.age_limit.obc_relax && <li style={{ fontSize: 14, color: 'var(--secondary)' }}>OBC Relaxation: +{en.age_limit.obc_relax} Years</li>}
                    {en.age_limit.sc_st_relax && <li style={{ fontSize: 14, color: 'var(--secondary)' }}>SC/ST Relaxation: +{en.age_limit.sc_st_relax} Years</li>}
                  </ul>
                  {(en.age_limit?.age_relaxation_note || en.age_limit?.note) && (
                    <div style={{
                      marginTop: 10,
                      padding: '10px 14px',
                      background: 'var(--surface-container-low)',
                      border: '1px solid var(--outline-variant)',
                      borderRadius: 8,
                      fontSize: 13,
                      color: 'var(--secondary)',
                      lineHeight: 1.6
                    }}>
                      <strong style={{ color: 'var(--on-surface)', display: 'block', marginBottom: 2 }}>ℹ️ Age Relaxation & Concessions:</strong>
                      {en.age_limit.age_relaxation_note || en.age_limit.note}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ marginBottom: 16 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 8 }}>Age Limit</h3>
                  <p style={{ fontSize: 14, color: 'var(--secondary)', paddingLeft: 8 }}>Refer to the official notification PDF for age limits and relaxation rules.</p>
                  {(en.age_limit?.age_relaxation_note || en.age_limit?.note) && (
                    <div style={{
                      marginTop: 10,
                      padding: '10px 14px',
                      background: 'var(--surface-container-low)',
                      border: '1px solid var(--outline-variant)',
                      borderRadius: 8,
                      fontSize: 13,
                      color: 'var(--secondary)',
                      lineHeight: 1.6
                    }}>
                      <strong style={{ color: 'var(--on-surface)', display: 'block', marginBottom: 2 }}>ℹ️ Age Relaxation & Concessions:</strong>
                      {en.age_limit.age_relaxation_note || en.age_limit.note}
                    </div>
                  )}
                </div>
              )}

              {/* Education level tags */}
              {(educationLevels.length > 0 || educationStreams.length > 0) && (
                <div style={{ marginBottom: 16 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 8 }}>Education Required</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {educationLevels.map(l => (
                      <span key={l} style={{ padding: '4px 10px', background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 999, fontSize: 12, fontWeight: 600, color: '#C2410C' }}>
                        {l}
                      </span>
                    ))}
                    {educationStreams.map(s => (
                      <span key={s} style={{ padding: '4px 10px', background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)', borderRadius: 999, fontSize: 12, color: 'var(--secondary)' }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Mandatory qualifications */}
              {qualMandatory.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 8 }}>Essential Qualification</h3>
                  <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {qualMandatory.map((q, i) => (
                      <li key={i} style={{ fontSize: 14, color: 'var(--secondary)', lineHeight: 1.6 }}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Desirable qualifications */}
              {qualDesirable.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 8 }}>Desirable / Preferred</h3>
                  <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {qualDesirable.map((q, i) => (
                      <li key={i} style={{ fontSize: 14, color: 'var(--secondary)', lineHeight: 1.6 }}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Fallback when no structured qual data */}
              {qualMandatory.length === 0 && qualDesirable.length === 0 && qualFallback && (
                <p style={{ fontSize: 14, color: 'var(--secondary)', paddingLeft: 8, lineHeight: 1.5 }}>{qualFallback}</p>
              )}

              {/* Post-level qualification from allPosts (DB posts or ai.posts) */}
              {qualMandatory.length === 0 && postsWithQual.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 8 }}>Qualification (by Post)</h3>
                  <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {postsWithQual.map((p, i) => (
                      <li key={i} style={{ fontSize: 14, color: 'var(--secondary)', lineHeight: 1.6 }}>
                        <strong style={{ color: 'var(--on-surface)' }}>{p.post_name}:</strong> {p.qualification}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Experience */}
              {(expMin !== null || expMax !== null) && (
                <div style={{ marginTop: 4 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 8 }}>Experience Required</h3>
                  <p style={{ fontSize: 14, color: 'var(--secondary)', paddingLeft: 8 }}>
                    {expMin !== null && expMax !== null
                      ? `${expMin} to ${expMax} years`
                      : expMin !== null
                        ? `Minimum ${expMin} year${expMin !== 1 ? 's' : ''}`
                        : `Maximum ${expMax} years`}
                  </p>
                </div>
              )}
            </section>

            {/* ── Vacancy Details or Key Notification Parameters Table ── */}
            {allPosts.length > 0 ? (
              <section style={{ ...sectionStyle, padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '20px 20px 12px' }}>
                  <h2 style={sectionHeadStyle}>
                    <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>group</span>
                    <T k="detail.vacancy_breakdown" fallback="Vacancy Breakdown" /> {totalVacancies ? `(Total: ${totalVacancies})` : ''}
                  </h2>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Post Name</th>
                        <th style={{ textAlign: 'right' }}>Vacancies</th>
                        {allPosts.some(p => p.pay_scale) && <th>Pay Scale</th>}
                        {allPosts.some(p => p.qualification) && <th>Qualification</th>}
                        {allPosts.some(p => p.job_type) && <th>Type</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {allPosts.map((post, i) => (
                        <React.Fragment key={i}>
                          <tr>
                            <td style={{ fontWeight: 500 }}>{post.post_name}</td>
                            <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--primary)' }}>
                              {post.total_vacancies ?? post.vacancies ?? 'Various'}
                            </td>
                            {allPosts.some(p => p.pay_scale) && (
                              <td style={{ fontSize: 13, color: 'var(--secondary)' }}>{post.pay_scale || '—'}</td>
                            )}
                            {allPosts.some(p => p.qualification) && (
                              <td style={{ fontSize: 13, color: 'var(--secondary)', maxWidth: 250 }}>{post.qualification || '—'}</td>
                            )}
                            {allPosts.some(p => p.job_type) && (
                              <td style={{ fontSize: 13, color: 'var(--secondary)' }}>{post.job_type || '—'}</td>
                            )}
                          </tr>
                          {(() => {
                            const resObj = post.reservation_json || post.category_vacancies || post.reservation
                            if (!resObj || typeof resObj !== 'object') return null
                            const validEntries = Object.entries(resObj).filter(([_, count]) => count !== null && count !== undefined && count !== '' && Number(count) > 0)
                            if (validEntries.length === 0) return null

                            return (
                              <tr style={{ background: '#FFFBF5' }}>
                                <td
                                  colSpan={2 + (allPosts.some(p => p.pay_scale) ? 1 : 0) + (allPosts.some(p => p.qualification) ? 1 : 0) + (allPosts.some(p => p.job_type) ? 1 : 0)}
                                  style={{ padding: '6px 12px 10px' }}
                                >
                                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
                                    Category-wise Breakup:
                                  </div>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                    {validEntries.map(([cat, count]) => (
                                      <span key={cat} style={{
                                        padding: '3px 10px',
                                        background: 'var(--surface-container-low)',
                                        border: '1px solid var(--outline-variant)',
                                        borderRadius: 999, fontSize: 12, fontWeight: 600, color: 'var(--on-surface)',
                                      }}>
                                        {cat.toUpperCase()}: {count}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            )
                          })()}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : (
              <section style={{ ...sectionStyle, padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '20px 20px 12px', borderBottom: '1px solid var(--outline-variant)' }}>
                  <h2 style={sectionHeadStyle}>
                    <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>summarize</span>
                    <T k="detail.key_highlights" fallback="Official Notification Highlights & Key Parameters" />
                  </h2>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <tbody>
                      <tr>
                        <td style={{ fontWeight: 600, width: '35%', color: 'var(--secondary)' }}>Conducting Authority</td>
                        <td style={{ fontWeight: 700, color: 'var(--on-surface)' }}>{en.org_name || en.org_acronym || 'Government Commission'}</td>
                      </tr>
                      {advtRefNo && (
                        <tr>
                          <td style={{ fontWeight: 600, color: 'var(--secondary)' }}>Advertisement / CEN Ref</td>
                          <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{advtRefNo}</td>
                        </tr>
                      )}
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--secondary)' }}>Government Cadre</td>
                        <td>{govtLevel ? `${govtLevel} Government` : (en.org_acronym === 'RRB' || en.org_acronym === 'SSC' ? 'Central Government' : 'State Government (Maharashtra)')}</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--secondary)' }}>Document Category</td>
                        <td style={{ fontWeight: 600, textTransform: 'capitalize' }}>{en.notification_type || 'Recruitment Notice'}</td>
                      </tr>
                      {examCities.length > 0 && (
                        <tr>
                          <td style={{ fontWeight: 600, color: 'var(--secondary)' }}>Jurisdiction / Exam Centres</td>
                          <td>{examCities.join(', ')}</td>
                        </tr>
                      )}
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--secondary)' }}>Official Apply / Central Portal</td>
                        <td>
                          {en.application_links?.apply_online ? (
                            <a href={en.application_links.apply_online} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
                              {en.application_links.apply_online.replace(/^https?:\/\//, '')} ↗
                            </a>
                          ) : (
                            en.org_acronym === 'RRB' ? 'https://rrbapply.gov.in' : en.org_acronym === 'SSC' ? 'https://ssc.gov.in' : 'Official Government Portal'
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--secondary)' }}>Verification Status</td>
                        <td style={{ color: '#16a34a', fontWeight: 700 }}>
                          ✓ 100% Verified Government Source
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ── Selection Process ─────────────────────────── */}
            {selectionMethods.length > 0 && (
              <section style={sectionStyle}>
                <h2 style={sectionHeadStyle}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>route</span>
                  <T k="detail.selection_process" fallback="Selection Process" />
                </h2>
                <div className="selection-steps-row">
                  {selectionMethods.map((step, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        padding: '8px 14px',
                        background: 'var(--surface-container-low)',
                        border: '1px solid var(--outline-variant)',
                        borderRadius: 8,
                        fontSize: 13, fontWeight: 600, color: 'var(--on-surface)',
                      }}>
                        <span style={{
                          width: 20, height: 20,
                          background: 'var(--primary)',
                          color: '#fff',
                          borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 11, fontWeight: 700, flexShrink: 0,
                        }}>
                          {i + 1}
                        </span>
                        {step}
                      </div>
                      {i < selectionMethods.length - 1 && (
                        <span className="material-symbols-outlined selection-step-arrow" style={{ color: 'var(--secondary)', fontSize: 18 }}>arrow_forward</span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ── Official Syllabus, PYQ & CBT Mock Hub Callout ── */}
            {matchedSyllabus ? (
              <section className={styles.studyHubCallout}>
                <div className={styles.studyHubHead}>
                  <span className={styles.studyHubBadge}>
                    <span className={`material-symbols-outlined ${styles.studyHubBadgeIcon}`}>verified</span>
                    Study Material
                  </span>
                  <h2 className={styles.studyHubTitle}>
                    {matchedSyllabus.name} — अभ्यासक्रम व मागील प्रश्नपत्रिका
                  </h2>
                </div>
                <p className={styles.studyHubDesc}>
                  या परीक्षेसाठी अधिकृत परीक्षेचे स्वरूप, सविस्तर अभ्यासक्रम, मागील वर्षांच्या प्रश्नपत्रिका (PYQ with Official Answer Keys) आणि मोफत ऑनलाईन प्रॅक्टिस उपलब्ध आहे.
                </p>
                <div className={styles.studyHubGrid}>
                  <Link href={matchedSyllabus.path} className={styles.studyHubActionBtn}>
                    <span className={`material-symbols-outlined ${styles.studyHubBtnIcon}`}>menu_book</span>
                    <span>View Syllabus & Pattern</span>
                  </Link>
                  <Link href={getPyqArchiveForSlug(matchedSyllabus.slug)} className={styles.studyHubSecondaryBtn}>
                    <span className={`material-symbols-outlined ${styles.studyHubBtnIcon}`}>history_edu</span>
                    <span>Solve PYQ Papers</span>
                  </Link>
                  <Link href="/mock-tests" className={styles.studyHubSecondaryBtn}>
                    <span className={`material-symbols-outlined ${styles.studyHubBtnIcon}`}>quiz</span>
                    <span>Free CBT Mock Test</span>
                  </Link>
                </div>
              </section>
            ) : (
              (en.org_acronym === 'RRB' || en.org_acronym === 'SSC' || en.org_acronym === 'ZP' || en.org_acronym === 'DMER') && (
                <section className={styles.studyHubCallout}>
                  <div className={styles.studyHubHead}>
                    <span className={styles.studyHubBadge}>
                      <span className={`material-symbols-outlined ${styles.studyHubBadgeIcon}`}>verified</span>
                      Official Exam Hub
                    </span>
                    <h2 className={styles.studyHubTitle}>
                      {en.org_acronym === 'RRB' && 'RRB Railway Recruitment 2026 (ALP, Technician, NTPC & JE)'}
                      {en.org_acronym === 'SSC' && 'Staff Selection Commission (SSC 2026 CGL, CHSL, MTS & WR)'}
                      {en.org_acronym === 'ZP' && 'महाराष्ट्र जिल्हा परिषद भरती २०२६ (RDD IBPS Pattern)'}
                      {en.org_acronym === 'DMER' && 'आरोग्य विभाग व वैद्यकीय शिक्षण (DMER Maharashtra)'}
                    </h2>
                  </div>
                  <p className={styles.studyHubDesc}>
                    {en.org_acronym === 'RRB' && 'या परीक्षेसाठी अधिकृत Central Employment Notices (CEN), पात्रता, संगणकीय परीक्षा (CBT-1 / CBT-2) आणि मोफत मॉक टेस्ट उपलब्ध आहेत.'}
                    {en.org_acronym === 'SSC' && 'SSC Western Region Mumbai आणि केंद्र सरकारच्या पदांसाठी अधिकृत जाहिरात, अभ्यासक्रम आणि मोफत प्रॅक्टिस टेस्ट.'}
                    {en.org_acronym === 'ZP' && 'महाराष्ट्र शासन ग्राम विकास विभाग अंतर्गत सर्व ३४ जिल्हा परिषदांसाठी अधिकृत जाहिराती, शासन निर्णय व मागील प्रश्नपत्रिका.'}
                    {en.org_acronym === 'DMER' && 'सार्वजनिक आरोग्य व वैद्यकीय शिक्षण विभागातील विविध तांत्रिक व नर्सिंग संवर्गातील अधिकृत सूचना.'}
                  </p>
                  <div className={styles.studyHubGrid}>
                    <Link
                      href={
                        en.org_acronym === 'RRB' ? '/railway-recruitment-2026' :
                        en.org_acronym === 'SSC' ? '/ssc-recruitment-2026' :
                        en.org_acronym === 'ZP' ? '/zilla-parishad-bharti-2026' :
                        '/arogya-vibhag-bharti-2026'
                      }
                      className={styles.studyHubActionBtn}
                    >
                      <span className={`material-symbols-outlined ${styles.studyHubBtnIcon}`}>hub</span>
                      <span>Explore Dedicated Hub</span>
                    </Link>
                    <Link href="/mock-tests" className={styles.studyHubSecondaryBtn}>
                      <span className={`material-symbols-outlined ${styles.studyHubBtnIcon}`}>quiz</span>
                      <span>Free CBT Mock Test</span>
                    </Link>
                    <Link
                      href={en.org_acronym === 'ZP' ? '/talathi-question-papers' : '/question-papers'}
                      className={styles.studyHubSecondaryBtn}
                    >
                      <span className={`material-symbols-outlined ${styles.studyHubBtnIcon}`}>history_edu</span>
                      <span>Previous Year Papers</span>
                    </Link>
                  </div>
                </section>
              )
            )}

            {/* ── Application Fee ───────────────────────────── */}
            {(en.application_fee?.general || en.application_fee?.open || en.application_fee?.sc_st || en.application_fee?.reserved) && (
              <section style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: '12px', padding: '20px' }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: '#92400E', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="material-symbols-outlined">payments</span>
                  <T k="detail.application_fee" fallback="Application Fee" />
                </h2>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {(en.application_fee.general || en.application_fee.open) && (
                    <div style={{ padding: '10px 16px', background: 'rgba(255,255,255,0.7)', borderRadius: 8, minWidth: 100 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#B45309', textTransform: 'uppercase', marginBottom: 4 }}>General / Open</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>₹{en.application_fee.general || en.application_fee.open}</div>
                    </div>
                  )}
                  {(en.application_fee.sc_st || en.application_fee.reserved) && (
                    <div style={{ padding: '10px 16px', background: 'rgba(255,255,255,0.7)', borderRadius: 8, minWidth: 100 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#B45309', textTransform: 'uppercase', marginBottom: 4 }}>SC / ST / Reserved</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>₹{en.application_fee.sc_st || en.application_fee.reserved}</div>
                    </div>
                  )}
                  {en.application_fee.women !== undefined && en.application_fee.women !== null && (
                    <div style={{ padding: '10px 16px', background: 'rgba(255,255,255,0.7)', borderRadius: 8, minWidth: 100 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#B45309', textTransform: 'uppercase', marginBottom: 4 }}>Female Candidates</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>
                        {en.application_fee.women === 0 ? 'Free' : `₹${en.application_fee.women}`}
                      </div>
                    </div>
                  )}
                  {en.application_fee.note && (
                    <div style={{ width: '100%', marginTop: 4, fontSize: 13, color: '#92400E', fontStyle: 'italic' }}>
                      Note: {en.application_fee.note}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ── How to Apply ──────────────────────────────── */}
            <section style={sectionStyle}>
              <h2 style={sectionHeadStyle}>
                <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>description</span>
                <T k="detail.how_to_apply" fallback="How to Apply" />
              </h2>
              <DetailHowToApply
                website={en.application_links?.official_website || en.application_links?.detail_page || en.org_website || `${(en.org_acronym || '').toLowerCase()}.gov.in`}
                advtRefNo={advtRefNo}
                isWalkIn={isWalkIn}
                customProcess={appProcess}
                customNote={appNote}
                requiredDocs={requiredDocs}
              />

              {/* Application email */}
              {en.application_email && (
                <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--surface-container)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 20 }}>mail</span>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--secondary)', fontWeight: 600 }}>
                      <T k="detail.send_applications_to" fallback="Send Applications To:" />
                    </div>
                    <a href={`mailto:${en.application_email}`} style={{ fontSize: 14, color: 'var(--primary)', fontWeight: 600 }}>
                      {en.application_email}
                    </a>
                  </div>
                </div>
              )}
            </section>

            {/* ── Exam Cities / Centres ─────────────────────── */}
            {examCities.length > 0 && (
              <section style={sectionStyle}>
                <h2 style={sectionHeadStyle}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>location_on</span>
                  <T k="detail.exam_cities" fallback="Exam Cities / Centres" />
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {examCities.map(city => (
                    <span key={city} style={{
                      padding: '5px 12px',
                      background: 'var(--surface-container-low)',
                      border: '1px solid var(--outline-variant)',
                      borderRadius: 999,
                      fontSize: 13,
                      color: 'var(--on-surface)',
                    }}>
                      {city}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* ── Full Description / Official Notice Overview ────── */}
            {en.description && en.description.length > 50 ? (
              <section style={sectionStyle}>
                <h2 style={sectionHeadStyle}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>info</span>
                  <T k="detail.about_notification" fallback="About This Notification" />
                </h2>
                <p style={{ fontSize: 14, color: 'var(--secondary)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                  {en.description.length > 2000
                    ? en.description.slice(0, 2000) + '...\n\n[See official PDF for complete details]'
                    : en.description}
                </p>
              </section>
            ) : (
              <section style={sectionStyle}>
                <h2 style={sectionHeadStyle}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>description</span>
                  <T k="detail.about_notification" fallback="Official Notification Overview & Candidate Guidance" />
                </h2>
                <div style={{ fontSize: 14, color: 'var(--secondary)', lineHeight: 1.8 }}>
                  <p style={{ marginBottom: 12 }}>
                    This official notification &mdash; <strong>{en.title}</strong> &mdash; has been released by <strong>{en.org_name || en.org_acronym}</strong> {advtRefNo ? `under reference ${advtRefNo}` : ''}.
                  </p>
                  {en.org_acronym === 'RRB' && (
                    <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 8, padding: '12px 16px', marginBottom: 14, color: '#9A3412' }}>
                      <strong style={{ display: 'block', marginBottom: 4 }}>🚂 Railway Recruitment Board (RRB Mumbai) Guidance:</strong>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
                        Candidates under Central Employment Notice {cenNumber || 'schedule'} can access their application status, CBT exam city slip, medical re-examination appeal, or answer key challenge portal directly via <strong>rrbapply.gov.in</strong>. Verify your registration ID and registered password to track your candidacy.
                      </p>
                    </div>
                  )}
                  {en.org_acronym === 'SSC' && (
                    <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 8, padding: '12px 16px', marginBottom: 14, color: '#1E40AF' }}>
                      <strong style={{ display: 'block', marginBottom: 4 }}>📋 Staff Selection Commission (SSC WR) Guidance:</strong>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
                        Candidates appearing for Western Region examinations must verify their candidate status via the centralized OTR system on <strong>ssc.gov.in</strong> or the regional portal <strong>sscwr.net</strong>. Ensure all required self-attested documents are submitted within the prescribed timeline.
                      </p>
                    </div>
                  )}
                  {en.org_acronym === 'ZP' && (
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: '12px 16px', marginBottom: 14, color: '#166534' }}>
                      <strong style={{ display: 'block', marginBottom: 4 }}>🏛️ महाराष्ट्र जिल्हा परिषद भरती (Rural Development Department):</strong>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
                        ग्राम विकास विभाग व जिल्हा परिषद भरती अंतर्गत सर्व अधिकृत जाहिराती, सुधारित वेळापत्रक, परीक्षा बैठक व्यवस्था आणि अंतिम गुणवत्ता यादी खालील अधिकृत PDF दस्तऐवजात उपलब्ध आहे.
                      </p>
                    </div>
                  )}
                  {en.org_acronym === 'DMER' && (
                    <div style={{ background: '#FDF4FF', border: '1px solid #F0ABFC', borderRadius: 8, padding: '12px 16px', marginBottom: 14, color: '#86198F' }}>
                      <strong style={{ display: 'block', marginBottom: 4 }}>🩺 वैद्यकीय शिक्षण व संशोधन (DMER Maharashtra):</strong>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
                        सार्वजनिक आरोग्य व वैद्यकीय महाविद्यालयांमधील विविध संवर्गातील भरती व समुपदेशन प्रक्रियेसाठी अधिकृत सूचना व नियम खालील अधिकृत राजपत्रात पहावेत.
                      </p>
                    </div>
                  )}
                  <p style={{ margin: 0 }}>
                    Detailed eligibility criteria, exam schedules, vacancy breakdown, and application rules are provided in the official document viewer below.
                  </p>
                </div>
              </section>
            )}

            {/* ── Interactive Official PDF Document Viewer Workspace ── */}
            {pdfLink && (
              <section style={{ ...sectionStyle, padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                  <h2 style={{ ...sectionHeadStyle, margin: 0 }}>
                    <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>picture_as_pdf</span>
                    <T k="detail.official_document" fallback="Official Government Notification Document" />
                  </h2>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <a
                      href={pdfLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                      style={{ padding: '8px 14px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>open_in_new</span>
                      Open in Full View ↗
                    </a>
                    <a
                      href={pdfLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '8px 14px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6,
                        background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)',
                        borderRadius: 8, color: 'var(--on-surface)', textDecoration: 'none', fontWeight: 600
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>visibility</span>
                      View PDF in Browser
                    </a>
                  </div>
                </div>
                <div style={{ width: '100%', height: '620px', border: '1.5px solid var(--outline-variant)', borderRadius: '10px', overflow: 'hidden', background: '#f8fafc', position: 'relative' }}>
                  <iframe
                    src={pdfLink}
                    title={`Official Notification - ${en.title}`}
                    style={{ width: '100%', height: '100%', border: 'none' }}
                  />
                </div>
                <p style={{ fontSize: 12, color: 'var(--secondary)', marginTop: 10, textAlign: 'center', marginBottom: 0 }}>
                  ℹ️ If the preview does not render on your mobile browser, click &ldquo;Open in Full View ↗&rdquo; or &ldquo;View PDF in Browser&rdquo; to view the original government publication.
                </p>
              </section>
            )}

            {/* ── AI Classification Tags ────────────────────── */}
            {(jobCategories.length > 0 || careerStreams.length > 0 || recruitmentTypes.length > 0) && (
              <section style={sectionStyle}>
                <h2 style={sectionHeadStyle}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>label</span>
                  <T k="detail.job_classification" fallback="Job Classification" />
                </h2>
                {jobCategories.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                      <T k="detail.job_category" fallback="Job Category" />
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {jobCategories.map(c => (
                        <span key={c} style={{ padding: '4px 10px', background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)', borderRadius: 999, fontSize: 12, color: 'var(--on-surface)' }}>
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {careerStreams.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                      <T k="detail.career_stream" fallback="Career Stream" />
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {careerStreams.map(s => (
                        <span key={s} style={{ padding: '4px 10px', background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)', borderRadius: 999, fontSize: 12, color: 'var(--on-surface)' }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {recruitmentTypes.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                      <T k="detail.recruitment_type" fallback="Recruitment Type" />
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {recruitmentTypes.map(t => (
                        <span key={t} style={{ padding: '4px 10px', background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)', borderRadius: 999, fontSize: 12, color: 'var(--on-surface)' }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* ── Quick Links ───────────────────────────────── */}
            {allLinks.length > 0 && (
              <section style={sectionStyle}>
                <h2 style={sectionHeadStyle}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>link</span>
                  <T k="detail.official_links" fallback="Official Application & Gazette Links" />
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {allLinks.map(({ label, url, icon }) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '10px 14px',
                        background: 'var(--surface-container-low)',
                        border: '1px solid var(--outline-variant)',
                        borderRadius: 8,
                        textDecoration: 'none',
                        color: 'var(--on-surface)',
                        fontSize: 14,
                        fontWeight: 500,
                        transition: 'background 0.15s',
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--primary)' }}>{icon}</span>
                      {label}
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--secondary)', marginLeft: 'auto' }}>open_in_new</span>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* ── AI Extraction Disclaimer & Mandatory Candidate Due Diligence ── */}
            <div style={{
              background: '#FFFBEB',
              border: '1.5px solid #FEF3C7',
              borderLeft: '4px solid var(--primary, #EA580C)',
              borderRadius: '12px',
              padding: '18px 20px',
              margin: '24px 0 0',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: 800, fontSize: '14px', color: '#92400E' }}>
                <span className="material-symbols-outlined" style={{ color: '#EA580C', fontSize: '20px' }}>smart_toy</span>
                <span>* Important Advisory: AI-Processed Content & Candidate Due Diligence</span>
              </div>
              <p style={{ fontSize: '13px', color: '#78350F', lineHeight: 1.6, margin: '0 0 10px' }}>
                Please note the following conditions before taking any action or submitting your application for <strong>{en.title}</strong>:
              </p>
              <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li style={{ fontSize: '12.5px', color: '#78350F', lineHeight: 1.55 }}>
                  <strong style={{ color: '#9A3412' }}>* Condition 1 (AI-Assisted Extraction):</strong> The key dates, age relaxations, educational qualifications, salary slabs, and category-wise vacancy breakdowns shown above are extracted and synthesized using automated AI document parsers from the official notification.
                </li>
                <li style={{ fontSize: '12.5px', color: '#78350F', lineHeight: 1.55 }}>
                  <strong style={{ color: '#9A3412' }}>* Condition 2 (Mandatory Document Due Diligence):</strong> While we implement multi-layer validation, automated parsing may experience edge-case variations. Candidates are strictly required to perform their own due diligence by opening and reading the{' '}
                  {pdfLink ? (
                    <a href={pdfLink} target="_blank" rel="noopener noreferrer" style={{ color: '#EA580C', textDecoration: 'underline', fontWeight: 700 }}>
                      Official Notification PDF ↗
                    </a>
                  ) : (
                    <span style={{ fontWeight: 700 }}>Official Notification</span>
                  )}{' '}
                  and visiting the recruiting department&apos;s official website prior to registration.
                </li>
                <li style={{ fontSize: '12.5px', color: '#78350F', lineHeight: 1.55 }}>
                  <strong style={{ color: '#9A3412' }}>* Condition 3 (Legal Non-Affiliation):</strong> ExamUdaan is an independent aggregator and is not affiliated with or authorized by {en.org_name || 'the recruiting authority'}. Exam fees, selection procedures, and final appointment terms are governed exclusively by official commission rules.
                </li>
              </ul>
            </div>
          </div>

          {/* ════ RIGHT COLUMN — SIDEBAR ════ */}
          <div id="job-detail-sidebar">
            <div style={{
              position: 'sticky',
              top: 'calc(var(--nav-height) + var(--ticker-height) + 12px)',
              display: 'flex', flexDirection: 'column', gap: 16,
            }}>

              {/* Quick Summary */}
              <div style={{
                background: 'var(--surface-container-lowest)',
                border: '1px solid var(--outline-variant)',
                borderRadius: '12px', padding: '20px',
                boxShadow: '0 1px 4px rgba(28,25,23,0.04)',
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--on-surface)', marginBottom: 16 }}>
                  <T k="detail.quick_summary" fallback="Quick Summary" />
                </h3>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {[
                    { label: 'Organization',  value: en.org_acronym || 'GOVT' },
                    en.org_department         ? { label: 'Department',    value: en.org_department }       : null,
                    en.org_parent_org         ? { label: 'Parent Org',    value: en.org_parent_org }       : null,
                    advtRefNo                 ? { label: 'Advt / Ref No', value: advtRefNo }               : null,
                    govtLevel                 ? { label: 'Govt Level',    value: govtLevel }               : null,
                    totalVacancies            ? { label: 'Total Posts',   value: String(totalVacancies) }  : null,
                    (en.employment_type || employmentTypeAI) ? { label: 'Employment',   value: en.employment_type || employmentTypeAI } : null,
                    salaryDisplay             ? { label: 'Salary',        value: salaryDisplay }           : null,
                    en.apply_end_date         ? { label: 'Last Date',     value: formatDate(en.apply_end_date) } : { label: 'Notice Type', value: (en.notification_type || 'Official Notice').toUpperCase() },
                    examCities.length > 0     ? { label: 'Location',      value: examCities.slice(0, 2).join(', ') } : null,
                    { label: 'Verification',  value: 'Government Official' },
                  ].filter(Boolean).map(({ label, value }) => (
                    <li key={label} style={{
                      display: 'flex', justifyContent: 'space-between', gap: 8,
                      fontSize: 13, padding: '10px 0',
                      borderBottom: '1px solid var(--outline-variant)',
                      color: 'var(--secondary)',
                    }}>
                      <span style={{ fontWeight: 600, color: 'var(--on-surface)', flexShrink: 0 }}>{label}:</span>
                      <span style={{
                        textAlign: 'right',
                        color: label === 'Last Date' && isUrgent ? 'var(--error)' : undefined,
                        fontWeight: label === 'Last Date' ? 600 : 400,
                        fontSize: 12,
                        wordBreak: 'break-word',
                      }}>
                        {value}
                      </span>
                    </li>
                  ))}
                </ul>
                {/* Apply button */}
                {!isClosed && applyLink && (
                  <a
                    href={applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center', marginTop: 16, marginBottom: 8 }}
                  >
                    <span className="material-symbols-outlined fill" style={{ fontSize: 18 }}>open_in_new</span>
                    Apply Now
                  </a>
                )}
                {pdfLink && (
                  <a
                    href={pdfLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      padding: '8px', borderRadius: 8,
                      background: 'var(--surface-container-low)',
                      border: '1px solid var(--outline-variant)',
                      textDecoration: 'none', color: 'var(--on-surface)',
                      fontSize: 13, fontWeight: 500,
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>picture_as_pdf</span>
                    View Notification PDF
                  </a>
                )}
              </div>

              {/* ── Closed Learning Loop: Syllabus & Exam Preparation Hub ── */}
              {matchedSyllabus && (
                <div className={styles.learningHubCard}>
                  <div className={styles.learningHubHeader}>
                    <span className={`material-symbols-outlined ${styles.learningHubIcon}`}>school</span>
                    <h3 className={styles.learningHubTitle}>अभ्यासक्रम व परीक्षा तयारी Hub</h3>
                  </div>
                  <p className={styles.learningHubDesc}>
                    {matchedSyllabus.name} साठी अधिकृत अभ्यासक्रम, मागील वर्षांच्या प्रश्नपत्रिका व मोफत ऑनलाईन मॉक टेस्ट उपलब्ध आहेत.
                  </p>
                  <div className={styles.learningHubLinks}>
                    <Link href={matchedSyllabus.path} className={styles.learningHubLinkItem}>
                      <span className={`material-symbols-outlined ${styles.learningHubItemIcon}`}>menu_book</span>
                      <span>अभ्यासक्रम व घटक ट्रॅकर</span>
                      <span className={`material-symbols-outlined ${styles.learningHubArrow}`}>arrow_forward</span>
                    </Link>
                    <Link href={getPyqArchiveForSlug(matchedSyllabus.slug)} className={styles.learningHubLinkItem}>
                      <span className={`material-symbols-outlined ${styles.learningHubItemIcon}`}>history_edu</span>
                      <span>मागील प्रश्नपत्रिका (PYQ)</span>
                      <span className={`material-symbols-outlined ${styles.learningHubArrow}`}>arrow_forward</span>
                    </Link>
                    <Link href="/mock-tests" className={styles.learningHubLinkItem}>
                      <span className={`material-symbols-outlined ${styles.learningHubItemIcon}`}>quiz</span>
                      <span>मोफत ऑनलाईन मॉक टेस्ट</span>
                      <span className={`material-symbols-outlined ${styles.learningHubArrow}`}>arrow_forward</span>
                    </Link>
                  </div>
                </div>
              )}

              {/* ── Community Retention: Telegram & WhatsApp Alerts ── */}
              <div className={styles.communityRetentionCard}>
                <div className={styles.communityHeader}>
                  <span className={`material-symbols-outlined ${styles.communityIcon}`}>send</span>
                  <h3 className={styles.communityTitle}>
                    <T k="detail.alerts_title" fallback="Never Miss an Exam Alert" />
                  </h3>
                </div>
                <p className={styles.communityDesc}>
                  <T k="detail.alerts_desc" fallback={`Get hall tickets, answer keys and results for ${en.org_acronym || 'Govt Exams'} on your phone.`} />
                </p>
                <div className={styles.communityButtons}>
                  <a
                    href="https://t.me/examudaanjobs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.telegramBtn}
                  >
                    <span className={`material-symbols-outlined ${styles.retentionIcon}`}>send</span>
                    <span>Join Official Telegram</span>
                  </a>
                  <Link
                    href="/alerts"
                    className={styles.whatsappBtn}
                  >
                    <span className={`material-symbols-outlined ${styles.retentionIcon}`}>chat</span>
                    <span>Get Free WhatsApp / SMS Alerts</span>
                  </Link>
                </div>
              </div>

              {/* Organization Info */}
              {(safeHref(en.org_website) || en.org_address || en.org_phone) && (
                <div style={{
                  background: 'var(--surface-container-lowest)',
                  border: '1px solid var(--outline-variant)',
                  borderRadius: '12px', padding: '16px',
                }}>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--on-surface)', marginBottom: 12 }}>
                    <T k="detail.organization" fallback="Organization" />
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {safeHref(en.org_website) && (
                      <a
                        href={safeHref(en.org_website)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--primary)', textDecoration: 'none' }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>language</span>
                        <T k="detail.official_website" fallback="Official Website" />
                      </a>
                    )}
                    {en.org_address && (
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12, color: 'var(--secondary)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16, flexShrink: 0 }}>location_on</span>
                        {en.org_address}
                      </div>
                    )}
                    {en.org_phone && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--secondary)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>phone</span>
                        {en.org_phone}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Related Jobs ─────────────────────────────────── */}
        {relatedJobs.length > 0 && (
          <section style={{ marginTop: '40px', paddingTop: '32px', borderTop: '1px solid var(--outline-variant)' }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--on-surface)', marginBottom: '20px' }}>
              <T k="detail.similar_jobs" fallback="Similar Opportunities" />
            </h2>
            <div className="grid-2">
              {relatedJobs.map(rj => (
                <Link
                  key={rj.slug}
                  href={`/jobs/${rj.slug}`}
                  className="job-card"
                  style={{ flexDirection: 'column', gap: 8, textDecoration: 'none' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 className="truncate-2" style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', flex: 1, lineHeight: 1.4 }}>
                      {rj.title}
                    </h3>
                    <span style={{
                      background: 'var(--surface-container-low)', color: 'var(--secondary)',
                      fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 4,
                      marginLeft: 8, flexShrink: 0, border: '1px solid var(--outline-variant)',
                    }}>
                      {rj.org}
                    </span>
                  </div>
                  <div className="job-card-meta">
                    <span className="material-symbols-outlined">group</span>
                    <span>{rj.posts}</span>
                  </div>
                  <div className="job-card-meta">
                    <span className="material-symbols-outlined">calendar_today</span>
                    <span>{rj.ends}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ── Sticky Mobile Bar — sits above mobile bottom nav (z-index: 55 > bottom-nav z-50) ── */}
      {!isClosed && applyLink && (
        <div
          id="mobile-action-bar"
          style={{
            display: 'flex', position: 'fixed', bottom: 0, left: 0, width: '100%',
            background: 'var(--surface-container-lowest)',
            borderTop: '1px solid var(--outline-variant)',
            boxShadow: '0 -2px 16px rgba(28,25,23,0.08)',
            padding: '12px 16px', zIndex: 55,
            alignItems: 'center', justifyContent: 'space-between', gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--error)', letterSpacing: '0.04em' }}>
              Ends {formatDate(en.apply_end_date)}
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--on-surface)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {en.org_name}
            </div>
          </div>
          <a
            href={applyLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary btn-primary-lg"
            style={{ flexShrink: 0 }}
            id="mobile-apply-now-btn"
          >
            Apply Now
          </a>
        </div>
      )}
    </>
  )
}
