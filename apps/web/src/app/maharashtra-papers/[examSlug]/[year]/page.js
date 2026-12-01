import Link from 'next/link'
import { notFound } from 'next/navigation'
import { query } from '@/lib/pgdb'
import { MAHARASHTRA_EXAM_HUBS, getMaharashtraHubBySlug } from '@/lib/maharashtraExamHubsData'
import styles from '../../maharashtraPapers.module.css'

export const revalidate = 3600

export async function generateStaticParams() {
  const params = []
  for (const hub of MAHARASHTRA_EXAM_HUBS) {
    for (const y of hub.years) {
      params.push({ examSlug: hub.slug, year: String(y.year) })
    }
  }
  return params
}

export async function generateMetadata({ params }) {
  const { examSlug, year } = await params
  const hub = getMaharashtraHubBySlug(examSlug)
  const yearObj = hub?.years.find(y => String(y.year) === String(year))
  if (!hub || !yearObj) return { title: 'Maharashtra Exam Paper | ExamUdaan' }

  const title = `${hub.shortName} ${yearObj.year} Question Paper & Answer Key (प्रश्नपत्रिका व उत्तरतालिका) | ExamUdaan`
  const description = `View ${hub.titleEn} (${yearObj.year}) — ${yearObj.cycle}, ${yearObj.marks}, subject-wise weightage, official key notes & linked CBT mock test.`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `https://examudaan.in/maharashtra-papers/${hub.slug}/${yearObj.year}` },
    openGraph: {
      title,
      description,
      url: `https://examudaan.in/maharashtra-papers/${hub.slug}/${yearObj.year}`,
      siteName: 'ExamUdaan.in',
      type: 'article',
    },
  }
}

export default async function MaharashtraExamYearPage({ params }) {
  const { examSlug, year } = await params
  const hub = getMaharashtraHubBySlug(examSlug)
  const yearObj = hub?.years.find(y => String(y.year) === String(year))
  if (!hub || !yearObj) notFound()

  let yearNotices = []
  try {
    const patterns = (hub.dbKeywords || []).map(k => `%${k}%`)
    if (patterns.length > 0) {
      const rows = await query(
        `SELECT en.id, en.title, en.slug, en.notification_type, en.notification_pdf
         FROM exam_notifications en
         WHERE en.status = 'published'
           AND en.title ILIKE ANY($1)
         ORDER BY en.published_at DESC NULLS LAST, en.id DESC
         LIMIT 6`,
        [patterns]
      )
      yearNotices = Array.isArray(rows) ? rows : (rows?.rows || [])
    }
  } catch (err) {
    console.warn(`[MaharashtraYear:${hub.slug}/${year}] DB query skipped:`, err.message)
  }

  return (
    <main className={styles.pageWrapper}>
      <div className={styles.container}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumbNav}>
          <ol className={styles.breadcrumbList}>
            <li><Link href="/" className={styles.breadcrumbLink}>Home</Link></li>
            <li>/</li>
            <li><Link href="/question-papers" className={styles.breadcrumbLink}>Question Papers</Link></li>
            <li>/</li>
            <li><Link href={`/maharashtra-papers/${hub.slug}`} className={styles.breadcrumbLink}>{hub.shortName}</Link></li>
            <li>/</li>
            <li className={styles.breadcrumbCurrent}>{yearObj.year}</li>
          </ol>
        </nav>

        <section className={styles.heroCard}>
          <div className={styles.badgeRow}>
            <span className={styles.badgeTier}>{yearObj.year} Official Cycle</span>
            <span className={styles.badgeOrg}>{yearObj.marks} • {yearObj.duration}</span>
          </div>

          <h1 className={styles.heroTitle}>
            {hub.shortName} {yearObj.year} Question Paper &amp; Official Answer Key
          </h1>
          <div className={styles.heroTitleMr}>
            {hub.titleMr} ({yearObj.year}) — {yearObj.cycle}
          </div>
          <p className={styles.heroDesc}>
            {yearObj.note} Official Source: <strong>{hub.conductingBody}</strong>. Practice subject-wise PYQs and launch the linked timed CBT mock test below.
          </p>

          <div className={styles.ctaRow}>
            <Link href={`/mock-tests/${hub.mockTestSlug}`} className={styles.btnPrimary}>
              ⏱️ Start Linked CBT Mock Test
            </Link>
            <Link href={`/pyq/${hub.pyqSubjectSlug}`} className={styles.btnSecondary}>
              📝 Practice Solved PYQs
            </Link>
            <Link href={`/maharashtra-papers/${hub.slug}`} className={styles.btnSecondary}>
              ← All {hub.shortName} Years
            </Link>
          </div>
        </section>

        <section className={styles.sectionBox}>
          <h2 className={styles.sectionHeading}>
            📊 {yearObj.year} Subject-Wise Breakdown &amp; Key Topics
          </h2>
          <div className={styles.tableWrapper}>
            <table className={styles.weightageTable}>
              <thead>
                <tr>
                  <th>Subject / विषय</th>
                  <th>Questions</th>
                  <th>Marks</th>
                  <th>High-Yield Topics</th>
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

        <section className={styles.sectionBox}>
          <h2 className={styles.sectionHeading}>
            📄 Official Documents &amp; Answer Key Sources ({hub.shortName})
          </h2>
          {yearNotices.length > 0 ? (
            <div className={styles.yearList}>
              {yearNotices.map(item => (
                <div key={item.id} className={styles.paperCard}>
                  <h3 className={styles.paperCardTitle}>{item.title}</h3>
                  <div className={styles.ctaRow}>
                    <Link href={`/jobs/${item.slug || item.id}`} className={styles.btnPrimary}>
                      👁️ View Full Notice in Browser
                    </Link>
                    {item.notification_pdf && (
                      <a href={item.notification_pdf} target="_blank" rel="noopener noreferrer" className={styles.btnSecondary}>
                        📄 View Official PDF ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyNotice}>
              Official {yearObj.year} question sets and final answer keys are verified via{' '}
              <a href={hub.officialPortalUrl} target="_blank" rel="noopener noreferrer">
                {hub.officialPortalUrl}
              </a>
              . Start the linked CBT Mock Test above to practice the exact {yearObj.marks} pattern.
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
