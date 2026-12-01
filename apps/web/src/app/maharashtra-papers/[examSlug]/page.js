import Link from 'next/link'
import { notFound } from 'next/navigation'
import { query } from '@/lib/pgdb'
import { MAHARASHTRA_EXAM_HUBS, getMaharashtraHubBySlug } from '@/lib/maharashtraExamHubsData'
import styles from '../maharashtraPapers.module.css'

export const revalidate = 3600

export async function generateStaticParams() {
  return MAHARASHTRA_EXAM_HUBS.map(hub => ({ examSlug: hub.slug }))
}

export async function generateMetadata({ params }) {
  const { examSlug } = await params
  const hub = getMaharashtraHubBySlug(examSlug)
  if (!hub) return { title: 'Maharashtra Exam Papers | ExamUdaan' }

  const title = `${hub.titleEn} (${hub.shortName} प्रश्नपत्रिका) | ExamUdaan`
  return {
    title: { absolute: title },
    description: `${hub.summary} View official question papers, final answer keys & subject weightage directly in browser.`,
    alternates: { canonical: `https://examudaan.in/maharashtra-papers/${hub.slug}` },
    openGraph: {
      title,
      description: hub.summary,
      url: `https://examudaan.in/maharashtra-papers/${hub.slug}`,
      siteName: 'ExamUdaan.in',
      type: 'website',
    },
  }
}

const TYPE_TO_PATH = {
  recruitment: '/jobs',
  result: '/results',
  admit_card: '/admit-cards',
  answer_key: '/answer-keys',
  syllabus: '/schemes',
}

