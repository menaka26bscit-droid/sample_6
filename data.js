/* =========================================================
   Eduvia — Benefits Catalog, Default Profile & Seed Data
   ========================================================= */

window.EDUVIA_DATA = {
  categories: [
    { id: "all", label: "All Benefits" },
    { id: "scholarships", label: "Scholarships" },
    { id: "financial", label: "Financial Assistance" },
    { id: "education", label: "Educational Support" },
    { id: "grants", label: "Grants & Aid" },
    { id: "tech", label: "Tech & Software" },
    { id: "transit", label: "Transit" },
    { id: "housing", label: "Housing & Meals" },
    { id: "health", label: "Health & Wellness" },
    { id: "career", label: "Career & Study" }
  ],

  supportPillars: [
    {
      id: "scholarships",
      title: "Scholarships",
      tone: "violet",
      icon: "award",
      stat: "Up to $2,500 / yr",
      summary: "Merit, leadership, STEM, and first-generation awards that never need to be repaid.",
      cta: "Explore Scholarships"
    },
    {
      id: "financial",
      title: "Financial Assistance",
      tone: "green",
      icon: "wallet",
      stat: "Up to $3,000 support",
      summary: "Need-based grants, emergency housing bridges, textbook aid, and tuition payment relief.",
      cta: "View Financial Aid"
    },
    {
      id: "education",
      title: "Educational Support",
      tone: "blue",
      icon: "book",
      stat: "Free tutoring & labs",
      summary: "1-on-1 peer tutoring, writing centers, research stipends, exam prep, and software tools.",
      cta: "See Study Support"
    }
  ],

  defaultProfile: {
    name: "Maya Patel",
    email: "maya.patel@state.edu",
    school: "State University",
    major: "Computer Science",
    year: "Junior",
    studentId: "EDV-2026-88412",
    enrollment: "full-time",     // full-time | part-time
    level: "undergrad",          // undergrad | grad | vocational
    incomeTier: "moderate",      // low | moderate | standard
    housing: "off-campus",       // on-campus | off-campus | commuter
    commute: "transit",          // transit | bike | car | remote
    international: false,
    firstGen: true,
    verified: true
  },

  benefits: [
    {
      id: "ben-pell-plus",
      title: "Eduvia Opportunity Grant",
      provider: "Department of Education",
      category: "grants",
      tone: "green",
      icon: "award",
      valueAnnual: 1800,
      valueLabel: "$1,800 / year",
      deadline: "2027-01-15",
      deadlineLabel: "Jan 15, 2027",
      urgent: true,
      description: "Need-based supplemental tuition and textbook grant for eligible undergraduate and vocational students enrolled at least half-time.",
      eligibility: [
        "Enrolled in an accredited degree or certificate program",
        "Demonstrated financial need or Pell Grant eligibility",
        "Satisfactory academic progress (2.5+ GPA)"
      ],
      documents: ["Enrollment Verification Letter", "Financial Aid Award Letter"],
      steps: [
        "Confirm your enrollment status in the ID & Documents vault.",
        "Upload your most recent Financial Aid Award Letter.",
        "Submit the short application form before the priority deadline.",
        "Track approval and direct disbursement inside Applications."
      ],
      rules: { levels: ["undergrad", "vocational"], income: ["low", "moderate"], enrollment: ["full-time", "part-time"], bonusFirstGen: true }
    },
    {
      id: "ben-transit-pass",
      title: "Metro Student U-Pass",
      provider: "Regional Transit Authority",
      category: "transit",
      tone: "blue",
      icon: "bus",
      valueAnnual: 780,
      valueLabel: "Save $780 / year",
      deadline: "2027-01-20",
      deadlineLabel: "Jan 20, 2027",
      urgent: true,
      description: "Unlimited semester rides on city buses, light rail, and commuter shuttles at 75% off standard monthly fares.",
      eligibility: [
        "Active student ID for the current academic term",
        "Living off-campus or commuting to campus",
        "Valid campus email address (.edu)"
      ],
      documents: ["Student ID Card Copy", "Enrollment Verification Letter"],
      steps: [
        "Verify your student email and upload your Student ID card.",
        "Choose digital mobile pass or physical smart card.",
        "Activate your semester pass within 24 hours of approval."
      ],
      rules: { levels: ["undergrad", "grad", "vocational"], commute: ["transit", "bike"], housing: ["off-campus", "commuter"] }
    },
    {
      id: "ben-tech-bundle",
      title: "Campus Cloud & Dev Suite",
      provider: "EduTech Alliance",
      category: "tech",
      tone: "violet",
      icon: "laptop",
      valueAnnual: 540,
      valueLabel: "$540 / yr free",
      deadline: null,
      deadlineLabel: "Rolling",
      urgent: false,
      description: "Complimentary access to cloud hosting credits, design tools, productivity software, and AI study notebooks while enrolled.",
      eligibility: [
        "Verified university or college email address",
        "Active enrollment in any field of study",
        "Annual re-verification required each fall"
      ],
      documents: ["Student ID Card Copy"],
      steps: [
        "Use your Eduvia digital ID to verify student status.",
        "Select the software tools you need in the activation portal.",
        "Claim your annual renewal reminder in Eduvia."
      ],
      rules: { levels: ["undergrad", "grad", "vocational"], enrollment: ["full-time", "part-time"] }
    },
    {
      id: "ben-meal-voucher",
      title: "FreshStart Food Stipend",
      provider: "Campus Dining Coalition",
      category: "housing",
      tone: "amber",
      icon: "utensils",
      valueAnnual: 650,
      valueLabel: "$650 / semester",
      deadline: "2027-02-05",
      deadlineLabel: "Feb 5, 2027",
      urgent: false,
      description: "Prepaid grocery and campus dining card helping students afford nutritious meals during busy academic terms.",
      eligibility: [
        "Low or moderate household income tier",
        "No unlimited campus meal plan currently active",
        "Open to domestic and international students"
      ],
      documents: ["Financial Aid Award Letter", "Proof of Residency"],
      steps: [
        "Complete the 2-minute household food budget attestation.",
        "Attach proof of off-campus lease or aid award letter.",
        "Receive digital wallet barcode directly in Eduvia."
      ],
      rules: { income: ["low", "moderate"], housing: ["off-campus", "commuter"] }
    },
    {
      id: "ben-health-care",
      title: "Student Health & Mental Wellness Credit",
      provider: "CivicCare Health",
      category: "health",
      tone: "red",
      icon: "heart",
      valueAnnual: 420,
      valueLabel: "$420 / yr credit",
      deadline: "2027-02-18",
      deadlineLabel: "Feb 18, 2027",
      urgent: false,
      description: "Covers copays for telehealth visits, counseling sessions, preventive screenings, and discounted campus dental cleanings.",
      eligibility: [
        "Enrolled full-time or part-time at a participating school",
        "Accepted alongside most primary health insurance plans",
        "Includes 8 free confidential therapy sessions per year"
      ],
      documents: ["Enrollment Verification Letter"],
      steps: [
        "Enroll with your Eduvia student number.",
        "Choose a local or telehealth provider in the network.",
        "Credits automatically apply at check-in."
      ],
      rules: { levels: ["undergrad", "grad", "vocational"], enrollment: ["full-time", "part-time"] }
    },
    {
      id: "ben-firstgen-fellow",
      title: "First-Gen Career Launch Stipend",
      provider: "Horizon Scholars Fund",
      category: "career",
      tone: "violet",
      icon: "briefcase",
      valueAnnual: 1000,
      valueLabel: "$1,000 award",
      deadline: "2027-02-28",
      deadlineLabel: "Feb 28, 2027",
      urgent: false,
      description: "Supports unpaid internships, conference travel, certification exam fees, and professional interview attire.",
      eligibility: [
        "First-generation college student",
        "Sophomore, junior, senior, or graduate standing",
        "Confirmed internship, research role, or exam plan"
      ],
      documents: ["Enrollment Verification Letter", "Student ID Card Copy"],
      steps: [
        "Provide a brief 250-word career goal statement.",
        "Upload your enrollment verification letter.",
        "Receive funding within 10 business days of approval."
      ],
      rules: { bonusFirstGen: true, requiresFirstGen: true, levels: ["undergrad", "grad"] }
    },
    {
      id: "ben-rent-relief",
      title: "Emergency Housing Bridge Grant",
      provider: "Metro Student Relief",
      category: "housing",
      tone: "amber",
      icon: "home",
      valueAnnual: 1200,
      valueLabel: "Up to $1,200",
      deadline: null,
      deadlineLabel: "Rolling",
      urgent: false,
      description: "Short-term assistance for unexpected rent gaps, utility bills, or deposit costs so housing stress never disrupts classes.",
      eligibility: [
        "Living in off-campus rental housing",
        "Experiencing temporary financial hardship",
        "One award eligible per academic year"
      ],
      documents: ["Proof of Residency", "Financial Aid Award Letter"],
      steps: [
        "Upload your current lease or utility bill.",
        "Describe the short-term emergency amount needed.",
        "Advisor reviews urgent requests within 48 hours."
      ],
      rules: { housing: ["off-campus"], income: ["low", "moderate"] }
    },
    {
      id: "ben-laptop-loan",
      title: "Device Upgrade & Hardware Voucher",
      provider: "Digital Equity Program",
      category: "tech",
      tone: "blue",
      icon: "cpu",
      valueAnnual: 400,
      valueLabel: "$400 voucher",
      deadline: "2027-03-10",
      deadlineLabel: "Mar 10, 2027",
      urgent: false,
      description: "Discount voucher toward a new or refurbished laptop, tablet, or noise-canceling headphones from approved campus partners.",
      eligibility: [
        "Enrolled full-time in an undergraduate or vocational program",
        "Low or moderate income tier",
        "One voucher per two academic years"
      ],
      documents: ["Enrollment Verification Letter", "Financial Aid Award Letter"],
      steps: [
        "Verify income tier through your aid letter.",
        "Receive a single-use campus store voucher code.",
        "Apply at checkout online or in-store."
      ],
      rules: { income: ["low", "moderate"], enrollment: ["full-time"], levels: ["undergrad", "vocational"] }
    },
    {
      id: "ben-cert-exam",
      title: "Industry Certification Fee Waiver",
      provider: "National Skills Consortium",
      category: "career",
      tone: "green",
      icon: "certificate",
      valueAnnual: 300,
      valueLabel: "Up to $300 off",
      deadline: null,
      deadlineLabel: "Rolling",
      urgent: false,
      description: "Waives exam registration fees for AWS, CompTIA, Google Career, Project Management, and Healthcare licensing prep exams.",
      eligibility: [
        "Active student at an accredited institution",
        "Exam aligns with declared major or career track",
        "Includes free practice test bank"
      ],
      documents: ["Student ID Card Copy"],
      steps: [
        "Choose your certification track inside the portal.",
        "Verify active enrollment with your digital ID.",
        "Book your exam using the waived voucher code."
      ],
      rules: { levels: ["undergrad", "grad", "vocational"] }
    },
    {
      id: "ben-bike-share",
      title: "CityBike Annual Student Membership",
      provider: "Urban Mobility Co-op",
      category: "transit",
      tone: "green",
      icon: "bike",
      valueAnnual: 180,
      valueLabel: "Save $180 / year",
      deadline: null,
      deadlineLabel: "Rolling",
      urgent: false,
      description: "Free 45-minute rides on electric and classic city bikes across 120+ campus and downtown docking stations.",
      eligibility: [
        "Valid .edu email address",
        "18 years or older",
        "Quick safety orientation completed online"
      ],
      documents: ["Student ID Card Copy"],
      steps: [
        "Verify your student email address.",
        "Link your membership in the mobility app.",
        "Scan any station QR code to unlock."
      ],
      rules: { commute: ["bike", "transit"], housing: ["on-campus", "off-campus", "commuter"] }
    },
    {
      id: "ben-gym-wellness",
      title: "Rec & Fitness Pass Subsidy",
      provider: "Healthy Campus Initiative",
      category: "health",
      tone: "blue",
      icon: "activity",
      valueAnnual: 240,
      valueLabel: "$240 / yr subsidy",
      deadline: "2027-03-22",
      deadlineLabel: "Mar 22, 2027",
      urgent: false,
      description: "50% off off-campus gym memberships, swim passes, yoga studios, and intramural sports registration fees.",
      eligibility: [
        "Active student enrollment status",
        "Valid for partner fitness centers citywide"
      ],
      documents: ["Student ID Card Copy"],
      steps: [
        "Select your preferred partner gym or studio.",
        "Show your Eduvia digital student card at signup."
      ],
      rules: { levels: ["undergrad", "grad", "vocational"] }
    },
    {
      id: "ben-textbook-grant",
      title: "OpenTextbook & Lab Kit Stipend",
      provider: "Academic Access Trust",
      category: "grants",
      tone: "amber",
      icon: "book",
      valueAnnual: 350,
      valueLabel: "$350 / year",
      deadline: "2027-01-30",
      deadlineLabel: "Jan 30, 2027",
      urgent: true,
      description: "Reimburses required textbooks, lab manuals, graphing calculators, and course software access codes each term.",
      eligibility: [
        "Enrolled in at least 6 credit hours",
        "Receipt or syllabus listing required materials",
        "Available to both undergraduate and graduate students"
      ],
      documents: ["Enrollment Verification Letter"],
      steps: [
        "Upload your course schedule or textbook receipt.",
        "Confirm reimbursement account details.",
        "Payout issued within 7 business days."
      ],
      rules: { levels: ["undergrad", "grad", "vocational"], income: ["low", "moderate"] }
    },
    {
      id: "ben-merit-scholar",
      title: "Eduvia Merit & Leadership Scholarship",
      provider: "Future Leaders Foundation",
      category: "scholarships",
      tone: "violet",
      icon: "award",
      valueAnnual: 2500,
      valueLabel: "$2,500 / year",
      deadline: "2027-02-12",
      deadlineLabel: "Feb 12, 2027",
      urgent: true,
      description: "Non-repayable scholarship recognizing academic achievement, campus leadership, or community service across all majors.",
      eligibility: [
        "Minimum 3.0 cumulative GPA or strong project portfolio",
        "Enrolled full-time or part-time at an accredited institution",
        "One brief personal statement (300 words)"
      ],
      documents: ["Enrollment Verification Letter", "Student ID Card Copy"],
      steps: [
        "Verify your active enrollment status in Documents.",
        "Submit a short leadership or community impact essay.",
        "Awards disburse directly toward tuition or study expenses."
      ],
      rules: { levels: ["undergrad", "grad"], enrollment: ["full-time", "part-time"], bonusFirstGen: true }
    },
    {
      id: "ben-tuition-bridge",
      title: "Zero-Interest Tuition Bridge Assistance",
      provider: "Student Relief Network",
      category: "financial",
      tone: "green",
      icon: "wallet",
      valueAnnual: 1500,
      valueLabel: "Up to $3,000 relief",
      deadline: "2027-02-24",
      deadlineLabel: "Feb 24, 2027",
      urgent: false,
      description: "Flexible financial assistance covering short-term tuition balances, registration holds, and semester fee installments with zero interest.",
      eligibility: [
        "Demonstrated temporary financial need",
        "Active student standing for the current term",
        "No prior unresolved tuition assistance balance"
      ],
      documents: ["Financial Aid Award Letter", "Enrollment Verification Letter"],
      steps: [
        "Upload your current Financial Aid Award Letter.",
        "Select your tuition gap or installment schedule.",
        "Receive advisor review within 3 business days."
      ],
      rules: { levels: ["undergrad", "grad", "vocational"], income: ["low", "moderate"] }
    },
    {
      id: "ben-tutoring-support",
      title: "Academic Tutoring & Mentorship Hub",
      provider: "Campus Learning Commons",
      category: "education",
      tone: "blue",
      icon: "book",
      valueAnnual: 900,
      valueLabel: "$900 / yr value",
      deadline: null,
      deadlineLabel: "Rolling",
      urgent: false,
      description: "Unlimited access to subject-matter tutoring, writing reviews, research mentorship, study skills workshops, and exam prep sessions.",
      eligibility: [
        "Active student enrollment in any degree or certificate program",
        "Open to first-year, transfer, and graduate students"
      ],
      documents: ["Student ID Card Copy"],
      steps: [
        "Confirm your student profile and declared major.",
        "Book a 1-on-1 or small-group study session online.",
        "Receive follow-up notes and practice resources."
      ],
      rules: { levels: ["undergrad", "grad", "vocational"], enrollment: ["full-time", "part-time"] }
    }
  ],

  defaultApplications: [
    {
      id: "app-101",
      benefitId: "ben-pell-plus",
      status: "review", // draft | submitted | review | approved
      updatedAt: "Dec 26, 2026",
      ref: "EDV-49201",
      notes: "Financial aid letter uploaded. Waiting on final committee sign-off."
    },
    {
      id: "app-102",
      benefitId: "ben-transit-pass",
      status: "approved",
      updatedAt: "Dec 18, 2026",
      ref: "EDV-48119",
      notes: "Digital U-Pass ready for Spring 2027 activation."
    },
    {
      id: "app-103",
      benefitId: "ben-firstgen-fellow",
      status: "draft",
      updatedAt: "Dec 29, 2026",
      ref: "EDV-50114",
      notes: "Finish 250-word career goal paragraph before submitting."
    }
  ],

  defaultDocuments: [
    {
      id: "doc-enrollment",
      name: "Enrollment Verification Letter",
      description: "A current letter from your school confirming your enrollment status and academic term.",
      subtitle: "Spring 2027 · PDF · 412 KB",
      status: "verified",
      updatedAt: "Dec 10, 2026"
    },
    {
      id: "doc-id",
      name: "Student ID Card Copy",
      description: "A clear image of the front and back of your valid student ID card.",
      subtitle: "Front & Back · PNG · 1.1 MB",
      status: "verified",
      updatedAt: "Dec 04, 2026"
    },
    {
      id: "doc-aid",
      name: "Financial Aid Award Letter",
      description: "Your latest financial aid award notice showing grants, scholarships, and aid eligibility.",
      subtitle: "2026–2027 Academic Year",
      status: "pending",
      updatedAt: "Dec 22, 2026"
    },
    {
      id: "doc-residency",
      name: "Proof of Residency / Lease",
      description: "A current lease, utility bill, or other document that confirms your home address.",
      subtitle: "Required for housing & meal stipends",
      status: "missing",
      updatedAt: "Not uploaded"
    }
  ],

  defaultNotifications: [
    {
      id: "n-1",
      title: "Deadline approaching: Eduvia Opportunity Grant",
      body: "Priority review closes Jan 15, 2027. Your application is currently under review.",
      time: "2 hours ago",
      unread: true,
      type: "reminder",
      target: "applications"
    },
    {
      id: "n-2",
      title: "Metro Student U-Pass Approved",
      body: "Congratulations! Your Spring 2027 digital transit pass is ready in your Wallet.",
      time: "1 day ago",
      unread: true,
      type: "update",
      target: "wallet"
    },
    {
      id: "n-3",
      title: "Missing document reminder",
      body: "Upload Proof of Residency to unlock FreshStart Food Stipend and Housing Bridge Grant.",
      time: "3 days ago",
      unread: false,
      type: "reminder",
      target: "wallet"
    },
    {
      id: "n-4",
      title: "New benefit: Emergency Housing Bridge Grant",
      body: "A new housing support option is available. Review its eligibility criteria, required documents, and application steps.",
      time: "Today",
      unread: true,
      type: "new-benefit",
      target: "explore",
      benefitId: "ben-rent-relief"
    }
  ],

  faqs: [
    {
      q: "How does Eduvia calculate my eligibility match score?",
      a: "Eduvia compares your student profile—enrollment status, degree level, housing, commute type, and financial aid tier—against each benefit's published requirements. Update your answers anytime using the Eligibility Check wizard."
    },
    {
      q: "Is Eduvia free for students?",
      a: "Yes. Eduvia is completely free for all enrolled students, including 1-on-1 advisor support, document verification tracking, and deadline alerts."
    },
    {
      q: "How long does application review usually take?",
      a: "Rolling perks like software bundles and transit passes typically verify within 24–48 hours. Grants and emergency housing stipends are reviewed within 5–10 business days."
    },
    {
      q: "Are my uploaded documents private and secure?",
      a: "In this prototype, all data and document statuses are stored locally inside your browser using localStorage. No personal files leave your device."
    },
    {
      q: "Can international or part-time students apply?",
      a: "Many benefits—including the Tech & Dev Suite, Health Wellness Credit, Transit U-Pass, and FreshStart Food Stipend—are open to part-time and international students. Filter by your profile in the Eligibility Check."
    }
  ],

  defaultTickets: [
    {
      id: "t-1",
      topic: "Document Verification",
      subject: "Question about off-campus lease format",
      status: "Answered",
      createdAt: "Dec 19, 2026"
    }
  ]
};
