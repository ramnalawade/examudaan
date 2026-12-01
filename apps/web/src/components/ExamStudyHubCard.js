// ============================================================
// components/ExamStudyHubCard.js — Universal Study Hub Callout
// ExamUdaan | Guides users to next study actions (PYQ, Mocks, Syllabus, Cutoffs)
// Zero Inline Styles — Multi-Device Verified
// ============================================================

import React from 'react'
import Link from 'next/link'
import { getSyllabusForJob, getPyqArchiveForSlug } from '@/lib/syllabusData'
import styles from './ExamStudyHubCard.module.css'

export default function ExamStudyHubCard({
  examTitle = '',
  orgAcronym = '',
  examSlug = '',
  sourceType = 'admit_card',
}) {
  const matchedSyllabus = getSyllabusForJob({
    title: examTitle,
    org_acronym: orgAcronym,
  })

  const pyqArchiveUrl = getPyqArchiveForSlug(examSlug || orgAcronym)
  const syllabusUrl = matchedSyllabus?.path || '/syllabus'

  const CONFIG = {
    admit_card: {
      icon: 'school',
      title: '🎯 परीक्षा पूर्व तयारी केंद्र (Exam Day Revision Hub)',
      subtitle:
        'प्रवेशपत्र डाउनलोड केल्यानंतर आता वेळ आहे अंतिम सरावाची! खालील अधिकृत संसाधनांचा वापर करा:',
      mockText: 'वेळेचे नियोजन करण्यासाठी ऑनलाईन CBT मॉक टेस्ट सोडवा',
      pyqText: 'मागील वर्षांच्या मूळ प्रश्नपत्रिका व अधिकृत उत्तरतालिका पहा',
      syllabusText: 'परीक्षेचे स्वरूप, गुणविभागणी व घटकनिहाय अभ्यासक्रम तपासा',
      cutoffText: 'मागील वर्षांचे कटऑफ गुण तपासून सुरक्षित गुणांचे लक्ष्य ठेवा',
    },
    answer_key: {
      icon: 'calculate',
      title: '📊 उत्तरतालिकेनंतर काय? (Score & Cutoff Hub)',
      subtitle:
        'उत्तरपत्रिका तपासल्यानंतर तुमचे संभाव्य गुण, कटऑफ आणि पुढील टप्प्याची तयारी सुरू करा:',
      mockText: 'संभाव्य गुणांची पडताळणी व निगेटिव्ह मार्किंग मोजा',
      pyqText: 'अधिकृत प्रश्नसंच व सविस्तर स्पष्टीकरणांसह उकल पहा',
      syllabusText: 'मुख्य परीक्षा किंवा पुढील टप्प्याचा अभ्यासक्रम पहा',
      cutoffText: 'मागील वर्षांचे अधिकृत संवर्गनिहाय कटऑफ तपासा',
    },
    result: {
      icon: 'emoji_events',
      title: '🏆 निकाल विश्लेषण व पुढील टप्पा (Next Career Steps)',
      subtitle:
        'निकालाचे विश्लेषण, कटऑफ अंदाज आणि पुढील भरती परीक्षांची तयारी येथून करा:',
      mockText: 'आगामी परीक्षांसाठी मोफत ऑनलाईन सराव परीक्षा द्या',
      pyqText: 'नव्या पॅटर्ननुसार मागील वर्षांच्या प्रश्नपत्रिका सोडवा',
      syllabusText: 'पुढील मुख्य परीक्षा अथवा मुलाखतीचा अभ्यासक्रम तपासा',
      cutoffText: 'अंतिम गुणवत्ता यादी व संवर्गनिहाय कटऑफ गुण पहा',
    },
  }

  const currentCfg = CONFIG[sourceType] || CONFIG.admit_card

  return (
    <div className={styles.hubContainer} id="exam-study-hub-callout">
      <div className={styles.hubHeader}>
        <div className={styles.hubHeaderIcon}>
          <span className="material-symbols-outlined">{currentCfg.icon}</span>
        </div>
        <div className={styles.hubHeaderContent}>
          <h2 className={styles.hubTitle}>{currentCfg.title}</h2>
          <p className={styles.hubSubtitle}>{currentCfg.subtitle}</p>
        </div>
      </div>

      <div className={styles.hubGrid}>
        {/* Card 1: CBT Mock Tests */}
        <Link href="/mock-tests" className={styles.hubCard}>
          <div className={styles.cardTop}>
            <span className={`material-symbols-outlined ${styles.cardIcon}`}>timer</span>
            <div className={styles.cardText}>
              <h3 className={styles.cardTitle}>⏱️ Timed CBT Mock Tests</h3>
              <p className={styles.cardDesc}>{currentCfg.mockText}</p>
            </div>
          </div>
          <span className={styles.cardAction}>
            <span>सराव मॉक टेस्ट द्या (Start Mock)</span>
            <span className={`material-symbols-outlined ${styles.cardActionIcon}`}>arrow_forward</span>
          </span>
        </Link>

        {/* Card 2: Official PYQs */}
        <Link href={pyqArchiveUrl} className={styles.hubCard}>
          <div className={styles.cardTop}>
            <span className={`material-symbols-outlined ${styles.cardIcon}`}>description</span>
            <div className={styles.cardText}>
              <h3 className={styles.cardTitle}>📄 Official PYQ Papers &amp; Solutions</h3>
              <p className={styles.cardDesc}>{currentCfg.pyqText}</p>
            </div>
          </div>
          <span className={styles.cardAction}>
            <span>प्रश्नपत्रिका पहा (View PYQs)</span>
            <span className={`material-symbols-outlined ${styles.cardActionIcon}`}>arrow_forward</span>
          </span>
        </Link>

        {/* Card 3: Syllabus Tracker */}
        <Link href={syllabusUrl} className={styles.hubCard}>
          <div className={styles.cardTop}>
            <span className={`material-symbols-outlined ${styles.cardIcon}`}>menu_book</span>
            <div className={styles.cardText}>
              <h3 className={styles.cardTitle}>📋 Official Syllabus Tracker</h3>
              <p className={styles.cardDesc}>{currentCfg.syllabusText}</p>
            </div>
          </div>
          <span className={styles.cardAction}>
            <span>अभ्यासक्रम तपासा (Check Syllabus)</span>
            <span className={`material-symbols-outlined ${styles.cardActionIcon}`}>arrow_forward</span>
          </span>
        </Link>

        {/* Card 4: Cutoff Analysis */}
        <Link href="/cutoffs" className={styles.hubCard}>
          <div className={styles.cardTop}>
            <span className={`material-symbols-outlined ${styles.cardIcon}`}>analytics</span>
            <div className={styles.cardText}>
              <h3 className={styles.cardTitle}>📈 Official Cutoff Trends</h3>
              <p className={styles.cardDesc}>{currentCfg.cutoffText}</p>
            </div>
          </div>
          <span className={styles.cardAction}>
            <span>कटऑफ विश्लेषण पहा (Cutoffs)</span>
            <span className={`material-symbols-outlined ${styles.cardActionIcon}`}>arrow_forward</span>
          </span>
        </Link>
      </div>
    </div>
  )
}