export default async function MaharashtraExamPaperHubPage({ params }) {
  const { examSlug } = await params
  const hub = getMaharashtraHubBySlug(examSlug)
  if (!hub) notFound()

  // Fetch matching live government notifications/PDFs from PostgreSQL
  let liveNotices = []
  try {
    const patterns = (hub.dbKeywords || []).map(k => `%${k}%`)
    if (patterns.length > 0) {
      const rows = await query(
        `SELECT en.id, en.title, en.slug, en.notification_type, en.notification_pdf, en.published_at, o.acronym
         FROM exam_notifications en
         LEFT JOIN organizations o ON o.id = en.organization_id
         WHERE en.status = 'published'
           AND (en.title ILIKE ANY($1) OR o.name ILIKE ANY($1) OR o.acronym ILIKE ANY($1))
         ORDER BY en.published_at DESC NULLS LAST, en.id DESC
         LIMIT 12`,
        [patterns]
      )
      liveNotices = Array.isArray(rows) ? rows : (rows?.rows || [])
    }
  } catch (err) {
    console.warn(`[MaharashtraHub:${hub.slug}] DB query skipped:`, err.message)
  }

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (hub.faqs || []).map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <main className={styles.pageWrapper}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className={styles.container}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumbNav}>
          <ol className={styles.breadcrumbList}>
            <li><Link href="/" className={styles.breadcrumbLink}>Home</Link></li>
            <li>/</li>
            <li><Link href="/question-papers" className={styles.breadcrumbLink}>Question Papers</Link></li>
            <li>/</li>
            <li className={styles.breadcrumbCurrent}>{hub.shortName}</li>
          </ol>
        </nav>

        <section className={styles.heroCard}>
          <div className={styles.badgeRow}>
            <span className={styles.badgeTier}>{hub.tier === 'tier-2' ? 'Maharashtra Direct & MPSC' : 'Maharashtra Special Cadre'}</span>
            <span className={styles.badgeOrg}>{hub.conductingBody}</span>
          </div>

          <h1 className={styles.heroTitle}>{hub.titleEn}</h1>
          <div className={styles.heroTitleMr}>{hub.titleMr}</div>
          <p className={styles.heroDesc}>{hub.summary}</p>

          <div className={styles.ctaRow}>
            <Link href={`/mock-tests/${hub.mockTestSlug}`} className={styles.btnPrimary}>
              ⏱️ {hub.mockTestLabel}
            </Link>
            <Link href={`/pyq/${hub.pyqSubjectSlug}`} className={styles.btnSecondary}>
              📝 Solve Topic-wise PYQs
            </Link>
            <Link href={hub.hubPath} className={styles.btnSecondary}>
              💼 Live Recruitment &amp; Notices
            </Link>
            <a href={hub.officialPortalUrl} target="_blank" rel="noopener noreferrer" className={styles.btnSecondary}>
              🌐 Official Govt Portal ↗
            </a>
          </div>
        </section>

        {/* Year-wise Paper Pages */}
        <section className={styles.sectionBox}>
          <h2 className={styles.sectionHeading}>
            📅 Year-Wise Question Papers &amp; Official Answer Keys ({hub.shortName})
          </h2>
          <div className={styles.yearList}>
            {hub.years.map(y => (
              <div key={y.year} className={styles.paperCard}>
                <div className={styles.badgeRow}>
                  <span className={styles.badgeOrg}>Exam Year: {y.year}</span>
                  <span className={styles.badgeTier}>{y.marks}</span>
                </div>
                <h3 className={styles.paperCardTitle}>
                  {hub.shortName} {y.year} Question Paper &amp; Official Answer Key — {y.cycle}
                </h3>
                <div className={styles.paperMeta}>
                  Duration: <strong>{y.duration}</strong> • {y.note}
                </div>
                <div className={styles.ctaRow}>
                  <Link href={`/maharashtra-papers/${hub.slug}/${y.year}`} className={styles.btnPrimary}>
                    📄 View {y.year} Paper, Key &amp; Analysis →
                  </Link>
                  <Link href={`/mock-tests/${hub.mockTestSlug}`} className={styles.btnSecondary}>
                    ⏱️ Timed CBT Mock
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Subject-wise Weightage */}
        <section className={styles.sectionBox}>
          <h2 className={styles.sectionHeading}>
            📊 Subject-Wise Weightage &amp; Exam Pattern ({hub.shortName})
          </h2>
          <div className={styles.tableWrapper}>
            <table className={styles.weightageTable}>
              <thead>
                <tr>
                  <th>Subject / विषय</th>
                  <th>Questions</th>
                  <th>Marks</th>
                  <th>Key Topics</th>
                </tr>
              </thead>
              <tbody>
                {hub.subjectWeightage.map((row, idx) => (
                  <tr key={idx}>
                    <td><strong>{row.subject}</strong></td>
                    <td>{row.questions}</td>
                    <td>{row.marks}</td>
                    <td>{row.topics}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Live Official Notices & PDFs */}
        <section className={styles.sectionBox}>
          <h2 className={styles.sectionHeading}>
            📢 Official {hub.shortName} Notifications, Answer Keys &amp; PDFs
          </h2>
          {liveNotices.length > 0 ? (
            <div className={styles.yearList}>
              {liveNotices.map(item => {
                const section = TYPE_TO_PATH[item.notification_type] || '/jobs'
                const detailUrl = `${section}/${item.slug || item.id}`
                return (
                  <div key={item.id} className={styles.paperCard}>
                    <div className={styles.badgeRow}>
                      <span className={styles.badgeOrg}>{item.notification_type || 'Notice'}</span>
                      {item.acronym && <span className={styles.badgeTier}>{item.acronym}</span>}
                    </div>
                    <h3 className={styles.paperCardTitle}>{item.title}</h3>
                    <div className={styles.ctaRow}>
                      <Link href={detailUrl} className={styles.btnPrimary}>
                        👁️ View Details &amp; Official Notice
                      </Link>
                      {item.notification_pdf && (
                        <a href={item.notification_pdf} target="_blank" rel="noopener noreferrer" className={styles.btnSecondary}>
                          📄 View Official PDF in Browser ↗
                        </a>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className={styles.emptyNotice}>
              Official circulars and shift PDFs for {hub.shortName} are synced from{' '}
              <a href={hub.officialPortalUrl} target="_blank" rel="noopener noreferrer">
                {hub.officialPortalUrl}
              </a>
              . Use the Year Pages above or start the linked CBT Mock Test to practice immediately.
            </div>
          )}
        </section>

        {/* FAQs */}
        <section className={styles.sectionBox}>
          <h2 className={styles.sectionHeading}>❓ Frequently Asked Questions</h2>
          <div className={styles.faqList}>
            {hub.faqs.map((f, i) => (
              <div key={i} className={styles.faqItem}>
                <h3 className={styles.faqQ}>{f.q}</h3>
                <p className={styles.faqA}>{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
