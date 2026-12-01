// ============================================================
// lib/railwayCadresData.js — Central Source of Truth for RRB Railway Cadres
// Detailed breakdown of eligibility, 7th CPC pay, syllabus & CBT patterns
// ============================================================

export const RRB_CADRES = [
  {
    slug: 'alp',
    role: 'Assistant Loco Pilot (ALP)',
    roleMr: 'सहाय्यक लोको पायलट (CEN 01/2024)',
    cen: 'CEN 01/2024',
    shortDesc: 'Official Central Employment Notice for Assistant Loco Pilot under Ministry of Railways. High-priority technical running cadre.',
    shortDescMr: 'भारतीय रेल्वे अंतर्गत सहाय्यक लोको पायलट (ALP) पदासाठी अधिकृत भरती, सविस्तर अभ्यासक्रम, वेतनश्रेणी आणि पात्रता निकष.',
    qual: '10th + ITI / Diploma / Degree in Mechanical/Electrical/Auto Engg',
    qualDetails: [
      'Matriculation / 10th Pass + ITI from recognized institutions of NCVT/SCVT in trades: Fitter, Electrician, Instrument Mechanic, Millwright/Maintenance Mechanic, Mechanic (Radio & TV), Electronics Mechanic, Mechanic (Motor Vehicle), Wireman, Tractor Mechanic, Armature & Coil Winder, Mechanic (Diesel), Heat Engine, Turner, Machinist, Refrigeration & Air-Conditioning Mechanic.',
      'OR 3-Year Diploma in Mechanical / Electrical / Electronics / Automobile Engineering from recognized polytechnic.',
      'OR Degree in the engineering disciplines mentioned above (B.E. / B.Tech). Note: Diploma / Degree in engineering will be accepted in lieu of ITI.'
    ],
    age: '18 to 30 Years (Relaxation: OBC +3 yrs, SC/ST +5 yrs)',
    ageDetails: { min: 18, max: 30, obcMax: 33, scStMax: 35 },
    pay: 'Level 2 (₹19,900 – ₹63,200) + Running Allowance',
    payDetails: {
      payLevel: 'Level 2 (7th CPC)',
      basicPay: '₹19,900',
      approxGross: '₹38,000 – ₹48,000 / month (includes DA, HRA, Transport Allowance + Kilometre Running Allowance)',
      allowanceNote: 'Loco running staff receive lucrative kilometre allowances (KMA) which significantly increases in-hand take-home salary.'
    },
    medicalStandard: 'A-1 (Strict Fitness Standard)',
    medicalDetails: [
      'Physically fit in all respects.',
      'Distance Vision: 6/6, 6/6 without glasses with fogging test (must not accept +2D).',
      'Near Vision: Sn: 0.6, 0.6 without glasses.',
      'Must pass tests for Colour Vision, Binocular Vision, Field of Vision, and Night Vision (No Lasik surgery permitted).'
    ],
    selection: 'CBT-1, CBT-2 (Part A & B), CBAT (Aptitude Test), DV & Medical',
    selectionStages: [
      {
        stage: 'Stage 1: CBT-1 (Screening Test)',
        details: '75 Multiple Choice Questions in 60 Minutes. Minimum qualifying marks: UR/EWS 40%, OBC 30%, SC 30%, ST 25%. 1/3rd negative marking.',
        subjects: [
          { name: 'Mathematics (Number system, BODMAS, Decimals, Fractions, LCM-HCF, Ratio, Percentages, Mensuration, Time & Work, Time & Distance, SI-CI, Algebra, Geometry, Trigonometry)', qs: '20 Qs' },
          { name: 'General Intelligence & Reasoning (Analogies, Number series, Coding-Decoding, Mathematical operations, Relationships, Syllogism, Venn diagrams, Data interpretation)', qs: '25 Qs' },
          { name: 'General Science (Physics, Chemistry and Life Sciences of 10th standard CBSE level)', qs: '20 Qs' },
          { name: 'General Awareness on Current Affairs (Science & Technology, Sports, Culture, Personalities, Economics, Politics)', qs: '10 Qs' }
        ]
      },
      {
        stage: 'Stage 2: CBT-2 Part A (Merit Ranking)',
        details: '100 Questions in 90 Minutes. The marks scored in Part A will decide the shortlist for CBAT.',
        subjects: [
          { name: 'Mathematics', qs: '25 Qs' },
          { name: 'General Intelligence & Reasoning', qs: '25 Qs' },
          { name: 'Basic Science & Engineering (Engineering Drawing, Units & Measurements, Mass Weight Density, Work Power Energy, Speed & Velocity, Heat & Temperature, Basic Electricity, Levers & Simple Machines, Occupational Safety & Health, Environment Education, IT Literacy)', qs: '40 Qs' },
          { name: 'General Awareness on Current Affairs', qs: '10 Qs' }
        ]
      },
      {
        stage: 'Stage 2: CBT-2 Part B (Qualifying Trade Test)',
        details: '75 Questions in 60 Minutes. Mandatory 35% pass mark for all candidates (no reservation relaxation). Questions as per DGT syllabus for the candidate’s trade.',
        subjects: [
          { name: 'Trade Specific Technical Syllabus (Electrical / Mechanical / Automobile / Electronics / ITI trade opted)', qs: '75 Qs' }
        ]
      },
      {
        stage: 'Stage 3: Computer Based Aptitude Test (CBAT)',
        details: 'Candidate must score a minimum of 42 marks in each of the 5 test batteries. 8 times the vacancy count called. Weightage in final merit: 70% CBT-2 Part A + 30% CBAT.',
        subjects: [
          { name: 'Memory Test Battery', qs: 'Psychometric' },
          { name: 'Direction Ability Test', qs: 'Psychometric' },
          { name: 'Depth Perception Test (Brick Test)', qs: 'Psychometric' },
          { name: 'Concentration Test (Yes/No Test, Find 6 & 9)', qs: 'Psychometric' },
          { name: 'Perceptual Speed Test', qs: 'Psychometric' }
        ]
      },
      {
        stage: 'Stage 4: Document Verification & A-1 Medical Examination',
        details: 'Verification of original certificates followed by strict medical examination conducted at Railway Hospitals.'
      }
    ],
    jobQuery: 'RRB ALP',
    officialPortal: 'https://rrbapply.gov.in',
    rrbNoticeBoard: 'https://rrb.indianrailways.gov.in/mumbai',
  },
  {
    slug: 'technician',
    role: 'Technician Grade I & III',
    roleMr: 'तंत्रज्ञ श्रेणी १ व ३ (CEN 02/2024)',
    cen: 'CEN 02/2024',
    shortDesc: 'Central Employment Notice for Technician Grade I Signal (Level 5) and Technician Grade III (Level 2) across Mechanical, Electrical and S&T.',
    shortDescMr: 'रेल्वे तंत्रज्ञ श्रेणी १ (सिग्नल) व श्रेणी ३ (विविध तांत्रिक ट्रेड) पदांसाठी अधिकृत भरती, शैक्षणिक पात्रता आणि परीक्षा स्वरूप.',
    qual: 'B.Sc / Engineering (Gr-I) or 10th + ITI / CCAA (Gr-III)',
    qualDetails: [
      'Technician Grade-I Signal: Bachelor of Science in Physics / Electronics / Computer Science / Information Technology / Instrumentation from a recognized University OR 3-Year Diploma / B.E. / B.Tech in these streams.',
      'Technician Grade-III (Fitter, Welder, Blacksmith, Electrician, Carriage & Wagon, Diesel Electrical/Mechanical, Track Machine, Telecommunication): Matriculation / 10th Pass + ITI (NCVT/SCVT) in respective trade OR Course Completed Act Apprentices (CCAA).'
    ],
    age: '18 to 33 / 36 Years (Grade-I: 18-36 yrs, Grade-III: 18-33 yrs)',
    ageDetails: { min: 18, max: 36, obcMax: 39, scStMax: 41 },
    pay: 'Level 5 (₹29,200) / Level 2 (₹19,900)',
    payDetails: {
      payLevel: 'Level 5 (Grade-I) & Level 2 (Grade-III)',
      basicPay: '₹29,200 (Gr-I) / ₹19,900 (Gr-III)',
      approxGross: '₹46,000 – ₹54,000 (Gr-I) / ₹32,000 – ₹38,000 (Gr-III) including DA, HRA, Transport Allowance',
      allowanceNote: 'Overtime and workshop allowances applicable based on railway zone postings.'
    },
    medicalStandard: 'B-1 / B-2 / C-1 depending on technical cadre',
    medicalDetails: [
      'Physically fit in designated medical category.',
      'Grade-I Signal: Medical standard B-1 (Distant Vision: 6/9, 6/12 with or without glasses, Near Vision: Sn: 0.6, 0.6 with or without glasses).',
      'Workshop trades: B-2 or C-1 standard.'
    ],
    selection: 'Computer-Based Test (CBT), Document Verification & Medical',
    selectionStages: [
      {
        stage: 'Computer-Based Test (CBT)',
        details: '100 Multiple Choice Questions in 90 Minutes. 1/3rd negative marking. Normalized score used for preparation of merit list.',
        subjects: [
          { name: 'General Awareness (Current events, Sports, History, Economics, Politics)', qs: '10 Qs' },
          { name: 'General Intelligence & Reasoning (Analogies, Coding-Decoding, Venn diagrams, Jumbling)', qs: '15 Qs' },
          { name: 'Basics of Computers & Applications (Architecture, OS, MS Office, Networks, Web)', qs: '20 Qs' },
          { name: 'Mathematics (Number system, Rational-Irrational, Quadratic equations, Trigonometry, Statistics)', qs: '20 Qs' },
          { name: 'Basic Science & Engineering (Electronic components, Semiconductors, Digital electronics, Circuits, Electromagnetism)', qs: '35 Qs' }
        ]
      },
      {
        stage: 'Document Verification (DV) & Medical Fitness Exam',
        details: 'Candidates shortlisted equal to number of vacancies based on CBT merit.'
      }
    ],
    jobQuery: 'Technician',
    officialPortal: 'https://rrbapply.gov.in',
    rrbNoticeBoard: 'https://rrb.indianrailways.gov.in/mumbai',
  },
  {
    slug: 'junior-engineer',
    role: 'Junior Engineer (JE / DMS / CMA)',
    roleMr: 'कनिष्ठ अभियंता (CEN 03/2024)',
    cen: 'CEN 03/2024',
    shortDesc: 'Recruitment for Junior Engineer (Civil, Mechanical, Electrical, S&T), Depot Material Superintendent (DMS), and Chemical & Metallurgical Assistant (CMA).',
    shortDescMr: 'भारतीय रेल्वे कनिष्ठ अभियंता (स्थापत्य, यांत्रिकी, विद्युत, सिग्नल), डेपो मटेरियल अधीक्षक व सीएमए पदांची भरती.',
    qual: 'Diploma / Degree in Civil, Mech, Electrical, Electronics Engg',
    qualDetails: [
      'Junior Engineer: 3-Year Diploma in Civil, Mechanical, Production, Automobile, Electrical, Electronics, Instrumentation, Computer Engineering OR B.E. / B.Tech from recognized university.',
      'Depot Material Superintendent (DMS): Diploma / Degree in any engineering discipline.',
      'Chemical & Metallurgical Assistant (CMA): 45% marks in B.Sc with Chemistry and Physics.'
    ],
    age: '18 to 33 Years (OBC: 36, SC/ST: 38)',
    ageDetails: { min: 18, max: 33, obcMax: 36, scStMax: 38 },
    pay: 'Level 6 (₹35,400 – ₹1,12,400)',
    payDetails: {
      payLevel: 'Level 6 (7th CPC Group C Technical)',
      basicPay: '₹35,400',
      approxGross: '₹56,000 – ₹65,000 / month (Metro X cities: ₹62,000+ with 30% HRA, DA, TA)',
      allowanceNote: 'Gazetted promotion path available to Assistant Divisional Engineer (ADEN/AEE/AME) via LDCE exams.'
    },
    medicalStandard: 'A-3 / B-1 / B-2 based on branch',
    medicalDetails: [
      'A-3: Distant Vision 6/9, 6/9 with or without glasses.',
      'B-1: Distant Vision 6/9, 6/12 with or without glasses.',
      'Physical fitness in field conditions, railway tracks, and operational substations.'
    ],
    selection: 'CBT Stage-1, CBT Stage-2, DV & Medical Exam',
    selectionStages: [
      {
        stage: 'CBT Stage-1 (Screening Test)',
        details: '100 Questions in 90 Minutes. Qualifying screening examination for CBT-2.',
        subjects: [
          { name: 'Mathematics (Algebra, Geometry, Trigonometry, Calculus, Probability)', qs: '30 Qs' },
          { name: 'General Intelligence & Reasoning (Puzzles, Analytical reasoning, Data sufficiency)', qs: '25 Qs' },
          { name: 'General Awareness (Current affairs, Geography, Indian Constitution, Economy)', qs: '15 Qs' },
          { name: 'General Science (Physics, Chemistry, Life Sciences up to 10th CBSE)', qs: '30 Qs' }
        ]
      },
      {
        stage: 'CBT Stage-2 (Technical Specialization)',
        details: '150 Questions in 120 Minutes. Final merit based 100% on CBT-2 normalized score.',
        subjects: [
          { name: 'General Awareness', qs: '15 Qs' },
          { name: 'Physics & Chemistry (10+2 standard)', qs: '15 Qs' },
          { name: 'Basics of Computers and Applications', qs: '10 Qs' },
          { name: 'Basics of Environment and Pollution Control', qs: '10 Qs' },
          { name: 'Technical Abilities (Civil / Mechanical / Electrical / Electronics / CS engineering domain)', qs: '100 Qs' }
        ]
      },
      {
        stage: 'Document Verification & Medical Fitness',
        details: 'Verification of engineering degrees, polytechnic diplomas, and category certificates.'
      }
    ],
    jobQuery: 'Junior Engineer',
    officialPortal: 'https://rrbapply.gov.in',
    rrbNoticeBoard: 'https://rrb.indianrailways.gov.in/mumbai',
  },
  {
    slug: 'ntpc',
    role: 'NTPC (Graduate & Under Graduate)',
    roleMr: 'एनटीपीसी नॉन-टेक्निकल (CEN 05/2024)',
    cen: 'CEN 05/2024',
    shortDesc: 'Non-Technical Popular Categories: Station Master, Goods Train Manager, Senior Clerk, Junior Accounts Assistant, Commercial Clerk, and Trains Clerk.',
    shortDescMr: 'रेल्वे स्टेशन मास्टर, गुड्स गार्ड (ट्रेन मॅनेजर), मुख्य लिपिक, टंकलेखक आणि तिकीट कारकून पदांसाठी महाभरती.',
    qual: '12th Pass (Undergrad) or Any Bachelor Degree (Grad)',
    qualDetails: [
      'Undergraduate Level Posts (Accounts Clerk Typist, Junior Clerk Typist, Trains Clerk, Commercial cum Ticket Clerk): 12th (+2 Stage) or its equivalent examination with not less than 50% marks in aggregate.',
      'Graduate Level Posts (Station Master, Goods Train Manager, Senior Commercial cum Ticket Supervisor, Senior Clerk cum Typist, Junior Account Assistant cum Typist): Degree from a recognized University or its equivalent.'
    ],
    age: '18 to 33 / 36 Years',
    ageDetails: { min: 18, max: 36, obcMax: 39, scStMax: 41 },
    pay: 'Level 2 to Level 6 (₹19,900 – ₹35,400)',
    payDetails: {
      payLevel: 'Level 2, Level 3, Level 5, and Level 6 (7th CPC)',
      basicPay: '₹19,900 – ₹35,400',
      approxGross: 'Level 2: ₹32,000 / Level 5: ₹48,000 / Level 6 (Station Master): ₹58,000 – ₹68,000 + Night Duty & Running Allowance',
      allowanceNote: 'Station Masters and Goods Guards receive mileage, night shift, and station operation allowances.'
    },
    medicalStandard: 'A-2 (Station Master / Goods Guard) to C-2 (Office Clerk)',
    medicalDetails: [
      'Station Master & Goods Train Manager: A-2 Medical (Distance Vision: 6/9, 6/9 without glasses, no fogging, colour vision mandatory).',
      'Clerk & Typist: C-2 Medical Standard (Normal physical fitness with glasses permitted).'
    ],
    selection: 'CBT-1, CBT-2, Typing / CBAT Test, DV & Medical',
    selectionStages: [
      {
        stage: 'CBT Stage-1 (Common Screening)',
        details: '100 Questions in 90 Minutes. Qualifying examination for shortlisting to CBT-2 (15 times vacancy ratio).',
        subjects: [
          { name: 'General Awareness (History, Polity, Geography, Current Events, Science)', qs: '40 Qs' },
          { name: 'Mathematics (Arithmetic, Algebra, Geometry, Mensuration)', qs: '30 Qs' },
          { name: 'General Intelligence & Reasoning (Puzzles, Blood relations, Syllogism)', qs: '30 Qs' }
        ]
      },
      {
        stage: 'CBT Stage-2 (Level Specific)',
        details: '120 Questions in 90 Minutes. Separate CBT-2 conducted for each Pay Level (Level 2, 3, 5, 6). Final merit is derived from CBT-2.',
        subjects: [
          { name: 'General Awareness', qs: '50 Qs' },
          { name: 'Mathematics', qs: '35 Qs' },
          { name: 'General Intelligence & Reasoning', qs: '35 Qs' }
        ]
      },
      {
        stage: 'Skill Test: CBAT or Typing Test',
        details: 'CBAT for Station Master (Aptitude Test). English Typing (30 wpm) or Hindi Typing (25 wpm) on computer for Typist posts.'
      },
      {
        stage: 'Document Verification & Medical Examination',
        details: '1:1 ratio call for verified document scrutinization.'
      }
    ],
    jobQuery: 'NTPC',
    officialPortal: 'https://rrbapply.gov.in',
    rrbNoticeBoard: 'https://rrb.indianrailways.gov.in/mumbai',
  },
  {
    slug: 'group-d',
    role: 'Railway Group D (Track Maintainer / Pointsman)',
    roleMr: 'रेल्वे गट ड भरती (Level-1)',
    cen: 'Level-1 Notification',
    shortDesc: 'Level-1 operational recruitment for Track Maintainer Grade IV, Pointsman, Helper (Mechanical, Electrical, S&T) and Assistant Workshop.',
    shortDescMr: 'भारतीय रेल्वे गट ड भरती — ट्रॅक मेंटेनर, पॉईंट्समन, सहाय्यक व कार्यशाळा कर्मचारी भरती तपशील.',
    qual: '10th Pass or 10th + ITI (NCVT/SCVT)',
    qualDetails: [
      '10th pass (OR) ITI from institutions recognized by NCVT/SCVT (or equivalent) OR National Apprenticeship Certificate (NAC) granted by NCVT.'
    ],
    age: '18 to 33 Years (OBC: 36, SC/ST: 38)',
    ageDetails: { min: 18, max: 33, obcMax: 36, scStMax: 38 },
    pay: 'Level 1 (₹18,000 – ₹56,900)',
    payDetails: {
      payLevel: 'Level 1 (7th CPC Group D / Trackman)',
      basicPay: '₹18,000',
      approxGross: '₹28,000 – ₹34,000 / month (Basic + DA + HRA + Risk & Hardship Allowance ₹2,700 for Trackmen)',
      allowanceNote: 'Track Maintainers receive monthly Risk and Hardship allowances.'
    },
    medicalStandard: 'A-2 / B-1 / C-1 depending on posting',
    medicalDetails: [
      'Pointsman & Track Maintainer require high physical endurance and colour vision compliance.',
      'Must pass physical fitness evaluation without chronic medical ailments.'
    ],
    selection: 'CBT, Physical Efficiency Test (PET), DV & Medical',
    selectionStages: [
      {
        stage: 'Computer-Based Test (CBT)',
        details: '100 Questions in 90 Minutes. 1/3rd negative marking.',
        subjects: [
          { name: 'General Science (10th standard Physics, Chemistry, Life Sciences)', qs: '25 Qs' },
          { name: 'Mathematics (Number System, Percentages, Time-Work, Geometry)', qs: '25 Qs' },
          { name: 'General Intelligence and Reasoning', qs: '30 Qs' },
          { name: 'General Awareness and Current Affairs', qs: '20 Qs' }
        ]
      },
      {
        stage: 'Physical Efficiency Test (PET)',
        details: 'Male Candidates: Should be able to lift and carry 35 kg of weight for 100 metres in 2 minutes without putting down + Run 1000 metres in 4 min 15 sec in one chance. Female Candidates: Lift and carry 20 kg for 100 metres in 2 min + Run 1000 metres in 5 min 40 sec.'
      },
      {
        stage: 'Document Verification & Final Medical Exam',
        details: 'Authenticity verification of educational and caste certificates.'
      }
    ],
    jobQuery: 'Group D',
    officialPortal: 'https://rrbapply.gov.in',
    rrbNoticeBoard: 'https://rrb.indianrailways.gov.in/mumbai',
  },
  {
    slug: 'rpf',
    role: 'RPF Sub-Inspector & Constable',
    roleMr: 'रेल्वे संरक्षण दल (RPF SI & Constable)',
    cen: 'RPF 01/2024 & 02/2024',
    shortDesc: 'Railway Protection Force & RPSF uniformed service recruitment for Constable (Executive) and Sub-Inspector posts.',
    shortDescMr: 'रेल्वे सुरक्षा दल (RPF) कॉन्स्टेबल व पोलीस उपनिरीक्षक (SI) पदांची अधिकृत भरती व शारीरिक चाचणी.',
    qual: '10th Pass (Constable) / Any Degree (Sub-Inspector)',
    qualDetails: [
      'Constable (Executive): 10th Pass / Matriculation from a recognized board.',
      'Sub-Inspector (Executive): Graduate Degree in any discipline from a recognized University.'
    ],
    age: '18 to 28 Years (Relaxations: OBC +3 yrs, SC/ST +5 yrs)',
    ageDetails: { min: 18, max: 28, obcMax: 31, scStMax: 33 },
    pay: 'Level 3 (₹21,700) / Level 6 (₹35,400)',
    payDetails: {
      payLevel: 'Level 3 (Constable) & Level 6 (Sub-Inspector)',
      basicPay: '₹21,700 (Constable) / ₹35,400 (SI)',
      approxGross: 'Constable: ₹36,000 – ₹42,000 / SI: ₹58,000 – ₹68,000 per month with uniform and ration allowances',
      allowanceNote: 'Includes Uniform Maintenance Allowance, Ration Money, and Special Duty Allowance.'
    },
    medicalStandard: 'B-1 Uniformed Force Standard',
    medicalDetails: [
      'Constable & SI: Distant Vision 6/9, 6/12 with or without glasses.',
      'Must have sound physical and mental health. Knock knees, flat foot, squint in eyes, colour blindness disqualify candidates.'
    ],
    selection: 'CBT, Physical Measurement & PET, DV',
    selectionStages: [
      {
        stage: 'Computer-Based Test (CBT)',
        details: '120 Questions in 90 Minutes. 1/3rd negative marking.',
        subjects: [
          { name: 'General Awareness (Indian History, Art & Culture, Geography, Economics, General Polity, Indian Constitution, Sports, General Science)', qs: '50 Qs' },
          { name: 'Arithmetic (Number systems, Whole numbers, Decimals, Fractions, Percentages, Ratio-Proportion, Averages, Interest, Profit-Loss, Tables & Graphs, Time-Distance)', qs: '35 Qs' },
          { name: 'General Intelligence & Reasoning (Analogies, Spatial visualization, Spatial orientation, Visual memory, Discriminating observation, Relationship concepts, Arithmetical reasoning)', qs: '35 Qs' }
        ]
      },
      {
        stage: 'Physical Efficiency Test (PET) & Measurement Test (PMT)',
        details: 'Constable Male: 1600m run in 5 min 45 sec, Long Jump: 14 ft, High Jump: 4 ft. Constable Female: 800m run in 3 min 40 sec, Long Jump: 9 ft, High Jump: 3 ft. SI Male: 1600m in 6 min 30 sec, Long Jump: 12 ft, High Jump: 3 ft 9 in.'
      },
      {
        stage: 'Document Verification',
        details: 'Final merit list based on CBT marks subject to clearing PET/PMT.'
      }
    ],
    jobQuery: 'RPF',
    officialPortal: 'https://rrbapply.gov.in',
    rrbNoticeBoard: 'https://rrb.indianrailways.gov.in/mumbai',
  }
]

export function getRailwayCadre(slug) {
  if (!slug) return null
  const clean = slug.toLowerCase().trim()
  return RRB_CADRES.find(c => c.slug === clean) || null
}

export function getAllRailwayCadres() {
  return RRB_CADRES
}

