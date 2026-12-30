/* =========================================================
   Eduvia — Student Benefits Assistance Platform
   Application Logic & Interactive Views
   ========================================================= */

(() => {
  const DATA = window.EDUVIA_DATA;
  const STORAGE_KEY = "eduvia_state_v1";
  const ACCOUNTS_KEY = "eduvia_auth_accounts_v1";
  const SESSION_KEY = "eduvia_session_v1";
  const AUTH_LOCK_KEY = "eduvia_auth_lock_v1";
  const MAX_LOGIN_ATTEMPTS = 5;
  const LOCKOUT_MS = 30000;

  // Crisp inline SVG icon library
  const ICONS = {
    award: `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="M8.5 13L7 22l5-2.5L17 22l-1.5-9"/></svg>`,
    bus: `<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18v2M16 18v2"/><circle cx="8" cy="14.5" r="0.9" fill="currentColor"/><circle cx="16" cy="14.5" r="0.9" fill="currentColor"/></svg>`,
    laptop: `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`,
    utensils: `<svg viewBox="0 0 24 24"><path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M19 3c-2.2 0-4 2.5-4 6v4h4v8"/></svg>`,
    heart: `<svg viewBox="0 0 24 24"><path d="M12 20.5s-7-4.5-9-9.2C1.6 7.5 3.8 4 7.3 4c2 0 3.6 1 4.7 2.5C13.1 5 14.7 4 16.7 4c3.5 0 5.7 3.5 4.3 7.3-2 4.7-9 9.2-9 9.2z"/></svg>`,
    briefcase: `<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></svg>`,
    home: `<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20v-9.5z"/><path d="M9 21.5V13h6v8.5"/></svg>`,
    cpu: `<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>`,
    certificate: `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 9h10M7 13h6"/><circle cx="17" cy="14" r="2.5"/></svg>`,
    bike: `<svg viewBox="0 0 24 24"><circle cx="6.5" cy="16.5" r="3.5"/><circle cx="17.5" cy="16.5" r="3.5"/><path d="M6.5 16.5L10 9h4l3.5 7.5M10 9l-1-3h3"/></svg>`,
    activity: `<svg viewBox="0 0 24 24"><path d="M22 12h-4l-3 7-4-14-3 7H2"/></svg>`,
    book: `<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22.5v-17z"/><path d="M6.5 17H20"/></svg>`,
    bookmark: `<svg viewBox="0 0 24 24"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.8L6 21V4z"/></svg>`,
    search: `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
    check: `<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>`,
    checkCircle: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.8-5"/></svg>`,
    clock: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>`,
    chevronDown: `<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>`,
    file: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>`,
    upload: `<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/></svg>`,
    shield: `<svg viewBox="0 0 24 24"><path d="M12 2l7 3.2v6c0 4.8-3 8.9-7 10.8-4-1.9-7-6-7-10.8v-6L12 2z"/><path d="M9 12l2 2 4-4"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24"><path d="M12 3l1.8 4.9L18.7 9.7l-4.9 1.8L12 16.4l-1.8-4.9-4.9-1.8 4.9-1.8L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>`,
    phone: `<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.6 1.9z"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
    plus: `<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`
  };

  const VIEW_META = {
    explore: { title: "Student Benefits", subtitle: "Browse grants, discounts, transit, housing, and wellness perks" },
    eligibility: { title: "Eligibility", subtitle: "Answer 3 quick steps to personalize your student benefit matches" },
    wallet: { title: "Documents", subtitle: "Digital student benefit card and verification vault" },
    activities: { title: "Activities", subtitle: "Review updates, learning progress, and saved benefit information" },
    progress: { title: "Progress", subtitle: "Track benefit applications, completed activities, and learning progress" },
    register: { title: "Student Registration", subtitle: "Create your Eduvia account with basic academic details" },
    login: { title: "Student Sign In", subtitle: "Securely access your Eduvia benefits, documents, and progress" },
    dashboard: { title: "Student Dashboard", subtitle: "Available benefits, deadlines, and important updates" },
    applications: { title: "Applications", subtitle: "Monitor submissions, upload notes, and track approvals" },
    support: { title: "Help Center", subtitle: "FAQs, emergency aid lines, and 1-on-1 advisor requests" }
  };

  const STATUS_META = {
    draft: { label: "Draft", badge: "badge-neutral", step: 0, next: "submitted", nextLabel: "Submit Application" },
    submitted: { label: "Submitted", badge: "badge-primary", step: 1, next: "review", nextLabel: "Simulate Review" },
    review: { label: "Under Review", badge: "badge-warning", step: 2, next: "approved", nextLabel: "Simulate Approval" },
    approved: { label: "Approved", badge: "badge-success", step: 3, next: null, nextLabel: null }
  };

  const LEARNING_QUESTIONS = [
    {
      prompt: "What is a good first step before applying for a student benefit?",
      choices: ["Upload the same file to every program", "Check the benefit's eligibility requirements", "Wait until the deadline has passed"],
      answer: 1,
      explanation: "Reviewing eligibility first helps you focus on programs that fit your enrollment, study level, and other requirements."
    },
    {
      prompt: "What does an enrollment verification letter usually confirm?",
      choices: ["Your monthly rent amount", "Your class grades for every term", "Your current enrollment at a school"],
      answer: 2,
      explanation: "Schools issue enrollment verification to confirm that you are enrolled for a specific term or period."
    },
    {
      prompt: "Why should you check the required documents for each benefit?",
      choices: ["Programs can ask for different supporting documents", "Every program always needs the exact same files", "Documents are never part of an application"],
      answer: 0,
      explanation: "A program may ask for proof of enrollment, financial aid, residency, or other records, so check its own list."
    },
    {
      prompt: "What should you do when a benefit has an application deadline?",
      choices: ["Start after the deadline to avoid busy periods", "Assume every deadline is automatically extended", "Plan time to gather documents and submit before it"],
      answer: 2,
      explanation: "Starting early gives you time to request records and resolve missing information before the deadline."
    },
    {
      prompt: "How can you protect sensitive student documents?",
      choices: ["Post them publicly so an advisor can find them", "Share them only through a trusted school or program channel", "Send them to anyone who promises quick approval"],
      answer: 1,
      explanation: "Student IDs and financial records contain personal information. Use verified school or program channels and avoid public sharing."
    },
    {
      prompt: "What should you know about a grant or scholarship before accepting it?",
      choices: ["Its award amount, conditions, and renewal requirements", "That all awards have identical rules", "That accepting an award never requires follow-up"],
      answer: 0,
      explanation: "Award amounts, eligibility conditions, and renewal steps vary. Read the program's terms and ask its official contact if anything is unclear."
    },
    {
      prompt: "A housing benefit asks for proof of your current address. Which document may help?",
      choices: ["A class assignment", "A current lease or utility bill", "A student club flyer"],
      answer: 1,
      explanation: "A current lease or utility bill can show your address. Check the benefit's instructions to confirm which records it accepts."
    },
    {
      prompt: "After submitting an application, what is a useful next step?",
      choices: ["Keep the confirmation and check for status updates", "Delete every message about the application", "Assume approval without checking"],
      answer: 0,
      explanation: "Save the confirmation and monitor the program's official channel so you can respond if it requests more information."
    }
  ];

  function createLearningActivityState() {
    return { questionIndex: 0, score: 0, selectedAnswer: null, answers: [], complete: false };
  }

  function normalizeLearningActivity(saved) {
    if (!saved || typeof saved !== "object") return createLearningActivityState();
    const answers = Array.from({ length: LEARNING_QUESTIONS.length }, (_, index) => {
      const answer = saved.answers?.[index];
      return Number.isInteger(answer) && answer >= 0 && answer < LEARNING_QUESTIONS[index].choices.length
        ? answer
        : null;
    });
    const completedAnswers = answers.filter(answer => answer !== null);
    const questionIndex = Math.min(
      LEARNING_QUESTIONS.length - 1,
      Math.max(0, Number.isInteger(saved.questionIndex) ? saved.questionIndex : 0)
    );
    return {
      questionIndex,
      score: answers.reduce((score, answer, index) => score + (answer !== null && answer === LEARNING_QUESTIONS[index].answer ? 1 : 0), 0),
      selectedAnswer: answers[questionIndex],
      answers,
      complete: Boolean(saved.complete) && completedAnswers.length === LEARNING_QUESTIONS.length
    };
  }

  function createFreshStudentState(profile = DATA.defaultProfile) {
    return {
      theme: "light",
      profile: { ...DATA.defaultProfile, ...profile },
      savedIds: ["ben-tech-bundle", "ben-meal-voucher"],
      savedInfo: [],
      applications: structuredClone(DATA.defaultApplications),
      documents: structuredClone(DATA.defaultDocuments),
      notifications: structuredClone(DATA.defaultNotifications),
      tickets: structuredClone(DATA.defaultTickets),
      quizCompleted: true,
      learningActivity: createLearningActivityState()
    };
  }

  // Load persisted state
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const notifications = Array.isArray(parsed.notifications) ? parsed.notifications : [];
        DATA.defaultNotifications.forEach(defaultNotification => {
          const existing = notifications.find(notification => notification.id === defaultNotification.id);
          if (existing) {
            existing.type = existing.type || defaultNotification.type || "update";
            existing.benefitId = existing.benefitId || defaultNotification.benefitId;
          } else {
            notifications.push(structuredClone(defaultNotification));
          }
        });
        notifications.forEach(notification => {
          if (!["update", "reminder", "new-benefit"].includes(notification.type)) notification.type = "update";
        });
        return {
          theme: parsed.theme || "light",
          profile: { ...DATA.defaultProfile, ...(parsed.profile || {}) },
          savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : ["ben-tech-bundle", "ben-meal-voucher"],
          savedInfo: Array.isArray(parsed.savedInfo)
            ? parsed.savedInfo.filter(item => item && typeof item.id === "string" && typeof item.benefitId === "string" && typeof item.section === "string")
            : [],
          applications: Array.isArray(parsed.applications) ? parsed.applications : structuredClone(DATA.defaultApplications),
          documents: Array.isArray(parsed.documents) ? parsed.documents : structuredClone(DATA.defaultDocuments),
          notifications,
          tickets: Array.isArray(parsed.tickets) ? parsed.tickets : structuredClone(DATA.defaultTickets),
          quizCompleted: Boolean(parsed.quizCompleted),
          learningActivity: normalizeLearningActivity(parsed.learningActivity)
        };
      }
    } catch (_) {
      // ignore corrupted storage
    }
    return {
      theme: "light",
      profile: structuredClone(DATA.defaultProfile),
      savedIds: ["ben-tech-bundle", "ben-meal-voucher"],
      savedInfo: [],
      applications: structuredClone(DATA.defaultApplications),
      documents: structuredClone(DATA.defaultDocuments),
      notifications: structuredClone(DATA.defaultNotifications),
      tickets: structuredClone(DATA.defaultTickets),
      quizCompleted: true,
      learningActivity: createLearningActivityState()
    };
  }

  let state = loadState();
  let currentView = "dashboard";
  let exploreFilter = { query: "", category: "all", sort: "match", savedOnly: false };
  let appStatusTab = "all";
  let activityFilter = "all";
  let notificationTypeFilter = "all";
  let notificationUnreadOnly = false;
  let learningActivity = state.learningActivity;
  let faqQuery = "";
  let openFaqIndex = 0;
  let wizardStep = 0;
  let wizardDraft = { ...state.profile };
  let showWizardResults = false;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    if (databaseAvailable && currentSession?.database) {
      const session = currentSession;
      const snapshot = JSON.parse(JSON.stringify(state));
      stateSyncQueue = stateSyncQueue
        .catch(() => {})
        .then(() => apiRequest("/state", { method: "PUT", token: session.token, body: snapshot }))
        .catch(error => console.error("Could not sync Eduvia state to the database:", error.message));
    }
  }

  async function apiRequest(path, { method = "GET", token, body } = {}) {
    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || `Database request failed (${response.status}).`);
    return payload;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getInitials(name) {
    const parts = (name || "S").trim().split(/\s+/);
    return (parts[0]?.[0] || "S") + (parts[1]?.[0] || "");
  }

  function formatCurrency(val) {
    return "$" + Number(val || 0).toLocaleString("en-US");
  }

  function formatToday() {
    return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function showToast(message) {
    const region = document.getElementById("toast-region");
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span style="display:grid;place-items:center;color:#34d399">${ICONS.checkCircle}</span><span>${escapeHtml(message)}</span>`;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  // Dynamic match score calculation with human-readable match reasons
  function computeMatch(benefit, profile = state.profile) {
    const rules = benefit.rules || {};
    let score = 62;
    let totalChecks = 0;
    let passedChecks = 0;
    const reasons = [];
    const unmatched = [];

    const levelLabels = { undergrad: "Undergraduate", grad: "Graduate", vocational: "Vocational" };
    const incomeLabels = { low: "High need", moderate: "Moderate need", standard: "Standard tier" };
    const housingLabels = { "off-campus": "Off-campus", "on-campus": "On-campus", commuter: "Commuter" };
    const commuteLabels = { transit: "Public transit", bike: "Bike / walk", car: "Vehicle", remote: "Remote" };

    if (rules.levels) {
      totalChecks++;
      if (rules.levels.includes(profile.level)) {
        passedChecks++;
        score += 12;
        reasons.push(levelLabels[profile.level] || profile.level);
      } else {
        score -= 18;
        unmatched.push("Program level");
      }
    }
    if (rules.income) {
      totalChecks++;
      if (rules.income.includes(profile.incomeTier)) {
        passedChecks++;
        score += 14;
        reasons.push(incomeLabels[profile.incomeTier] || profile.incomeTier);
      } else {
        score -= 15;
        unmatched.push("Income / aid tier");
      }
    }
    if (rules.enrollment) {
      totalChecks++;
      if (rules.enrollment.includes(profile.enrollment)) {
        passedChecks++;
        score += 8;
        reasons.push(profile.enrollment === "full-time" ? "Full-Time" : "Part-Time");
      } else {
        score -= 10;
        unmatched.push("Enrollment load");
      }
    }
    if (rules.housing) {
      totalChecks++;
      if (rules.housing.includes(profile.housing)) {
        passedChecks++;
        score += 10;
        reasons.push(housingLabels[profile.housing] || profile.housing);
      } else {
        score -= 12;
        unmatched.push("Housing status");
      }
    }
    if (rules.commute) {
      totalChecks++;
      if (rules.commute.includes(profile.commute)) {
        passedChecks++;
        score += 10;
        reasons.push(commuteLabels[profile.commute] || profile.commute);
      } else {
        score -= 8;
        unmatched.push("Commute type");
      }
    }
    if (rules.requiresFirstGen) {
      totalChecks++;
      if (profile.firstGen) {
        passedChecks++;
        score += 15;
        reasons.push("First-gen student");
      } else {
        score -= 35;
        unmatched.push("First-gen required");
      }
    } else if (rules.bonusFirstGen && profile.firstGen) {
      score += 6;
      reasons.push("First-gen bonus");
    }
    const gpaNum = Number(profile.gpa);
    if (!Number.isNaN(gpaNum) && gpaNum > 0) {
      if (benefit.category === "scholarships") {
        if (gpaNum >= 3.5) { score += 10; reasons.push(`Strong GPA (${gpaNum.toFixed(2)})`); }
        else if (gpaNum >= 3.0) { score += 5; reasons.push(`GPA ${gpaNum.toFixed(2)}`); }
        else { score -= 10; unmatched.push("3.0+ GPA preferred"); }
      } else if ((benefit.category === "grants" || benefit.category === "financial") && gpaNum >= 2.5) {
        score += 4;
        reasons.push(`GPA ${gpaNum.toFixed(2)}`);
      }
    }

    score = Math.max(40, Math.min(99, score));
    const eligible = score >= 72;
    return { score, eligible, passedChecks, totalChecks, reasons, unmatched };
  }

  function getEnrichedBenefits(profile = state.profile) {
    return DATA.benefits.map(b => ({
      ...b,
      match: computeMatch(b, profile),
      isSaved: state.savedIds.includes(b.id),
      application: state.applications.find(a => a.benefitId === b.id) || null
    }));
  }

  function getEligibleAnnualTotal(profile = state.profile) {
    return getEnrichedBenefits(profile)
      .filter(b => b.match.eligible)
      .reduce((sum, b) => sum + b.valueAnnual, 0);
  }

  // =========================================================
  // Client-side Secure Auth Helpers (Web Crypto Salted Hash)
  // =========================================================
  function randomHex(byteLen = 16) {
    const arr = new Uint8Array(byteLen);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, b => b.toString(16).padStart(2, "0")).join("");
  }

  async function hashPassword(password, salt) {
    const input = `${salt}:${password}:eduvia-v1`;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      let buf = new TextEncoder().encode(input);
      // Lightweight key-stretching loop (500 rounds SHA-256)
      for (let i = 0; i < 500; i++) {
        buf = new Uint8Array(await window.crypto.subtle.digest("SHA-256", buf));
      }
      return Array.from(buf, b => b.toString(16).padStart(2, "0")).join("");
    }
    // Fallback digest only if SubtleCrypto is unavailable in browser
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "fb-" + (h >>> 0).toString(16);
  }

  function loadAccounts() {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "{}");
    } catch (_) {
      return {};
    }
  }

  function saveAccounts(accounts) {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (_) {}
  }

  function loadSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const sess = JSON.parse(raw);
      if (!sess || !sess.token || !sess.email || (sess.expiresAt && Date.now() > sess.expiresAt)) {
        clearSessionStorage();
        return null;
      }
      return sess;
    } catch (_) {
      return null;
    }
  }

  function clearSessionStorage() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function createSession(email, remember = false) {
    const ttl = remember ? 7 * 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
    const sess = {
      email: email.toLowerCase(),
      token: randomHex(24),
      issuedAt: Date.now(),
      expiresAt: Date.now() + ttl,
      remember: Boolean(remember)
    };
    clearSessionStorage();
    try {
      (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(sess));
    } catch (_) {}
    currentSession = sess;
    return sess;
  }

  function loadLockState() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_LOCK_KEY) || '{"attempts":0,"until":0}');
    } catch (_) {
      return { attempts: 0, until: 0 };
    }
  }

  function saveLockState(lock) {
    try {
      localStorage.setItem(AUTH_LOCK_KEY, JSON.stringify(lock));
    } catch (_) {}
  }

  async function ensureDemoAccount() {
    const accounts = loadAccounts();
    const demoEmail = "maya.patel@state.edu";
    if (!accounts[demoEmail]) {
      const salt = randomHex(16);
      const hash = await hashPassword("Eduvia2026!", salt);
      accounts[demoEmail] = {
        email: demoEmail,
        salt,
        hash,
        createdAt: formatToday(),
        profile: structuredClone(DATA.defaultProfile)
      };
      saveAccounts(accounts);
    }
  }

  let currentSession = loadSession();
  let databaseAvailable = false;
  let stateSyncQueue = Promise.resolve();

  async function probeDatabase() {
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      const result = await response.json();
      databaseAvailable = response.ok && result.ok === true && result.database === "sqlite";
    } catch (_) {
      databaseAvailable = false;
    }
    return databaseAvailable;
  }

  const databaseReady = probeDatabase();

  function installDatabaseSession(result, remember) {
    const session = {
      email: result.email.toLowerCase(),
      token: result.token,
      issuedAt: Date.now(),
      expiresAt: result.expiresAt,
      remember: Boolean(remember),
      database: true
    };
    clearSessionStorage();
    try {
      (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
    } catch (_) {}
    currentSession = session;
  }

  async function hydrateDatabaseState(profile) {
    const remote = await apiRequest("/state", { token: currentSession.token });
    if (remote.state && typeof remote.state === "object") {
      state = {
        ...state,
        ...remote.state,
        profile: { ...DATA.defaultProfile, ...(remote.profile || {}), ...(remote.state.profile || {}) }
      };
    } else {
      state = createFreshStudentState(profile || remote.profile || DATA.defaultProfile);
    }
    state.learningActivity = normalizeLearningActivity(state.learningActivity);
    learningActivity = state.learningActivity;
    saveState();
  }

  function isAuthenticated() {
    return Boolean(currentSession && currentSession.token && Date.now() <= currentSession.expiresAt);
  }

  function logoutUser() {
    if (databaseAvailable && currentSession?.database) {
      apiRequest("/logout", { method: "POST", token: currentSession.token, body: {} }).catch(() => {});
    }
    clearSessionStorage();
    currentSession = null;
    state.notifications.unshift({
      id: "n-" + Date.now(),
      title: "Signed out successfully",
      body: "Your Eduvia session token has been cleared from this device.",
      time: "Just now",
      unread: false,
      type: "update",
      target: "login"
    });
    saveState();
    syncChrome();
    closeModal();
    showToast("You have been logged out securely");
    navigate("login");
  }

  // Sync theme, header, profile chips, and badges
  function syncChrome() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const authed = isAuthenticated();
    const initials = authed ? getInitials(state.profile.name).toUpperCase() : "G";
    document.getElementById("sidebar-avatar").textContent = initials;
    document.getElementById("top-avatar").textContent = initials;
    document.getElementById("sidebar-name").textContent = authed ? state.profile.name : "Guest Student";
    document.getElementById("sidebar-school").textContent = authed
      ? `${state.profile.school} · Signed in`
      : "Not signed in";

    const sidebarAuthBtn = document.getElementById("sidebar-auth-btn");
    const topbarAuthBtn = document.getElementById("topbar-auth-btn");
    if (sidebarAuthBtn) {
      sidebarAuthBtn.textContent = authed ? "Log Out" : "Sign In";
      sidebarAuthBtn.className = authed ? "btn btn-danger-soft btn-sm btn-block" : "btn btn-primary btn-sm btn-block";
    }
    if (topbarAuthBtn) {
      topbarAuthBtn.textContent = authed ? "Log Out" : "Sign In";
      topbarAuthBtn.className = authed ? "btn btn-secondary btn-sm" : "btn btn-primary btn-sm";
    }

    const eligibleCount = getEnrichedBenefits().filter(b => b.match.eligible).length;
    document.getElementById("nav-benefits-count").textContent = eligibleCount;
    document.getElementById("nav-apps-count").textContent = state.applications.length;
    const docsEl = document.getElementById("nav-docs-count");
    if (docsEl) {
      const verifiedDocs = state.documents.filter(d => d.status === "verified").length;
      docsEl.textContent = `${verifiedDocs}/${state.documents.length}`;
    }

    const unreadCount = state.notifications.filter(n => n.unread).length;
    const badge = document.getElementById("notif-badge");
    badge.hidden = unreadCount === 0;
    document.getElementById("notif-toggle").setAttribute(
      "aria-label",
      unreadCount ? `Open notifications, ${unreadCount} unread` : "Open notifications"
    );

    const meta = VIEW_META[currentView] || VIEW_META.explore;
    document.getElementById("page-title").textContent = meta.title;
    document.getElementById("page-subtitle").textContent = meta.subtitle;

    document.querySelectorAll("[data-nav]").forEach(btn => {
      if (btn.classList.contains("nav-item") || btn.classList.contains("bottom-nav-item")) {
        btn.classList.toggle("is-active", btn.dataset.nav === currentView);
      }
    });
  }

  function navigate(view) {
    if (!VIEW_META[view]) view = "dashboard";
    currentView = view;
    if (view === "eligibility") {
      wizardDraft = { ...state.profile };
      showWizardResults = false;
      wizardStep = 0;
    }
    if (window.location.hash !== `#${view}`) {
      history.replaceState(null, "", `#${view}`);
    }
    syncChrome();
    renderView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Reusable benefit card HTML
  function renderBenefitCard(b) {
    const matchClass = b.match.score >= 85 ? "badge-success" : b.match.score >= 72 ? "badge-primary" : "badge-neutral";
    const appBadge = b.application
      ? `<span class="badge ${STATUS_META[b.application.status].badge}">${STATUS_META[b.application.status].label}</span>`
      : "";
    return `
      <article class="benefit-card">
        <div class="benefit-head">
          <div class="benefit-provider-row">
            <div class="benefit-icon tone-${b.tone}">${ICONS[b.icon] || ICONS.award}</div>
            <div style="min-width:0">
              <small>${escapeHtml(b.provider)}</small>
              <h3 class="benefit-title">${escapeHtml(b.title)}</h3>
            </div>
          </div>
          <button class="bookmark-btn ${b.isSaved ? "is-saved" : ""}" data-toggle-save="${b.id}" aria-label="${b.isSaved ? "Remove from saved" : "Save benefit"}" title="${b.isSaved ? "Saved" : "Save benefit"}">
            ${ICONS.bookmark}
          </button>
        </div>

        <p class="benefit-desc">${escapeHtml(b.description)}</p>

        <div class="benefit-meta-row">
          <span class="badge ${matchClass}">${b.match.score}% match</span>
          <span class="badge badge-neutral">${escapeHtml(DATA.categories.find(c => c.id === b.category)?.label || b.category)}</span>
          ${appBadge}
        </div>

        <div class="benefit-footer">
          <div>
            <div class="benefit-value tabular">${escapeHtml(b.valueLabel)}</div>
            <div class="deadline-text ${b.urgent ? "urgent" : ""}">
              <span style="width:13px;height:13px;display:inline-flex">${ICONS.clock}</span>
              <span>${b.deadline ? `Due ${escapeHtml(b.deadlineLabel)}` : "Rolling enrollment"}</span>
            </div>
          </div>
          <button class="btn btn-soft btn-sm" data-open-benefit="${b.id}">Details</button>
        </div>
      </article>
    `;
  }

  // =========================================================
  // View: Dashboard
  // =========================================================
  function renderDashboard(root) {
    const benefits = getEnrichedBenefits();
    const eligible = benefits.filter(b => b.match.eligible);
    const totalAnnual = eligible.reduce((s, b) => s + b.valueAnnual, 0);
    const topMatches = [...benefits].sort((a, b) => b.match.score - a.match.score).slice(0, 4);
    const upcomingDeadlines = benefits
      .filter(b => b.deadline)
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 4);
    const activeApps = state.applications.slice(0, 3);
    const verifiedDocs = state.documents.filter(d => d.status === "verified").length;
    const firstName = escapeHtml((state.profile.name || "Student").split(" ")[0]);

    root.innerHTML = `
      <section class="hero-banner" aria-label="Welcome summary">
        <div class="hero-content">
          <div class="verified-pill">
            ${ICONS.shield}
            <span>${state.profile.verified ? "Verified Student" : "Verification Pending"} · ${escapeHtml(state.profile.school)}</span>
          </div>
          <h2>Good to see you, ${firstName}. You qualify for ${eligible.length} student benefits.</h2>
          <p>Review your matched grants, transit passes, software credits, and upcoming deadlines tailored to your ${escapeHtml(state.profile.major)} profile.</p>
          <div class="hero-actions">
            <button class="btn hero-btn-primary" data-nav="explore">
              ${ICONS.search}
              <span>Explore All Benefits</span>
            </button>
            <button class="btn hero-btn-ghost" data-nav="eligibility">
              ${ICONS.sparkles}
              <span>Retake Eligibility Check</span>
            </button>
          </div>
        </div>
        <div class="hero-savings-box">
          <span>Estimated Annual Value</span>
          <strong class="tabular">${formatCurrency(totalAnnual)}</strong>
          <small>Based on ${eligible.length} matched programs</small>
        </div>
      </section>

      <section class="kpi-grid" aria-label="Key metrics">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Eligible Benefits</span>
            <span class="kpi-icon tone-blue">${ICONS.award}</span>
          </div>
          <div class="kpi-value tabular">${eligible.length}</div>
          <div class="kpi-sub">Out of ${benefits.length} active programs</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Active Applications</span>
            <span class="kpi-icon tone-violet">${ICONS.file}</span>
          </div>
          <div class="kpi-value tabular">${state.applications.length}</div>
          <div class="kpi-sub">${state.applications.filter(a => a.status === "approved").length} approved so far</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Upcoming Deadlines</span>
            <span class="kpi-icon tone-amber">${ICONS.calendar}</span>
          </div>
          <div class="kpi-value tabular">${benefits.filter(b => b.urgent).length}</div>
          <div class="kpi-sub">Priority dates within 30 days</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Documents Verified</span>
            <span class="kpi-icon tone-green">${ICONS.shield}</span>
          </div>
          <div class="kpi-value tabular">${verifiedDocs}/${state.documents.length}</div>
          <div class="kpi-sub">Ready for faster approvals</div>
        </div>
      </section>

      <section aria-label="Quick actions">
        <div class="quick-actions">
          <button class="quick-action-btn" data-nav="eligibility">
            <span class="qa-icon tone-blue">${ICONS.sparkles}</span>
            <span><strong>Eligibility Quiz</strong><small>Update matches in 60s</small></span>
          </button>
          <button class="quick-action-btn" data-nav="wallet">
            <span class="qa-icon tone-green">${ICONS.upload}</span>
            <span><strong>Upload Docs</strong><small>${state.documents.length - verifiedDocs} items remaining</small></span>
          </button>
          <button class="quick-action-btn" data-nav="wallet">
            <span class="qa-icon tone-violet">${ICONS.wallet}</span>
            <span><strong>Student ID Card</strong><small>Instant verification QR</small></span>
          </button>
          <button class="quick-action-btn" data-nav="support">
            <span class="qa-icon tone-amber">${ICONS.phone}</span>
            <span><strong>Ask an Advisor</strong><small>Free guidance &amp; appeals</small></span>
          </button>
        </div>
      </section>

      <section class="dashboard-split">
        <div>
          <div class="section-header">
            <div>
              <h2>Recommended For You</h2>
              <p>Highest-scoring benefits matched to your student profile</p>
            </div>
            <button class="btn-link" data-nav="explore">View all →</button>
          </div>
          <div class="benefits-grid two-col">
            ${topMatches.map(renderBenefitCard).join("")}
          </div>
        </div>

        <div class="stack-list" style="gap:18px">
          <div class="card card-pad">
            <div class="section-header" style="margin-bottom:12px">
              <div>
                <h2>Important Updates</h2>
                <p>${state.notifications.filter(n => n.unread).length} unread alert${state.notifications.filter(n => n.unread).length === 1 ? "" : "s"}</p>
              </div>
              <button class="btn-link" id="dash-open-notifs" type="button">View all</button>
            </div>
            <div class="stack-list">
              ${state.notifications.slice(0, 3).map(n => `
                <button class="list-row" style="width:100%;text-align:left;${n.unread ? "border-color:var(--primary-soft-border);background:var(--primary-soft)" : ""}" type="button" data-dash-notif="${n.id}" data-dash-target="${n.target || "dashboard"}">
                  <div class="list-row-main">
                    <strong>${escapeHtml(n.title)}</strong>
                    <small>${escapeHtml(n.time)} · ${escapeHtml(n.body)}</small>
                  </div>
                  ${n.unread ? `<span class="badge badge-primary">New</span>` : `<span class="badge badge-neutral">Read</span>`}
                </button>
              `).join("")}
            </div>
          </div>

          <div class="card card-pad">
            <div class="section-header" style="margin-bottom:12px">
              <div>
                <h2>Application Tracker</h2>
                <p>Latest status updates</p>
              </div>
              <button class="btn-link" data-nav="applications">Manage</button>
            </div>
            <div class="stack-list">
              ${activeApps.length ? activeApps.map(app => {
                const ben = DATA.benefits.find(b => b.id === app.benefitId);
                if (!ben) return "";
                const st = STATUS_META[app.status];
                return `
                  <button class="list-row" style="width:100%;text-align:left" data-nav="applications">
                    <div class="list-row-main">
                      <strong>${escapeHtml(ben.title)}</strong>
                      <small>Ref ${escapeHtml(app.ref)} · ${escapeHtml(app.updatedAt)}</small>
                    </div>
                    <span class="badge ${st.badge}">${st.label}</span>
                  </button>
                `;
              }).join("") : `<p class="muted-sm">No active applications yet.</p>`}
            </div>
          </div>

          <div class="card card-pad">
            <div class="section-header" style="margin-bottom:12px">
              <div>
                <h2>Upcoming Deadlines</h2>
                <p>Don't miss priority aid dates</p>
              </div>
            </div>
            <div class="stack-list">
              ${upcomingDeadlines.map(b => `
                <button class="list-row" style="width:100%;text-align:left" data-open-benefit="${b.id}">
                  <div class="list-row-main">
                    <strong>${escapeHtml(b.title)}</strong>
                    <small>${escapeHtml(b.valueLabel)}</small>
                  </div>
                  <span class="badge ${b.urgent ? "badge-warning" : "badge-neutral"}">${escapeHtml(b.deadlineLabel)}</span>
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      </section>
    `;

    document.getElementById("dash-open-notifs")?.addEventListener("click", openNotifs);
    root.querySelectorAll("[data-dash-notif]").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = state.notifications.find(x => x.id === btn.dataset.dashNotif);
        if (item) item.unread = false;
        saveState();
        syncChrome();
        navigate(btn.dataset.dashTarget || "dashboard");
      });
    });
  }

  // =========================================================
  // View: Explore Benefits
  // =========================================================
  function renderExplore(root) {
    let items = getEnrichedBenefits();
    const categoryCounts = DATA.categories.reduce((counts, category) => {
      counts[category.id] = category.id === "all"
        ? items.length
        : items.filter(benefit => benefit.category === category.id).length;
      return counts;
    }, {});

    if (exploreFilter.category !== "all") {
      items = items.filter(b => b.category === exploreFilter.category);
    }
    if (exploreFilter.savedOnly) {
      items = items.filter(b => b.isSaved);
    }
    if (exploreFilter.query.trim()) {
      const keywords = exploreFilter.query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
      items = items.filter(b => {
        const categoryLabel = DATA.categories.find(category => category.id === b.category)?.label || b.category;
        const searchableText = [
          b.title,
          b.provider,
          b.description,
          categoryLabel,
          b.valueLabel,
          b.deadlineLabel,
          ...(b.eligibility || []),
          ...(b.documents || []),
          ...(b.steps || [])
        ].join(" ").toLocaleLowerCase();
        return keywords.every(keyword => searchableText.includes(keyword));
      });
    }

    if (exploreFilter.sort === "match") {
      items.sort((a, b) => b.match.score - a.match.score);
    } else if (exploreFilter.sort === "value") {
      items.sort((a, b) => b.valueAnnual - a.valueAnnual);
    } else if (exploreFilter.sort === "deadline") {
      items.sort((a, b) => (a.deadline || "9999-12-31").localeCompare(b.deadline || "9999-12-31"));
    }

    root.innerHTML = `
      <section aria-label="Core student benefit programs">
        <div class="section-header" style="margin-bottom:12px">
          <div>
            <h2>Core Student Benefit Programs</h2>
            <p>Explore scholarships, financial assistance, and educational support tailored for you</p>
          </div>
        </div>
        <div class="pillars-grid">
          ${(DATA.supportPillars || []).map(p => `
            <button type="button" class="pillar-card ${exploreFilter.category === p.id ? "is-active" : ""}" data-cat="${p.id}" aria-pressed="${exploreFilter.category === p.id}">
              <div class="pillar-top">
                <span class="benefit-icon tone-${p.tone}">${ICONS[p.icon] || ICONS.award}</span>
                <span class="badge badge-neutral">${escapeHtml(p.stat)}</span>
              </div>
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.summary)}</p>
              <span class="pillar-cta">${escapeHtml(p.cta)} →</span>
            </button>
          `).join("")}
        </div>
      </section>

      <section class="card filter-panel" aria-label="Filter benefits">
        <div class="filter-top-row">
          <div class="search-field">
            ${ICONS.search}
            <input type="search" id="explore-search" placeholder="Search benefits, eligibility, documents, or keywords..." value="${escapeHtml(exploreFilter.query)}" aria-label="Search benefit names, providers, eligibility, documents, and application steps" />
          </div>
          <select class="select-field" id="explore-sort" aria-label="Sort benefits">
            <option value="match" ${exploreFilter.sort === "match" ? "selected" : ""}>Sort: Best Match</option>
            <option value="value" ${exploreFilter.sort === "value" ? "selected" : ""}>Sort: Highest Value</option>
            <option value="deadline" ${exploreFilter.sort === "deadline" ? "selected" : ""}>Sort: Deadline Soonest</option>
          </select>
          <button class="btn ${exploreFilter.savedOnly ? "btn-primary" : "btn-secondary"} btn-sm" id="toggle-saved-filter" type="button" style="height:42px">
            ${ICONS.bookmark}
            <span>Saved (${state.savedIds.length})</span>
          </button>
        </div>

        <div>
          <p class="category-filter-label">Filter by benefit type</p>
          <div class="chips-row" role="group" aria-label="Filter benefits by type">
          ${DATA.categories.map(cat => `
            <button class="chip ${exploreFilter.category === cat.id ? "is-active" : ""}" data-cat="${cat.id}" type="button" aria-pressed="${exploreFilter.category === cat.id}">
              ${escapeHtml(cat.label)}
              <span class="category-count" aria-label="${categoryCounts[cat.id]} benefits">${categoryCounts[cat.id]}</span>
            </button>
          `).join("")}
          </div>
        </div>
      </section>

      <div class="section-header" style="margin-bottom:-8px">
        <p class="muted-sm">Showing <strong>${items.length}</strong> student ${items.length === 1 ? "benefit" : "benefits"}</p>
        ${(exploreFilter.query || exploreFilter.category !== "all" || exploreFilter.savedOnly)
          ? `<button class="btn-link" id="reset-explore-filters" type="button">Clear filters</button>`
          : ""}
      </div>

      ${items.length
        ? `<section class="benefits-grid">${items.map(renderBenefitCard).join("")}</section>`
        : `<section class="card empty-state">
            ${ICONS.search}
            <h3>No matching benefits found</h3>
            <p>Try adjusting your search keywords or switching back to all categories.</p>
            <button class="btn btn-secondary btn-sm" id="reset-explore-filters" type="button">Reset Filters</button>
          </section>`
      }
    `;

    const searchInput = document.getElementById("explore-search");
    searchInput.addEventListener("input", (e) => {
      exploreFilter.query = e.target.value;
      const pos = e.target.selectionStart;
      renderExplore(root);
      const nextInput = document.getElementById("explore-search");
      nextInput.focus();
      nextInput.setSelectionRange(pos, pos);
    });

    document.getElementById("explore-sort").addEventListener("change", (e) => {
      exploreFilter.sort = e.target.value;
      renderExplore(root);
    });

    document.getElementById("toggle-saved-filter").addEventListener("click", () => {
      exploreFilter.savedOnly = !exploreFilter.savedOnly;
      renderExplore(root);
    });

    root.querySelectorAll("[data-cat]").forEach(btn => {
      btn.addEventListener("click", () => {
        exploreFilter.category = btn.dataset.cat;
        renderExplore(root);
      });
    });

    root.querySelectorAll("#reset-explore-filters").forEach(btn => {
      btn.addEventListener("click", () => {
        exploreFilter = { query: "", category: "all", sort: "match", savedOnly: false };
        document.getElementById("global-search-input").value = "";
        renderExplore(root);
      });
    });
  }

  // =========================================================
  // View: Eligibility Checking Section (Details Form + Quiz)
  // =========================================================
  let eligibilityMode = "form";

  function renderEligibility(root) {
    if (showWizardResults) {
      const all = getEnrichedBenefits(state.profile).sort((a, b) => b.match.score - a.match.score);
      const matched = all.filter(b => b.match.eligible);
      const nearMatches = all.filter(b => !b.match.eligible);
      const total = matched.reduce((s, b) => s + b.valueAnnual, 0);

      root.innerHTML = `
        <section class="match-summary-banner">
          <div>
            <span class="badge badge-success" style="margin-bottom:8px">Eligibility Checked</span>
            <h2 style="font-size:1.35rem;font-weight:800;letter-spacing:-0.02em">You qualify for ${matched.length} benefits worth up to ${formatCurrency(total)}/yr</h2>
            <p class="muted-sm" style="margin-top:4px">${escapeHtml(state.profile.school)} · ${escapeHtml(state.profile.major)} · ${state.profile.gpa ? `GPA ${escapeHtml(state.profile.gpa)} · ` : ""}${state.profile.enrollment === "full-time" ? "Full-Time" : "Part-Time"}</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn btn-secondary btn-sm" id="wizard-restart" type="button">Edit My Details</button>
            <button class="btn btn-primary btn-sm" data-nav="explore" type="button">Browse All Benefits</button>
          </div>
        </section>

        <div class="section-header" style="margin-bottom:-8px">
          <div>
            <h2>Suitable Benefits For You (${matched.length})</h2>
            <p>Ranked matches showing exactly why each benefit fits your provided details</p>
          </div>
        </div>

        <section class="card card-pad">
          <div class="suitable-list">
            ${matched.map(b => `
              <div class="suitable-row">
                <div class="benefit-icon tone-${b.tone}">${ICONS[b.icon] || ICONS.award}</div>
                <div class="suitable-body">
                  <div class="suitable-head">
                    <strong>${escapeHtml(b.title)}</strong>
                    <span class="badge ${b.match.score >= 85 ? "badge-success" : "badge-primary"} tabular">${b.match.score}% suitable</span>
                    <span class="badge badge-neutral tabular">${escapeHtml(b.valueLabel)}</span>
                  </div>
                  <div class="match-reasons-row">
                    ${(b.match.reasons.length ? b.match.reasons : ["Active student"]).map(r => `<span class="reason-pill">✓ ${escapeHtml(r)}</span>`).join("")}
                  </div>
                </div>
                <button class="btn btn-soft btn-sm" type="button" data-open-benefit="${b.id}">View Details</button>
              </div>
            `).join("")}
          </div>
        </section>

        ${nearMatches.length ? `
          <div class="section-header" style="margin-bottom:-8px;margin-top:8px">
            <div>
              <h2>Other Programs to Review (${nearMatches.length})</h2>
              <p>Lower match based on your current profile — review missing criteria before applying</p>
            </div>
          </div>
          <section class="card card-pad">
            <div class="suitable-list">
              ${nearMatches.map(b => `
                <div class="suitable-row">
                  <div class="benefit-icon tone-${b.tone}">${ICONS[b.icon] || ICONS.award}</div>
                  <div class="suitable-body">
                    <div class="suitable-head">
                      <strong>${escapeHtml(b.title)}</strong>
                      <span class="badge badge-neutral tabular">${b.match.score}% match</span>
                    </div>
                    <div class="match-reasons-row">
                      ${b.match.unmatched.map(u => `<span class="reason-pill is-warn">• Review: ${escapeHtml(u)}</span>`).join("")}
                    </div>
                  </div>
                  <button class="btn btn-secondary btn-sm" type="button" data-open-benefit="${b.id}">Details</button>
                </div>
              `).join("")}
            </div>
          </section>
        ` : ""}
      `;

      document.getElementById("wizard-restart").addEventListener("click", () => {
        showWizardResults = false;
        wizardStep = 0;
        wizardDraft = { ...state.profile };
        renderEligibility(root);
      });
      return;
    }

    if (eligibilityMode === "form") {
      const p = state.profile;
      root.innerHTML = `
        <section class="card card-pad" style="max-width:860px;margin:0 auto;width:100%">
          <div class="section-header" style="margin-bottom:18px">
            <div>
              <h2>Check Your Benefit Eligibility</h2>
              <p>Enter your academic and financial details for instant personalized matches</p>
            </div>
            <div class="tabs-row" role="tablist" aria-label="Eligibility check mode">
              <button type="button" class="tab-btn is-active" data-elig-mode="form">Details Form</button>
              <button type="button" class="tab-btn" data-elig-mode="wizard">3-Step Quiz</button>
            </div>
          </div>

          <form id="elig-form" class="form-stack" novalidate>
            <div class="field-grid-2">
              <div class="field">
                <label for="elig-school">School / University</label>
                <input id="elig-school" type="text" required value="${escapeHtml(p.school)}" placeholder="e.g., State University" />
              </div>
              <div class="field">
                <label for="elig-major">Major / Field of Study</label>
                <input id="elig-major" type="text" required value="${escapeHtml(p.major)}" placeholder="e.g., Computer Science" />
              </div>
            </div>

            <div class="field-grid-2">
              <div class="field">
                <label for="elig-level">Program Level</label>
                <select id="elig-level">
                  <option value="undergrad" ${p.level === "undergrad" ? "selected" : ""}>Undergraduate</option>
                  <option value="grad" ${p.level === "grad" ? "selected" : ""}>Graduate / PhD</option>
                  <option value="vocational" ${p.level === "vocational" ? "selected" : ""}>Vocational / Certificate</option>
                </select>
              </div>
              <div class="field">
                <label for="elig-year">Year of Study</label>
                <select id="elig-year">
                  ${["Freshman", "Sophomore", "Junior", "Senior", "Graduate"].map(y => `<option ${p.year === y ? "selected" : ""}>${y}</option>`).join("")}
                </select>
              </div>
            </div>

            <div class="field-grid-2">
              <div class="field">
                <label for="elig-gpa">Current GPA (0.0 – 4.0)</label>
                <input id="elig-gpa" type="number" step="0.01" min="0" max="4" value="${escapeHtml(p.gpa ?? "3.4")}" placeholder="e.g., 3.4" />
                <span class="field-error" id="err-elig-gpa" hidden></span>
              </div>
              <div class="field">
                <label for="elig-enrollment">Enrollment Status</label>
                <select id="elig-enrollment">
                  <option value="full-time" ${p.enrollment === "full-time" ? "selected" : ""}>Full-Time (12+ credits)</option>
                  <option value="part-time" ${p.enrollment === "part-time" ? "selected" : ""}>Part-Time (&lt;12 credits)</option>
                </select>
              </div>
            </div>

            <div class="field-grid-2">
              <div class="field">
                <label for="elig-housing">Housing Situation</label>
                <select id="elig-housing">
                  <option value="off-campus" ${p.housing === "off-campus" ? "selected" : ""}>Off-campus Rental</option>
                  <option value="on-campus" ${p.housing === "on-campus" ? "selected" : ""}>On-campus Dorm</option>
                  <option value="commuter" ${p.housing === "commuter" ? "selected" : ""}>Living with Family / Commuter</option>
                </select>
              </div>
              <div class="field">
                <label for="elig-income">Financial Aid / Income Tier</label>
                <select id="elig-income">
                  <option value="low" ${p.incomeTier === "low" ? "selected" : ""}>High Need / Pell Eligible</option>
                  <option value="moderate" ${p.incomeTier === "moderate" ? "selected" : ""}>Moderate Need</option>
                  <option value="standard" ${p.incomeTier === "standard" ? "selected" : ""}>Standard / Merit Only</option>
                </select>
              </div>
            </div>

            <div class="field">
              <label for="elig-commute">Primary Commute Method</label>
              <select id="elig-commute">
                <option value="transit" ${p.commute === "transit" ? "selected" : ""}>Public Transit (Bus / Rail)</option>
                <option value="bike" ${p.commute === "bike" ? "selected" : ""}>Bike / Walk</option>
                <option value="car" ${p.commute === "car" ? "selected" : ""}>Personal Vehicle</option>
                <option value="remote" ${p.commute === "remote" ? "selected" : ""}>Fully Remote / Online</option>
              </select>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:18px;padding:6px 0">
              <label class="checkbox-row">
                <input id="elig-firstgen" type="checkbox" ${p.firstGen ? "checked" : ""} />
                <span>First-generation college student</span>
              </label>
              <label class="checkbox-row">
                <input id="elig-intl" type="checkbox" ${p.international ? "checked" : ""} />
                <span>International student</span>
              </label>
            </div>

            <div class="wizard-actions" style="margin-top:8px">
              <span class="muted-sm">Updates your Dashboard &amp; Student Benefits rankings live</span>
              <button class="btn btn-primary" type="submit">
                ${ICONS.sparkles}
                <span>Check My Eligibility</span>
              </button>
            </div>
          </form>
        </section>
      `;

      root.querySelectorAll("[data-elig-mode]").forEach(btn => {
        btn.addEventListener("click", () => {
          eligibilityMode = btn.dataset.eligMode;
          wizardStep = 0;
          wizardDraft = { ...state.profile };
          renderEligibility(root);
        });
      });

      document.getElementById("elig-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const gpaRaw = document.getElementById("elig-gpa").value.trim();
        const gpaErr = document.getElementById("err-elig-gpa");
        const gpaVal = gpaRaw === "" ? "" : Number(gpaRaw);
        if (gpaRaw !== "" && (Number.isNaN(gpaVal) || gpaVal < 0 || gpaVal > 4)) {
          gpaErr.textContent = "Please enter a GPA between 0.0 and 4.0.";
          gpaErr.hidden = false;
          document.getElementById("elig-gpa").classList.add("is-invalid");
          return;
        }
        gpaErr.hidden = true;
        document.getElementById("elig-gpa").classList.remove("is-invalid");

        state.profile = {
          ...state.profile,
          school: document.getElementById("elig-school").value.trim() || state.profile.school,
          major: document.getElementById("elig-major").value.trim() || state.profile.major,
          level: document.getElementById("elig-level").value,
          year: document.getElementById("elig-year").value,
          gpa: gpaRaw === "" ? "" : Number(gpaVal).toFixed(2),
          enrollment: document.getElementById("elig-enrollment").value,
          housing: document.getElementById("elig-housing").value,
          incomeTier: document.getElementById("elig-income").value,
          commute: document.getElementById("elig-commute").value,
          firstGen: document.getElementById("elig-firstgen").checked,
          international: document.getElementById("elig-intl").checked
        };
        state.quizCompleted = true;
        saveState();
        syncChrome();
        showWizardResults = true;
        showToast("Eligibility calculated!");
        renderEligibility(root);
      });
      return;
    }

    const steps = [
      {
        label: "Step 1 of 3 · Enrollment",
        question: "What best describes your current enrollment?",
        hint: "Used to match degree-level grants, tech suites, and academic stipends.",
        fields: [
          {
            key: "level",
            title: "Degree / Program Level",
            options: [
              { value: "undergrad", label: "Undergraduate", desc: "Associate or Bachelor's" },
              { value: "grad", label: "Graduate / PhD", desc: "Master's or Doctoral" },
              { value: "vocational", label: "Vocational / Certificate", desc: "Trade, diploma, or bootcamp" },
              { value: "undergrad", label: "Dual Enrollment", desc: "Transitioning college student", alt: true }
            ]
          },
          {
            key: "enrollment",
            title: "Course Load",
            options: [
              { value: "full-time", label: "Full-time Student", desc: "12+ credit hours per term" },
              { value: "part-time", label: "Part-time Student", desc: "Under 12 credit hours" }
            ]
          }
        ]
      },
      {
        label: "Step 2 of 3 · Housing & Financial Need",
        question: "Tell us about your living setup and aid tier",
        hint: "Helps identify food stipends, housing bridge grants, and fee waivers.",
        fields: [
          {
            key: "housing",
            title: "Housing Situation",
            options: [
              { value: "off-campus", label: "Off-campus Rental", desc: "Apartment or shared house" },
              { value: "on-campus", label: "On-campus Dorm", desc: "University residence hall" },
              { value: "commuter", label: "Living with Family", desc: "Commuting from home" }
            ]
          },
          {
            key: "incomeTier",
            title: "Financial Aid / Income Tier",
            options: [
              { value: "low", label: "High Need / Pell Eligible", desc: "Priority grant eligibility" },
              { value: "moderate", label: "Moderate Need", desc: "Partial aid or work-study" },
              { value: "standard", label: "Standard / Merit Only", desc: "Perks, transit, and discounts" }
            ]
          }
        ]
      },
      {
        label: "Step 3 of 3 · Commute & Background",
        question: "How do you get to class, and any special programs?",
        hint: "Unlocks transit U-Passes, bike-share memberships, and fellowship stipends.",
        fields: [
          {
            key: "commute",
            title: "Primary Commute Method",
            options: [
              { value: "transit", label: "Public Transit", desc: "Bus, subway, or rail" },
              { value: "bike", label: "Bike / Walk", desc: "Active campus mobility" },
              { value: "car", label: "Personal Vehicle", desc: "Driving to campus" },
              { value: "remote", label: "Fully Remote", desc: "Online degree program" }
            ]
          },
          {
            key: "firstGen",
            title: "First-Generation College Student?",
            options: [
              { value: true, label: "Yes, first-generation", desc: "Matches career & launch grants" },
              { value: false, label: "No / Prefer not to say", desc: "Standard benefit catalog" }
            ]
          }
        ]
      }
    ];

    const s = steps[wizardStep];
    const pct = Math.round(((wizardStep + 1) / steps.length) * 100);

    root.innerHTML = `
      <section class="card card-pad wizard-card">
        <div class="wizard-progress">
          <div class="wizard-steps-meta">
            <span>${s.label}</span>
            <span>${pct}% complete</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <h2 class="wizard-question">${s.question}</h2>
        <p class="muted-sm">${s.hint}</p>

        ${s.fields.map(field => `
          <div style="margin-top:20px">
            <h3 style="font-size:0.88rem;font-weight:700;color:var(--text-secondary)">${field.title}</h3>
            <div class="option-grid" style="margin:10px 0 6px">
              ${field.options.filter(o => !o.alt).map(opt => {
                const selected = String(wizardDraft[field.key]) === String(opt.value);
                return `
                  <button type="button" class="option-tile ${selected ? "is-selected" : ""}" data-wiz-key="${field.key}" data-wiz-val="${escapeHtml(String(opt.value))}">
                    <strong>${escapeHtml(opt.label)}</strong>
                    <small>${escapeHtml(opt.desc)}</small>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        `).join("")}

        <div class="wizard-actions" style="margin-top:20px">
          <button class="btn btn-secondary" type="button" id="wiz-back" ${wizardStep === 0 ? "disabled" : ""}>Back</button>
          <button class="btn btn-primary" type="button" id="wiz-next">
            <span>${wizardStep === steps.length - 1 ? "See My Matches" : "Continue"}</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      </section>
    `;

    root.querySelectorAll("[data-wiz-key]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.wizKey;
        let val = btn.dataset.wizVal;
        if (val === "true") val = true;
        if (val === "false") val = false;
        wizardDraft[key] = val;
        renderEligibility(root);
      });
    });

    document.getElementById("wiz-back").addEventListener("click", () => {
      if (wizardStep > 0) {
        wizardStep--;
        renderEligibility(root);
      }
    });

    document.getElementById("wiz-next").addEventListener("click", () => {
      if (wizardStep < steps.length - 1) {
        wizardStep++;
        renderEligibility(root);
      } else {
        state.profile = { ...state.profile, ...wizardDraft };
        state.quizCompleted = true;
        saveState();
        syncChrome();
        showWizardResults = true;
        showToast("Eligibility matches updated!");
        renderEligibility(root);
      }
    });
  }

  // =========================================================
  // View: Applications Tracker
  // =========================================================
  function renderApplications(root) {
    const counts = {
      all: state.applications.length,
      draft: state.applications.filter(a => a.status === "draft").length,
      submitted: state.applications.filter(a => a.status === "submitted").length,
      review: state.applications.filter(a => a.status === "review").length,
      approved: state.applications.filter(a => a.status === "approved").length
    };

    const filtered = appStatusTab === "all"
      ? state.applications
      : state.applications.filter(a => a.status === appStatusTab);

    const stepsLabels = ["Draft", "Submitted", "Under Review", "Approved"];

    root.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div class="tabs-row" role="tablist" aria-label="Application status filters">
          ${[
            ["all", `All (${counts.all})`],
            ["draft", `Draft (${counts.draft})`],
            ["submitted", `Submitted (${counts.submitted})`],
            ["review", `Under Review (${counts.review})`],
            ["approved", `Approved (${counts.approved})`]
          ].map(([key, label]) => `
            <button role="tab" aria-selected="${appStatusTab === key}" class="tab-btn ${appStatusTab === key ? "is-active" : ""}" data-app-tab="${key}">${label}</button>
          `).join("")}
        </div>
        <button class="btn btn-primary btn-sm" data-nav="explore">
          ${ICONS.plus}
          <span>New Application</span>
        </button>
      </div>

      ${filtered.length ? `
        <section class="stack-list" style="gap:14px">
          ${filtered.map(app => {
            const ben = DATA.benefits.find(b => b.id === app.benefitId);
            if (!ben) return "";
            const st = STATUS_META[app.status];
            return `
              <article class="card app-card">
                <div class="app-card-head">
                  <div class="app-card-title">
                    <div class="benefit-icon tone-${ben.tone}">${ICONS[ben.icon] || ICONS.file}</div>
                    <div>
                      <h3>${escapeHtml(ben.title)}</h3>
                      <p>${escapeHtml(ben.provider)} · Ref <strong>${escapeHtml(app.ref)}</strong> · Updated ${escapeHtml(app.updatedAt)}</p>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px">
                    <span class="badge ${st.badge}">${st.label}</span>
                    <strong class="tabular" style="font-size:0.94rem">${escapeHtml(ben.valueLabel)}</strong>
                  </div>
                </div>

                <div class="stepper" aria-label="Application progress">
                  ${stepsLabels.map((lbl, idx) => {
                    const cls = idx < st.step ? "is-done" : idx === st.step ? (app.status === "approved" ? "is-done" : "is-current") : "";
                    return `<div class="step-item ${cls}"><div class="step-bar"></div><span>${lbl}</span></div>`;
                  }).join("")}
                </div>

                <div style="background:var(--surface-subtle);border-radius:10px;padding:10px 13px;font-size:0.84rem;color:var(--text-secondary)">
                  <strong>Note:</strong> ${escapeHtml(app.notes || "No notes added yet.")}
                </div>

                <div class="app-card-footer">
                  <div style="display:flex;gap:8px;flex-wrap:wrap">
                    <button class="btn btn-secondary btn-sm" data-open-benefit="${ben.id}">View Guidelines</button>
                    <button class="btn btn-ghost btn-sm" data-edit-note="${app.id}">Edit Note</button>
                    <button class="btn btn-danger-soft btn-sm" data-withdraw-app="${app.id}">Withdraw</button>
                  </div>
                  ${st.next
                    ? `<button class="btn btn-primary btn-sm" data-advance-app="${app.id}">${st.nextLabel}</button>`
                    : `<span class="badge badge-success">${ICONS.check} Ready to use</span>`}
                </div>
              </article>
            `;
          }).join("")}
        </section>
      ` : `
        <section class="card empty-state">
          ${ICONS.file}
          <h3>No applications in this category</h3>
          <p>Start a new application from the Benefits directory to track your progress here.</p>
          <button class="btn btn-primary btn-sm" data-nav="explore">Browse Benefits</button>
        </section>
      `}
    `;

    root.querySelectorAll("[data-app-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        appStatusTab = btn.dataset.appTab;
        renderApplications(root);
      });
    });

    root.querySelectorAll("[data-advance-app]").forEach(btn => {
      btn.addEventListener("click", () => {
        const app = state.applications.find(a => a.id === btn.dataset.advanceApp);
        if (!app) return;
        const next = STATUS_META[app.status].next;
        if (!next) return;
        app.status = next;
        app.updatedAt = formatToday();
        const ben = DATA.benefits.find(b => b.id === app.benefitId);
        state.notifications.unshift({
          id: "n-" + Date.now(),
          title: `${ben ? ben.title : "Application"} moved to ${STATUS_META[next].label}`,
          body: `Reference ${app.ref} was updated on ${app.updatedAt}.`,
          time: "Just now",
          unread: true,
          type: "update",
          target: "applications"
        });
        saveState();
        syncChrome();
        showToast(`Status updated to ${STATUS_META[next].label}`);
        renderApplications(root);
      });
    });

    root.querySelectorAll("[data-withdraw-app]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = state.applications.findIndex(a => a.id === btn.dataset.withdrawApp);
        if (idx === -1) return;
        const [removed] = state.applications.splice(idx, 1);
        const ben = DATA.benefits.find(b => b.id === removed.benefitId);
        saveState();
        syncChrome();
        showToast(`Withdrew ${ben ? ben.title : "application"}`);
        renderApplications(root);
      });
    });

    root.querySelectorAll("[data-edit-note]").forEach(btn => {
      btn.addEventListener("click", () => {
        const app = state.applications.find(a => a.id === btn.dataset.editNote);
        if (!app) return;
        openModal("Edit Application Note", `
          <form id="note-form" class="form-stack">
            <div class="field">
              <label for="note-textarea">Personal checklist or reminder note</label>
              <textarea id="note-textarea" rows="4" placeholder="Add reminders, submission numbers, or advisor names...">${escapeHtml(app.notes || "")}</textarea>
            </div>
            <div class="modal-footer-actions">
              <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
              <button type="submit" class="btn btn-primary">Save Note</button>
            </div>
          </form>
        `);
        document.getElementById("note-form").addEventListener("submit", (e) => {
          e.preventDefault();
          app.notes = document.getElementById("note-textarea").value.trim();
          app.updatedAt = formatToday();
          saveState();
          closeModal();
          showToast("Application note saved");
          renderApplications(root);
        });
      });
    });
  }

  // =========================================================
  // View: Digital Student ID & Document Vault
  // =========================================================
  function renderWallet(root) {
    const p = state.profile;
    const verifiedCount = state.documents.filter(d => d.status === "verified").length;
    const preparedCount = state.documents.filter(d => d.prepared).length;

    root.innerHTML = `
      <section class="wallet-grid">
        <div class="stack-list" style="gap:16px">
          <div class="id-card" aria-label="Digital student benefit card">
            <div class="id-card-top">
              <div class="id-card-brand">
                <span style="display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:rgba(255,255,255,0.16)">
                  <svg viewBox="0 0 32 32" width="18" height="18" fill="none" stroke="none">
                    <path d="M16 5L3 11.5L16 18L29 11.5L16 5Z" fill="white" />
                    <path d="M8.5 15.8V21.5C8.5 23.8 11.9 25.8 16 25.8C20.1 25.8 23.5 23.8 23.5 21.5V15.8L16 19.5L8.5 15.8Z" fill="#DBEAFE" />
                  </svg>
                </span>
                <span>Eduvia Student Pass</span>
              </div>
              <span class="badge" style="background:rgba(16,185,129,0.22);color:#a7f3d0">Active</span>
            </div>

            <div class="id-card-body">
              <div class="id-student-info">
                <h3>${escapeHtml(p.name)}</h3>
                <p>${escapeHtml(p.school)}</p>
                <p style="margin-top:2px;font-size:0.8rem">${escapeHtml(p.major)} · ${escapeHtml(p.year)}</p>
              </div>
              <div class="id-qr" aria-hidden="true">
                <svg viewBox="0 0 36 36" width="64" height="64" fill="currentColor" stroke="none">
                  <rect x="2" y="2" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.5"/>
                  <rect x="5" y="5" width="4" height="4"/>
                  <rect x="24" y="2" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.5"/>
                  <rect x="27" y="5" width="4" height="4"/>
                  <rect x="2" y="24" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.5"/>
                  <rect x="5" y="27" width="4" height="4"/>
                  <rect x="16" y="3" width="3" height="3"/><rect x="16" y="9" width="3" height="3"/>
                  <rect x="3" y="16" width="3" height="3"/><rect x="9" y="16" width="6" height="3"/>
                  <rect x="18" y="16" width="3" height="6"/><rect x="24" y="16" width="4" height="3"/>
                  <rect x="31" y="16" width="3" height="6"/><rect x="16" y="25" width="5" height="3"/>
                  <rect x="24" y="24" width="3" height="6"/><rect x="29" y="27" width="5" height="3"/>
                </svg>
              </div>
            </div>

            <div class="id-card-meta">
              <div><small>Student ID</small><strong class="tabular">${escapeHtml(p.studentId)}</strong></div>
              <div><small>Status</small><strong>${p.enrollment === "full-time" ? "Full-Time" : "Part-Time"}</strong></div>
              <div><small>Valid Thru</small><strong>May 2027</strong></div>
            </div>
          </div>

          <div class="card card-pad">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px">
              <div>
                <h3 style="font-size:0.96rem;font-weight:700">Verification Readiness</h3>
                <p class="muted-sm">${verifiedCount} of ${state.documents.length} required documents verified</p>
              </div>
              <button class="btn btn-secondary btn-sm" id="wallet-edit-profile" type="button">Edit Profile</button>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${Math.round((verifiedCount / state.documents.length) * 100)}%"></div>
            </div>
          </div>
        </div>

        <div class="card card-pad">
          <div class="document-checklist">
            <div class="section-header" style="margin-bottom:8px">
              <div>
                <h2>Document Preparation Checklist</h2>
                <p>Mark each item when you have it ready. Your checklist is saved on this device.</p>
              </div>
              <span class="badge badge-primary tabular">${preparedCount}/${state.documents.length} ready</span>
            </div>
            <div class="document-checklist-items">
              ${state.documents.map(doc => `
                <label class="document-checklist-item">
                  <input type="checkbox" data-prepared-doc="${doc.id}" ${doc.prepared ? "checked" : ""} />
                  <span class="document-checklist-copy">
                    <strong>${escapeHtml(doc.name)}</strong>
                    <small>${escapeHtml(doc.description || "Gather this document before starting your application.")}</small>
                  </span>
                </label>
              `).join("")}
            </div>
          </div>

          <div class="section-header" style="margin:20px 0 14px">
            <div>
              <h2>Required Documents</h2>
              <p>Review the documents commonly needed for student benefits and keep each one ready to submit.</p>
            </div>
          </div>

          <div class="stack-list">
            ${state.documents.map(doc => {
              const badgeCls = doc.status === "verified" ? "badge-success" : doc.status === "pending" ? "badge-warning" : "badge-danger";
              const label = doc.status === "verified" ? "Verified" : doc.status === "pending" ? "Under Review" : "Missing";
              return `
                <div class="doc-row">
                  <div class="doc-info">
                    <div class="doc-icon">${ICONS.file}</div>
                    <div style="min-width:0">
                      <strong style="display:block;font-size:0.9rem">${escapeHtml(doc.name)}</strong>
                      <span class="doc-description">${escapeHtml(doc.description || "Keep this document available for benefit applications and verification.")}</span>
                      <small class="muted-sm">${escapeHtml(doc.subtitle)} · ${escapeHtml(doc.updatedAt)}</small>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px">
                    <span class="badge ${badgeCls}">${label}</span>
                    ${doc.status === "missing"
                      ? `<button class="btn btn-primary btn-sm" data-upload-doc="${doc.id}">${ICONS.upload}<span>Upload</span></button>`
                      : doc.status === "pending"
                        ? `<button class="btn btn-soft btn-sm" data-verify-doc="${doc.id}">Verify Now</button>`
                        : `<button class="btn btn-ghost btn-sm" data-upload-doc="${doc.id}">Replace</button>`}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
          <p class="muted-sm" style="margin-top:14px">Prototype note: Upload and verification actions are simulated locally in your browser.</p>
        </div>
      </section>
    `;

    root.querySelectorAll("[data-prepared-doc]").forEach(input => {
      input.addEventListener("change", () => {
        const doc = state.documents.find(d => d.id === input.dataset.preparedDoc);
        if (!doc) return;
        doc.prepared = input.checked;
        saveState();
        renderWallet(root);
      });
    });

    document.getElementById("wallet-edit-profile").addEventListener("click", openProfileModal);

    root.querySelectorAll("[data-upload-doc]").forEach(btn => {
      btn.addEventListener("click", () => {
        const doc = state.documents.find(d => d.id === btn.dataset.uploadDoc);
        if (!doc) return;
        doc.status = "pending";
        doc.subtitle = "Uploaded PDF · 528 KB";
        doc.updatedAt = formatToday();
        saveState();
        showToast(`${doc.name} uploaded for review`);
        renderWallet(root);
      });
    });

    root.querySelectorAll("[data-verify-doc]").forEach(btn => {
      btn.addEventListener("click", () => {
        const doc = state.documents.find(d => d.id === btn.dataset.verifyDoc);
        if (!doc) return;
        doc.status = "verified";
        doc.updatedAt = formatToday();
        saveState();
        syncChrome();
        showToast(`${doc.name} verified!`);
        renderWallet(root);
      });
    });
  }

  // =========================================================
  // View: Support & FAQ
  // =========================================================
  function renderSupport(root) {
    const filteredFaqs = DATA.faqs.filter(f =>
      !faqQuery.trim() ||
      f.q.toLowerCase().includes(faqQuery.toLowerCase()) ||
      f.a.toLowerCase().includes(faqQuery.toLowerCase())
    );

    root.innerHTML = `
      <section class="support-grid">
        <div class="stack-list" style="gap:16px">
          <div class="card card-pad">
            <div class="section-header" style="margin-bottom:12px">
              <div>
                <h2>Frequently Asked Questions</h2>
                <p>Quick answers about eligibility, renewals, and privacy</p>
              </div>
            </div>
            <div class="search-field" style="margin-bottom:10px">
              ${ICONS.search}
              <input type="search" id="faq-search" placeholder="Search help topics..." value="${escapeHtml(faqQuery)}" aria-label="Search FAQs" />
            </div>
            <div>
              ${filteredFaqs.length ? filteredFaqs.map((faq, idx) => `
                <div class="faq-item ${openFaqIndex === idx ? "is-open" : ""}">
                  <button class="faq-trigger" type="button" data-faq-idx="${idx}" aria-expanded="${openFaqIndex === idx}">
                    <span>${escapeHtml(faq.q)}</span>
                    ${ICONS.chevronDown}
                  </button>
                  <div class="faq-panel">${escapeHtml(faq.a)}</div>
                </div>
              `).join("") : `<p class="muted-sm" style="padding:14px 0">No matching FAQ items found.</p>`}
            </div>
          </div>

          <div class="card card-pad" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;background:var(--primary-soft);border-color:var(--primary-soft-border)">
            <div>
              <h3 style="font-size:0.98rem;font-weight:700;color:var(--primary)">Urgent Housing or Food Assistance?</h3>
              <p class="muted-sm" style="margin-top:3px">24/7 Campus Student Care Line: <strong>1-800-555-0194</strong></p>
            </div>
            <span class="badge badge-primary">Free &amp; Confidential</span>
          </div>
        </div>

        <div class="stack-list" style="gap:16px">
          <div class="card card-pad">
            <div class="section-header" style="margin-bottom:12px">
              <div>
                <h2>Request Advisor Support</h2>
                <p>Get help with an application, appeal, or missing document</p>
              </div>
            </div>
            <form id="support-form" class="form-stack">
              <div class="field">
                <label for="ticket-topic">Topic</label>
                <select id="ticket-topic" required>
                  <option value="Eligibility Question">Eligibility Question</option>
                  <option value="Document Verification">Document Verification</option>
                  <option value="Grant Appeal">Grant Appeal</option>
                  <option value="Technical Support">Technical Support</option>
                </select>
              </div>
              <div class="field">
                <label for="ticket-subject">Subject</label>
                <input id="ticket-subject" type="text" required placeholder="Briefly describe how we can help" />
              </div>
              <div class="field">
                <label for="ticket-msg">Details</label>
                <textarea id="ticket-msg" rows="3" required placeholder="Share any relevant reference numbers or deadlines..."></textarea>
              </div>
              <button class="btn btn-primary btn-block" type="submit">Submit Request</button>
            </form>
          </div>

          <div class="card card-pad">
            <h3 style="font-size:0.95rem;font-weight:700;margin-bottom:10px">Recent Support Requests</h3>
            <div class="stack-list">
              ${state.tickets.map(t => `
                <div class="list-row">
                  <div class="list-row-main">
                    <strong>${escapeHtml(t.subject)}</strong>
                    <small>${escapeHtml(t.topic)} · ${escapeHtml(t.createdAt)}</small>
                  </div>
                  <span class="badge ${t.status === "Answered" ? "badge-success" : "badge-primary"}">${escapeHtml(t.status)}</span>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </section>
    `;

    document.getElementById("faq-search").addEventListener("input", (e) => {
      faqQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderSupport(root);
      const next = document.getElementById("faq-search");
      next.focus();
      next.setSelectionRange(pos, pos);
    });

    root.querySelectorAll("[data-faq-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.faqIdx);
        openFaqIndex = openFaqIndex === idx ? -1 : idx;
        renderSupport(root);
      });
    });

    document.getElementById("support-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const topic = document.getElementById("ticket-topic").value;
      const subject = document.getElementById("ticket-subject").value.trim();
      if (!subject) return;
      state.tickets.unshift({
        id: "t-" + Date.now(),
        topic,
        subject,
        status: "Open",
        createdAt: formatToday()
      });
      saveState();
      showToast("Support request submitted! An advisor will respond shortly.");
      renderSupport(root);
    });
  }

  // =========================================================
  // Modals & Drawers
  // =========================================================
  const modalOverlay = document.getElementById("modal-overlay");
  const modalEl = document.getElementById("app-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");

  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalOverlay.hidden = false;
    modalEl.hidden = false;
    modalBody.querySelectorAll("[data-close-modal]").forEach(b => b.addEventListener("click", closeModal));
  }

  function closeModal() {
    modalOverlay.hidden = true;
    modalEl.hidden = true;
  }

  function openBenefitModal(benefitId) {
    const b = getEnrichedBenefits().find(x => x.id === benefitId);
    if (!b) return;
    const matchCls = b.match.score >= 85 ? "badge-success" : b.match.score >= 72 ? "badge-primary" : "badge-neutral";

    openModal(b.title, `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:12px">
          <div class="benefit-icon tone-${b.tone}" style="width:46px;height:46px">${ICONS[b.icon] || ICONS.award}</div>
          <div>
            <div style="font-size:0.82rem;color:var(--text-muted)">${escapeHtml(b.provider)}</div>
            <div style="font-size:1.15rem;font-weight:800" class="tabular">${escapeHtml(b.valueLabel)}</div>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <span class="badge ${matchCls}">${b.match.score}% match</span>
          <span class="badge ${b.urgent ? "badge-warning" : "badge-neutral"}">${b.deadline ? `Due ${escapeHtml(b.deadlineLabel)}` : "Rolling"}</span>
        </div>
      </div>

      <div class="detail-section-box">
        <div class="detail-section-head">
          ${ICONS.award}
          <h3>Purpose</h3>
          ${renderInfoBookmarkButton(b, "purpose")}
        </div>
        <p>${escapeHtml(b.purpose || b.description)}</p>
      </div>

      <div class="detail-section-box">
        <div class="detail-section-head">
          ${ICONS.checkCircle}
          <h3>Eligibility Requirements</h3>
          <span class="badge ${b.match.eligible ? "badge-success" : "badge-warning"}">${b.match.eligible ? "Likely Eligible" : "Check Criteria"}</span>
          ${renderInfoBookmarkButton(b, "eligibility")}
        </div>
        <ul class="check-list">
          ${b.eligibility.map(item => `<li>${ICONS.checkCircle}<span>${escapeHtml(item)}</span></li>`).join("")}
        </ul>
      </div>

      <div class="detail-section-box">
        <div class="detail-section-head">
          ${ICONS.file}
          <h3>Required Documents</h3>
          ${renderInfoBookmarkButton(b, "documents")}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          ${b.documents.map(doc => {
            const matchDoc = state.documents.find(d => d.name.toLowerCase().includes(doc.toLowerCase().split(" ")[0]));
            const ok = matchDoc && matchDoc.status === "verified";
            return `<span class="badge ${ok ? "badge-success" : "badge-neutral"}">${ok ? "✓ Verified: " : "• Needed: "}${escapeHtml(doc)}</span>`;
          }).join("")}
        </div>
      </div>

      <div class="detail-section-box">
        <div class="detail-section-head">
          ${ICONS.checkCircle}
          <h3>Step-by-Step Application Guidance</h3>
          ${renderInfoBookmarkButton(b, "guidance")}
        </div>
        <p class="procedure-intro">Follow these ${b.steps.length} steps to prepare and complete your ${escapeHtml(b.title)} application.</p>
        <ol class="procedure-list" aria-label="Application steps for ${escapeHtml(b.title)}">
          ${b.steps.map((st, idx) => `
            <li>
              <span class="procedure-num" aria-label="Step ${idx + 1}">${idx + 1}</span>
              <span>${escapeHtml(st)}</span>
            </li>
          `).join("")}
        </ol>
      </div>

      <div class="detail-section-box">
        <div class="detail-section-head">
          ${ICONS.clock}
          <h3>Deadline</h3>
          ${renderInfoBookmarkButton(b, "deadline")}
        </div>
        <p>${b.deadline ? `Submit by ${escapeHtml(b.deadlineLabel)}.` : "Applications are accepted on a rolling basis."}</p>
      </div>

      <div class="modal-footer-actions">
        <button type="button" class="btn btn-secondary" id="modal-save-btn">
          ${ICONS.bookmark}
          <span>${b.isSaved ? "Saved" : "Save Benefit"}</span>
        </button>
        ${b.application
          ? `<button type="button" class="btn btn-primary" id="modal-go-apps">View Application (${STATUS_META[b.application.status].label})</button>`
          : `<button type="button" class="btn btn-primary" id="modal-apply-btn">Start Application</button>`}
      </div>
    `);

    document.getElementById("modal-save-btn").addEventListener("click", () => {
      toggleSave(b.id);
      openBenefitModal(b.id);
    });

    modalBody.querySelectorAll("[data-toggle-info-save]").forEach(btn => {
      btn.addEventListener("click", () => {
        toggleInfoSave(btn.dataset.toggleInfoSave, btn.dataset.infoSection);
        openBenefitModal(b.id);
      });
    });

    const applyBtn = document.getElementById("modal-apply-btn");
    if (applyBtn) {
      applyBtn.addEventListener("click", () => {
        const ref = "EDV-" + Math.floor(50000 + Math.random() * 45000);
        state.applications.unshift({
          id: "app-" + Date.now(),
          benefitId: b.id,
          status: "draft",
          updatedAt: formatToday(),
          ref,
          notes: "Created from benefit details. Review required documents before submitting."
        });
        saveState();
        syncChrome();
        closeModal();
        showToast(`Draft created for ${b.title}`);
        navigate("applications");
      });
    }

    const goApps = document.getElementById("modal-go-apps");
    if (goApps) {
      goApps.addEventListener("click", () => {
        closeModal();
        navigate("applications");
      });
    }
  }

  function openProfileModal() {
    const p = state.profile;
    openModal("Student Profile", `
      <form id="profile-form" class="form-stack">
        <div class="field-grid-2">
          <div class="field">
            <label for="prof-name">Full Name</label>
            <input id="prof-name" type="text" required value="${escapeHtml(p.name)}" />
          </div>
          <div class="field">
            <label for="prof-email">Student Email (.edu)</label>
            <input id="prof-email" type="email" required value="${escapeHtml(p.email)}" />
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label for="prof-school">School / University</label>
            <input id="prof-school" type="text" required value="${escapeHtml(p.school)}" />
          </div>
          <div class="field">
            <label for="prof-major">Major / Program</label>
            <input id="prof-major" type="text" required value="${escapeHtml(p.major)}" />
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field">
            <label for="prof-year">Academic Standing</label>
            <select id="prof-year">
              ${["Freshman", "Sophomore", "Junior", "Senior", "Graduate"].map(y => `<option ${p.year === y ? "selected" : ""}>${y}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="prof-id">Student ID</label>
            <input id="prof-id" type="text" value="${escapeHtml(p.studentId)}" />
          </div>
        </div>
        <div class="modal-footer-actions">
          ${isAuthenticated() ? `<button type="button" class="btn btn-danger-soft" id="modal-logout-btn" style="margin-right:auto">Log Out</button>` : `<button type="button" class="btn btn-soft" id="modal-login-btn" style="margin-right:auto">Sign In</button>`}
          <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>
    `);

    document.getElementById("modal-logout-btn")?.addEventListener("click", logoutUser);
    document.getElementById("modal-login-btn")?.addEventListener("click", () => {
      closeModal();
      navigate("login");
    });

    document.getElementById("profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.profile.name = document.getElementById("prof-name").value.trim() || p.name;
      state.profile.email = document.getElementById("prof-email").value.trim() || p.email;
      state.profile.school = document.getElementById("prof-school").value.trim() || p.school;
      state.profile.major = document.getElementById("prof-major").value.trim() || p.major;
      state.profile.year = document.getElementById("prof-year").value;
      state.profile.studentId = document.getElementById("prof-id").value.trim() || p.studentId;
      saveState();
      syncChrome();
      closeModal();
      showToast("Student profile saved");
      renderView();
    });
  }

  // Notifications Drawer
  const notifOverlay = document.getElementById("notif-overlay");
  const notifDrawer = document.getElementById("notif-drawer");

  function openNotifs() {
    renderNotifList();
    notifOverlay.hidden = false;
    notifDrawer.hidden = false;
  }

  function closeNotifs() {
    notifOverlay.hidden = true;
    notifDrawer.hidden = true;
  }

  function renderNotifList() {
    const container = document.getElementById("notif-list");
    const typeLabels = { update: "Important update", reminder: "Reminder", "new-benefit": "New benefit" };
    const filters = [
      ["all", "All"],
      ["update", "Updates"],
      ["reminder", "Reminders"],
      ["new-benefit", "New benefits"]
    ];
    const filtered = state.notifications.filter(item =>
      (notificationTypeFilter === "all" || item.type === notificationTypeFilter) &&
      (!notificationUnreadOnly || item.unread)
    );

    container.innerHTML = `
      <div class="notif-controls">
        <div class="chips-row" role="group" aria-label="Filter notifications by type">
          ${filters.map(([type, label]) => `
            <button class="chip ${notificationTypeFilter === type ? "is-active" : ""}" type="button" data-notif-filter="${type}" aria-pressed="${notificationTypeFilter === type}">${label}</button>
          `).join("")}
        </div>
        <label class="notif-unread-toggle">
          <input id="notif-unread-only" type="checkbox" ${notificationUnreadOnly ? "checked" : ""} />
          <span>Unread only</span>
        </label>
      </div>
      <p class="notif-results-count">Showing ${filtered.length} of ${state.notifications.length} notifications</p>
      ${filtered.length ? filtered.map(n => `
        <button class="notif-item ${n.unread ? "is-unread" : ""}" type="button" data-notif-id="${escapeHtml(n.id)}" aria-label="${escapeHtml(n.title)}${n.unread ? ", unread" : ""}">
          <span class="notif-item-heading">
            <strong>${escapeHtml(n.title)}</strong>
            <span class="badge ${n.type === "reminder" ? "badge-warning" : n.type === "new-benefit" ? "badge-success" : "badge-primary"}">${typeLabels[n.type] || "Update"}</span>
          </span>
          <p>${escapeHtml(n.body)}</p>
          <small>${escapeHtml(n.time || "Recently")}${n.unread ? " · Unread" : ""}</small>
        </button>
      `).join("") : `
        <div class="notif-empty">
          <span class="activity-icon tone-blue">${ICONS.checkCircle}</span>
          <strong>${notificationUnreadOnly ? "You're all caught up" : "No notifications in this category"}</strong>
          <p>${notificationUnreadOnly ? "There are no unread notifications right now." : "Updates, reminders, and new benefits will appear here."}</p>
        </div>
      `}
    `;

    container.querySelectorAll("[data-notif-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        notificationTypeFilter = btn.dataset.notifFilter;
        renderNotifList();
      });
    });

    document.getElementById("notif-unread-only").addEventListener("change", event => {
      notificationUnreadOnly = event.target.checked;
      renderNotifList();
    });

    container.querySelectorAll("[data-notif-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = state.notifications.find(x => x.id === btn.dataset.notifId);
        if (item) item.unread = false;
        saveState();
        syncChrome();
        closeNotifs();
        if (item?.benefitId) {
          navigate("explore");
          openBenefitModal(item.benefitId);
        } else {
          navigate(item?.target || "dashboard");
        }
      });
    });

    const markAllReadButton = document.getElementById("mark-all-read");
    if (markAllReadButton) markAllReadButton.hidden = !state.notifications.some(item => item.unread);
  }

  function toggleSave(benefitId) {
    const idx = state.savedIds.indexOf(benefitId);
    if (idx >= 0) {
      state.savedIds.splice(idx, 1);
      showToast("Removed from saved benefits");
    } else {
      state.savedIds.push(benefitId);
      showToast("Saved to your benefits list");
    }
    saveState();
    renderView();
  }

  function getBenefitInfo(benefit, section) {
    const info = {
      purpose: { label: "Purpose", detail: benefit.purpose || benefit.description },
      eligibility: { label: "Eligibility requirements", detail: (benefit.eligibility || []).join(" • ") },
      documents: { label: "Required documents", detail: (benefit.documents || []).join(" • ") },
      guidance: { label: "Application guidance", detail: (benefit.steps || []).join(" ") },
      deadline: { label: "Deadline", detail: benefit.deadline ? `Submit by ${benefit.deadlineLabel}.` : "Applications are accepted on a rolling basis." }
    };
    return info[section] || null;
  }

  function renderInfoBookmarkButton(benefit, section) {
    const info = getBenefitInfo(benefit, section);
    const id = `${benefit.id}:${section}`;
    const isSaved = state.savedInfo.some(item => item.id === id);
    return `
      <button type="button" class="btn btn-ghost btn-sm info-bookmark-btn" data-toggle-info-save="${escapeHtml(benefit.id)}" data-info-section="${section}" aria-pressed="${isSaved}" aria-label="${isSaved ? "Remove saved" : "Save"} ${escapeHtml(info.label)}">
        ${ICONS.bookmark}<span>${isSaved ? "Saved" : "Save info"}</span>
      </button>
    `;
  }

  function toggleInfoSave(benefitId, section) {
    const id = `${benefitId}:${section}`;
    const index = state.savedInfo.findIndex(item => item.id === id);
    if (index >= 0) {
      state.savedInfo.splice(index, 1);
      showToast("Information bookmark removed");
    } else {
      state.savedInfo.push({ id, benefitId, section, savedAt: formatToday() });
      showToast("Important information saved");
    }
    saveState();
  }

  // =========================================================
  // View: Activities (Timeline + Applications Quick Manage)
  // =========================================================
  function renderLearningActivity() {
    const activity = learningActivity;
    const total = LEARNING_QUESTIONS.length;
    if (activity.complete) {
      const strongResult = activity.score >= 4;
      return `
        <section class="card card-pad learning-card" aria-labelledby="learning-title">
          <div class="learning-complete">
            <span class="learning-result-icon ${strongResult ? "is-success" : ""}">${ICONS.checkCircle}</span>
            <div>
              <span class="eyebrow">Learning activity complete</span>
              <h2 id="learning-title">Your score: ${activity.score} / ${total} (${Math.round(activity.score / total * 100)}%)</h2>
              <p>${strongResult ? "Great work. You know the key steps for preparing a student benefit application." : "Nice effort. Review the explanations and try again to strengthen your application know-how."}</p>
            </div>
            <button class="btn btn-primary btn-sm" type="button" data-learning-restart>Try Again</button>
          </div>
          <div class="learning-results" aria-label="Answer review">
            ${LEARNING_QUESTIONS.map((question, index) => {
              const selectedAnswer = activity.answers[index];
              const isCorrect = selectedAnswer === question.answer;
              return `
                <article class="learning-result-item ${isCorrect ? "is-correct" : "is-wrong"}">
                  <div class="learning-result-head">
                    <span class="badge ${isCorrect ? "badge-success" : "badge-warning"}">${isCorrect ? "Correct" : "Review"}</span>
                    <span class="muted-sm">Question ${index + 1}</span>
                  </div>
                  <h3>${escapeHtml(question.prompt)}</h3>
                  <div class="learning-answer-summary">
                    <p><strong>Your answer</strong><span>${escapeHtml(question.choices[selectedAnswer] ?? "No answer")}</span></p>
                    <p><strong>Correct answer</strong><span>${escapeHtml(question.choices[question.answer])}</span></p>
                  </div>
                  <p class="learning-result-feedback"><strong>Feedback:</strong> ${escapeHtml(question.explanation)}</p>
                </article>
              `;
            }).join("")}
          </div>
        </section>
      `;
    }

    const question = LEARNING_QUESTIONS[activity.questionIndex];
    const progress = Math.round(((activity.questionIndex + 1) / total) * 100);
    return `
      <section class="card card-pad learning-card" aria-labelledby="learning-title">
        <div class="learning-heading">
          <div>
            <span class="eyebrow">Student benefits learning activity</span>
            <h2 id="learning-title">Benefit Basics</h2>
            <p>Practice checking eligibility, preparing documents, meeting deadlines, and protecting your information.</p>
            <p class="learning-instructions"><strong>Instructions:</strong> Choose one answer. Read the feedback, then continue to the next question.</p>
          </div>
          <span class="badge badge-primary tabular">Question ${activity.questionIndex + 1} of ${total}</span>
        </div>
        <div class="learning-progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${activity.questionIndex + 1}">
          <span style="width:${progress}%"></span>
        </div>
        <h3 class="learning-question">${escapeHtml(question.prompt)}</h3>
        <div class="learning-options">
          ${question.choices.map((choice, index) => {
            const answered = activity.selectedAnswer !== null;
            const isCorrect = answered && index === question.answer;
            const isWrongPick = answered && index === activity.selectedAnswer && !isCorrect;
            return `
              <button type="button" class="learning-option ${isCorrect ? "is-correct" : ""} ${isWrongPick ? "is-wrong" : ""}" data-learning-answer="${index}" aria-pressed="${activity.selectedAnswer === index}" ${answered ? "disabled" : ""}>
                <span class="learning-option-marker">${String.fromCharCode(65 + index)}</span>
                <span>${escapeHtml(choice)}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${activity.selectedAnswer !== null ? `
          <div class="learning-feedback ${activity.selectedAnswer === question.answer ? "is-correct" : "is-wrong"}" role="status">
            <strong>${activity.selectedAnswer === question.answer ? "Correct!" : "Not quite"}</strong>
            <span>${escapeHtml(question.explanation)}</span>
          </div>
          <button class="btn btn-primary btn-sm learning-next" type="button" data-learning-next>${activity.questionIndex === total - 1 ? "See My Score" : "Next Question"}</button>
        ` : ""}
      </section>
    `;
  }

  function renderSavedItemsSection() {
    const savedBenefits = state.savedIds
      .map(id => DATA.benefits.find(benefit => benefit.id === id))
      .filter(Boolean);
    const savedInfo = state.savedInfo
      .map(item => {
        const benefit = DATA.benefits.find(entry => entry.id === item.benefitId);
        const info = benefit && getBenefitInfo(benefit, item.section);
        return benefit && info ? { ...item, benefit, info } : null;
      })
      .filter(Boolean);
    const total = savedBenefits.length + savedInfo.length;

    return `
      <section class="card card-pad saved-items-panel" aria-labelledby="saved-items-title">
        <div class="section-header">
          <div>
            <h2 id="saved-items-title">Saved Items</h2>
            <p>Your bookmarked benefits and important information, ready to revisit.</p>
          </div>
          <span class="badge badge-violet tabular">${total} saved</span>
        </div>
        ${total ? `
          <div class="saved-items-list">
            ${savedBenefits.map(benefit => `
              <article class="saved-item-row">
                <span class="saved-item-icon tone-${benefit.tone}">${ICONS[benefit.icon] || ICONS.award}</span>
                <div class="saved-item-copy">
                  <div class="saved-item-heading">
                    <strong>${escapeHtml(benefit.title)}</strong>
                    <span class="badge badge-primary">Benefit</span>
                  </div>
                  <p class="saved-item-detail">${escapeHtml(benefit.provider)} · ${escapeHtml(benefit.valueLabel)} · ${benefit.deadline ? `Due ${escapeHtml(benefit.deadlineLabel)}` : "Rolling"}</p>
                </div>
                <div class="saved-item-actions">
                  <button class="btn btn-soft btn-sm" type="button" data-open-benefit="${escapeHtml(benefit.id)}">Open</button>
                  <button class="btn btn-ghost btn-sm" type="button" data-toggle-save="${escapeHtml(benefit.id)}">Remove</button>
                </div>
              </article>
            `).join("")}
            ${savedInfo.map(item => `
              <article class="saved-item-row">
                <span class="saved-item-icon tone-violet">${ICONS.bookmark}</span>
                <div class="saved-item-copy">
                  <div class="saved-item-heading">
                    <strong>${escapeHtml(item.info.label)} · ${escapeHtml(item.benefit.title)}</strong>
                    <span class="badge badge-violet">Information</span>
                  </div>
                  <p class="saved-item-detail">${escapeHtml(item.info.detail)}</p>
                </div>
                <div class="saved-item-actions">
                  <button class="btn btn-soft btn-sm" type="button" data-open-benefit="${escapeHtml(item.benefit.id)}">Open</button>
                  <button class="btn btn-ghost btn-sm" type="button" data-remove-info="${escapeHtml(item.id)}">Remove</button>
                </div>
              </article>
            `).join("")}
          </div>
        ` : `
          <div class="saved-items-empty">
            <span class="saved-item-icon tone-violet">${ICONS.bookmark}</span>
            <div>
              <strong>No saved items yet</strong>
              <p>Bookmark a benefit or save a useful section from its details to keep it here.</p>
            </div>
            <button class="btn btn-primary btn-sm" type="button" data-nav="explore">Explore Benefits</button>
          </div>
        `}
      </section>
    `;
  }

  function renderActivities(root) {
    const items = [];

    state.applications.forEach(app => {
      const ben = DATA.benefits.find(b => b.id === app.benefitId);
      if (!ben) return;
      const st = STATUS_META[app.status];
      items.push({
        type: "applications",
        title: `${ben.title} — ${st.label}`,
        detail: `Ref ${app.ref} · ${app.notes || "Application updated"}`,
        meta: app.updatedAt,
        badge: st.badge,
        badgeText: st.label,
        icon: ben.icon || "file",
        tone: ben.tone || "blue",
        action: { label: "Manage", nav: "applications" }
      });
    });

    state.documents.forEach(doc => {
      const tone = doc.status === "verified" ? "green" : doc.status === "pending" ? "amber" : "red";
      const badge = doc.status === "verified" ? "badge-success" : doc.status === "pending" ? "badge-warning" : "badge-danger";
      const label = doc.status === "verified" ? "Verified" : doc.status === "pending" ? "Under Review" : "Action Needed";
      items.push({
        type: "documents",
        title: `Document: ${doc.name}`,
        detail: doc.subtitle,
        meta: doc.updatedAt,
        badge,
        badgeText: label,
        icon: "file",
        tone,
        action: { label: "Open Vault", nav: "wallet" }
      });
    });

    state.savedIds.forEach(id => {
      const ben = DATA.benefits.find(b => b.id === id);
      if (!ben) return;
      items.push({
        type: "saved",
        title: `Saved: ${ben.title}`,
        detail: `${ben.provider} · ${ben.valueLabel}`,
        meta: ben.deadline ? `Due ${ben.deadlineLabel}` : "Rolling",
        badge: "badge-violet",
        badgeText: "Saved",
        icon: "bookmark",
        tone: "violet",
        action: { label: "View", benefitId: ben.id }
      });
    });

    state.savedInfo.forEach(saved => {
      const ben = DATA.benefits.find(b => b.id === saved.benefitId);
      const info = ben && getBenefitInfo(ben, saved.section);
      if (!ben || !info) return;
      items.push({
        type: "savedInfo",
        title: `${info.label}: ${ben.title}`,
        detail: info.detail,
        meta: `Saved ${saved.savedAt || "for later"}`,
        badge: "badge-violet",
        badgeText: "Saved Info",
        icon: "bookmark",
        tone: "violet",
        action: { label: "Open Benefit", benefitId: ben.id }
      });
    });

    const filtered = activityFilter === "all"
      ? items
      : items.filter(i => i.type === activityFilter);

    root.innerHTML = `
      ${renderSavedItemsSection()}
      ${renderLearningActivity()}

      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div class="chips-row" role="group" aria-label="Filter activities">
          ${[
            ["all", `All (${items.length})`],
            ["applications", `Applications (${items.filter(i => i.type === "applications").length})`],
            ["documents", `Documents (${items.filter(i => i.type === "documents").length})`],
            ["saved", `Saved Benefits (${items.filter(i => i.type === "saved").length})`],
            ["savedInfo", `Saved Info (${items.filter(i => i.type === "savedInfo").length})`]
          ].map(([key, label]) => `
            <button type="button" class="chip ${activityFilter === key ? "is-active" : ""}" data-act-filter="${key}">${label}</button>
          `).join("")}
        </div>
        <button class="btn btn-primary btn-sm" data-nav="applications" type="button">
          ${ICONS.file}
          <span>Manage Applications</span>
        </button>
      </div>

      ${filtered.length ? `
        <section class="card card-pad">
          <div class="activity-timeline">
            ${filtered.map(item => `
              <div class="activity-row">
                <div class="activity-icon tone-${item.tone}">${ICONS[item.icon] || ICONS.activity}</div>
                <div class="activity-body">
                  <div class="activity-head">
                    <strong>${escapeHtml(item.title)}</strong>
                    <span class="badge ${item.badge}">${escapeHtml(item.badgeText)}</span>
                  </div>
                  <p>${escapeHtml(item.detail)}</p>
                  <small class="muted-sm">${escapeHtml(item.meta)}</small>
                </div>
                ${item.action.nav
                  ? `<button class="btn btn-secondary btn-sm" data-nav="${item.action.nav}" type="button">${item.action.label}</button>`
                  : `<button class="btn btn-soft btn-sm" data-open-benefit="${item.action.benefitId}" type="button">${item.action.label}</button>`}
              </div>
            `).join("")}
          </div>
        </section>
      ` : `
        <section class="card empty-state">
          ${ICONS.activity}
          <h3>No activities here yet</h3>
          <p>Start exploring benefits or uploading documents to see your timeline update.</p>
          <button class="btn btn-primary btn-sm" data-nav="explore" type="button">Browse Student Benefits</button>
        </section>
      `}
    `;

    root.querySelectorAll("[data-act-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        activityFilter = btn.dataset.actFilter;
        renderActivities(root);
      });
    });

    root.querySelectorAll("[data-remove-info]").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = state.savedInfo.find(saved => saved.id === btn.dataset.removeInfo);
        if (!item) return;
        toggleInfoSave(item.benefitId, item.section);
        renderActivities(root);
      });
    });

    root.querySelectorAll("[data-learning-answer]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (learningActivity.selectedAnswer !== null) return;
        const answer = Number(btn.dataset.learningAnswer);
        learningActivity.selectedAnswer = answer;
        learningActivity.answers[learningActivity.questionIndex] = answer;
        if (answer === LEARNING_QUESTIONS[learningActivity.questionIndex].answer) learningActivity.score++;
        saveState();
        renderActivities(root);
      });
    });

    root.querySelector("[data-learning-next]")?.addEventListener("click", () => {
      if (learningActivity.questionIndex === LEARNING_QUESTIONS.length - 1) {
        learningActivity.complete = true;
      } else {
        learningActivity.questionIndex++;
        learningActivity.selectedAnswer = null;
      }
      saveState();
      renderActivities(root);
    });

    root.querySelector("[data-learning-restart]")?.addEventListener("click", () => {
      learningActivity = createLearningActivityState();
      state.learningActivity = learningActivity;
      saveState();
      renderActivities(root);
    });
  }

  // =========================================================
  // View: Progress Overview
  // =========================================================
  function renderProgress(root) {
    const benefits = getEnrichedBenefits();
    const eligible = benefits.filter(b => b.match.eligible);
    const totalAnnual = eligible.reduce((s, b) => s + b.valueAnnual, 0);
    const verifiedDocs = state.documents.filter(d => d.status === "verified").length;
    const docPct = Math.round((verifiedDocs / Math.max(1, state.documents.length)) * 100);
    const approvedApps = state.applications.filter(a => a.status === "approved").length;
    const appPct = state.applications.length
      ? Math.round((approvedApps / state.applications.length) * 100)
      : 0;
    const eligPct = state.quizCompleted ? 100 : 40;
    const overallPct = Math.round((docPct + appPct + eligPct) / 3);
    const learningAnswered = learningActivity.answers.filter(answer => answer !== null).length;
    const learningTotal = LEARNING_QUESTIONS.length;
    const learningPct = Math.round((learningAnswered / learningTotal) * 100);

    const claimedValue = state.applications
      .filter(a => a.status === "approved")
      .reduce((sum, a) => sum + (DATA.benefits.find(b => b.id === a.benefitId)?.valueAnnual || 0), 0);

    const milestones = [
      { label: "Profile & Eligibility Check", detail: state.quizCompleted ? "Completed — matches up to date" : "Finish quick 3-step quiz", pct: eligPct, nav: "eligibility", tone: "blue" },
      { label: "Documents Verified", detail: `${verifiedDocs} of ${state.documents.length} required files verified`, pct: docPct, nav: "wallet", tone: "green" },
      { label: "Applications Approved", detail: `${approvedApps} of ${state.applications.length} active applications approved`, pct: appPct, nav: "activities", tone: "violet" }
    ];

    const categoryRows = DATA.categories
      .filter(c => c.id !== "all")
      .map(cat => {
        const allInCat = benefits.filter(b => b.category === cat.id);
        const eligInCat = allInCat.filter(b => b.match.eligible).length;
        const pct = allInCat.length ? Math.round((eligInCat / allInCat.length) * 100) : 0;
        return { label: cat.label, eligInCat, total: allInCat.length, pct };
      });

    root.innerHTML = `
      <section class="hero-banner" aria-label="Overall progress summary">
        <div class="hero-content">
          <div class="verified-pill">
            ${ICONS.shield}
            <span>Overall Readiness: ${overallPct}%</span>
          </div>
          <h2>You're ${overallPct}% through unlocking your student benefits.</h2>
          <p>Keep verifying documents and completing applications to maximize your ${formatCurrency(totalAnnual)} in estimated annual student savings.</p>
          <div class="hero-actions">
            <button class="btn hero-btn-primary" data-nav="explore">
              ${ICONS.award}
              <span>Browse Student Benefits</span>
            </button>
            <button class="btn hero-btn-ghost" data-nav="wallet">
              ${ICONS.upload}
              <span>Upload Documents</span>
            </button>
          </div>
        </div>
        <div class="hero-savings-box">
          <span>Approved Savings</span>
          <strong class="tabular">${formatCurrency(claimedValue)}</strong>
          <small>of ${formatCurrency(totalAnnual)} eligible / yr</small>
        </div>
      </section>

      <section class="kpi-grid" aria-label="Progress metrics">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Eligible Benefits</span><span class="kpi-icon tone-blue">${ICONS.award}</span></div>
          <div class="kpi-value tabular">${eligible.length}</div>
          <div class="kpi-sub">Matched to your profile</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Docs Verified</span><span class="kpi-icon tone-green">${ICONS.shield}</span></div>
          <div class="kpi-value tabular">${verifiedDocs}/${state.documents.length}</div>
          <div class="kpi-sub">${docPct}% complete</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Apps Approved</span><span class="kpi-icon tone-violet">${ICONS.checkCircle}</span></div>
          <div class="kpi-value tabular">${approvedApps}/${state.applications.length}</div>
          <div class="kpi-sub">${appPct}% approval rate</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Saved Benefits</span><span class="kpi-icon tone-amber">${ICONS.bookmark}</span></div>
          <div class="kpi-value tabular">${state.savedIds.length}</div>
          <div class="kpi-sub">Bookmarked for later</div>
        </div>
      </section>

      <section class="dashboard-split">
        <div class="card card-pad">
          <div class="section-header" style="margin-bottom:14px">
            <div>
              <h2>Milestone Checklist</h2>
              <p>Complete each area to speed up approvals</p>
            </div>
          </div>
          <div class="stack-list" style="gap:16px">
            ${milestones.map(m => `
              <div class="progress-item">
                <div class="progress-item-top">
                  <div>
                    <strong>${escapeHtml(m.label)}</strong>
                    <small class="muted-sm">${escapeHtml(m.detail)}</small>
                  </div>
                  <div style="display:flex;align-items:center;gap:10px">
                    <span class="badge badge-neutral tabular">${m.pct}%</span>
                    <button class="btn btn-secondary btn-sm" data-nav="${m.nav}" type="button">Open</button>
                  </div>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${m.pct}%"></div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="card card-pad">
          <div class="section-header" style="margin-bottom:14px">
            <div>
              <h2>Eligibility by Category</h2>
              <p>Matched programs per benefit area</p>
            </div>
          </div>
          <div class="stack-list" style="gap:14px">
            ${categoryRows.map(c => `
              <div class="progress-item">
                <div class="progress-item-top">
                  <span style="font-size:0.88rem;font-weight:600">${escapeHtml(c.label)}</span>
                  <small class="muted-sm tabular">${c.eligInCat}/${c.total} matched</small>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${c.pct}%"></div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="card card-pad learning-progress-panel" aria-labelledby="learning-progress-title">
        <div class="section-header">
          <div>
            <h2 id="learning-progress-title">Learning Activity Progress</h2>
            <p>Track completed activities and your Benefit Basics learning progress.</p>
          </div>
          <span class="badge ${learningActivity.complete ? "badge-success" : "badge-primary"}">${learningActivity.complete ? "1 of 1 activity completed" : "0 of 1 activities completed"}</span>
        </div>
        <div class="learning-progress-summary">
          <div class="learning-progress-icon">${ICONS.book}</div>
          <div class="learning-progress-details">
            <div class="learning-progress-title-row">
              <strong>Benefit Basics</strong>
              <span class="muted-sm tabular">${learningActivity.complete ? `${learningActivity.score}/${learningTotal} correct` : `${learningAnswered}/${learningTotal} questions answered`}</span>
            </div>
            <div class="progress-track" role="progressbar" aria-label="Benefit Basics learning progress" aria-valuemin="0" aria-valuemax="${learningTotal}" aria-valuenow="${learningAnswered}">
              <div class="progress-fill" style="width:${learningPct}%"></div>
            </div>
            <small class="muted-sm">${learningActivity.complete ? "Completed. Review the answer explanations any time." : learningAnswered ? "In progress. Your answers are saved on this device." : "Not started yet. Learn about eligibility, documents, deadlines, and privacy."}</small>
          </div>
          <button class="btn ${learningActivity.complete ? "btn-secondary" : "btn-primary"} btn-sm" type="button" data-nav="activities">${learningActivity.complete ? "Review Results" : learningAnswered ? "Continue Activity" : "Start Activity"}</button>
        </div>
      </section>
    `;

    document.getElementById("dash-open-notifs")?.addEventListener("click", openNotifs);
    root.querySelectorAll("[data-dash-notif]").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = state.notifications.find(x => x.id === btn.dataset.dashNotif);
        if (item) item.unread = false;
        saveState();
        syncChrome();
        navigate(btn.dataset.dashTarget || "dashboard");
      });
    });
  }

  // =========================================================
  // View: Student Registration Page
  // =========================================================
  let registerComplete = false;

  function evaluatePassword(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const map = [
      { label: "Too short", cls: "" },
      { label: "Weak", cls: "weak" },
      { label: "Fair", cls: "fair" },
      { label: "Good", cls: "good" },
      { label: "Strong", cls: "strong" }
    ];
    return { score, ...map[score] };
  }

  function renderRegister(root) {
    if (registerComplete) {
      root.innerHTML = `
        <section class="card card-pad register-success" style="max-width:560px;margin:12px auto">
          <div class="register-success-icon">${ICONS.checkCircle}</div>
          <h2 style="font-size:1.35rem;font-weight:800;letter-spacing:-0.02em">Welcome to Eduvia, ${escapeHtml(state.profile.name.split(" ")[0])}!</h2>
          <p class="muted-sm" style="max-width:420px">Your student account for <strong>${escapeHtml(state.profile.school)}</strong> (${escapeHtml(state.profile.major)} · ${escapeHtml(state.profile.year)}) is ready. Your digital student ID and benefit matches have been updated.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px">
            <button class="btn btn-primary" data-nav="explore" type="button">Explore Student Benefits</button>
            <button class="btn btn-secondary" data-nav="eligibility" type="button">Check Eligibility</button>
            <button class="btn btn-ghost" id="reg-edit-again" type="button">Register Another Student</button>
          </div>
        </section>
      `;
      document.getElementById("reg-edit-again").addEventListener("click", () => {
        registerComplete = false;
        renderRegister(root);
      });
      return;
    }

    const p = state.profile;
    root.innerHTML = `
      <section class="register-layout">
        <aside class="register-aside" aria-label="Why create an Eduvia account">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,0.16);display:grid;place-items:center">
              <svg viewBox="0 0 32 32" width="22" height="22" fill="none" stroke="none">
                <path d="M16 5L3 11.5L16 18L29 11.5L16 5Z" fill="white" />
                <path d="M8.5 15.8V21.5C8.5 23.8 11.9 25.8 16 25.8C20.1 25.8 23.5 23.8 23.5 21.5V15.8L16 19.5L8.5 15.8Z" fill="#BFDBFE" />
              </svg>
            </span>
            <strong style="font-size:1.1rem">Eduvia Account</strong>
          </div>
          <h2>One profile for every student grant, discount, and perk.</h2>
          <p>Create your free student account in under a minute to save benefits, track applications, and carry your digital student pass anywhere.</p>
          <ul class="register-perks">
            <li>${ICONS.checkCircle}<span>Instant eligibility matching tailored to your degree and enrollment</span></li>
            <li>${ICONS.checkCircle}<span>Secure document checklist &amp; application progress tracking</span></li>
            <li>${ICONS.checkCircle}<span>Free 1-on-1 advisor support for grants and deadline alerts</span></li>
          </ul>
          <div style="padding-top:14px;border-top:1px solid rgba(255,255,255,0.16);font-size:0.8rem;color:rgba(219,234,254,0.82)">
            ${databaseAvailable ? "Student accounts and progress are saved in the connected SQLite database." : "Start the Eduvia server to store student accounts and progress in SQLite. Standalone mode uses this browser's local storage."}
          </div>
        </aside>

        <div class="card register-card">
          <div class="section-header" style="margin-bottom:16px">
            <div>
              <h2>Create Your Student Account</h2>
              <p>Enter your login credentials and basic academic details</p>
            </div>
          </div>

          <form id="register-form" class="form-stack" novalidate>
            <span class="register-section-label">Account Credentials</span>

            <div class="field-grid-2">
              <div class="field">
                <label for="reg-name">Full Name *</label>
                <input id="reg-name" type="text" placeholder="e.g., Maya Patel" autocomplete="name" required value="${escapeHtml(p.name)}" />
                <span class="field-error" id="err-name" hidden></span>
              </div>
              <div class="field">
                <label for="reg-email">Student Email (.edu) *</label>
                <input id="reg-email" type="email" placeholder="you@university.edu" autocomplete="email" required value="${escapeHtml(p.email)}" />
                <span class="field-error" id="err-email" hidden></span>
              </div>
            </div>

            <div class="field-grid-2">
              <div class="field">
                <label for="reg-password">Password *</label>
                <div class="input-wrap">
                  <input id="reg-password" type="password" placeholder="Minimum 8 characters" autocomplete="new-password" required />
                  <button class="input-eye-btn" type="button" data-toggle-pw="reg-password" aria-label="Show or hide password">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>
                  </button>
                </div>
                <div class="strength-row" aria-live="polite">
                  <div class="strength-bars" id="pw-bars">
                    <span class="strength-bar"></span>
                    <span class="strength-bar"></span>
                    <span class="strength-bar"></span>
                    <span class="strength-bar"></span>
                  </div>
                  <span class="strength-label" id="pw-label">8+ chars</span>
                </div>
                <span class="field-error" id="err-password" hidden></span>
              </div>

              <div class="field">
                <label for="reg-confirm">Confirm Password *</label>
                <div class="input-wrap">
                  <input id="reg-confirm" type="password" placeholder="Re-enter password" autocomplete="new-password" required />
                  <button class="input-eye-btn" type="button" data-toggle-pw="reg-confirm" aria-label="Show or hide confirm password">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>
                  </button>
                </div>
                <span class="field-error" id="err-confirm" hidden></span>
              </div>
            </div>

            <span class="register-section-label" style="margin-top:10px">Basic Student Details</span>

            <div class="field-grid-2">
              <div class="field">
                <label for="reg-school">University / College *</label>
                <input id="reg-school" type="text" placeholder="e.g., State University" required value="${escapeHtml(p.school)}" />
                <span class="field-error" id="err-school" hidden></span>
              </div>
              <div class="field">
                <label for="reg-major">Major / Program *</label>
                <input id="reg-major" type="text" placeholder="e.g., Computer Science" required value="${escapeHtml(p.major)}" />
                <span class="field-error" id="err-major" hidden></span>
              </div>
            </div>

            <div class="field-grid-2">
              <div class="field">
                <label for="reg-level">Program Level</label>
                <select id="reg-level">
                  <option value="undergrad" ${p.level === "undergrad" ? "selected" : ""}>Undergraduate</option>
                  <option value="grad" ${p.level === "grad" ? "selected" : ""}>Graduate / PhD</option>
                  <option value="vocational" ${p.level === "vocational" ? "selected" : ""}>Vocational / Certificate</option>
                </select>
              </div>
              <div class="field">
                <label for="reg-year">Year of Study</label>
                <select id="reg-year">
                  ${["Freshman", "Sophomore", "Junior", "Senior", "Graduate"].map(y => `<option ${p.year === y ? "selected" : ""}>${y}</option>`).join("")}
                </select>
              </div>
            </div>

            <div class="field-grid-2">
              <div class="field">
                <label for="reg-enrollment">Enrollment Status</label>
                <select id="reg-enrollment">
                  <option value="full-time" ${p.enrollment === "full-time" ? "selected" : ""}>Full-Time (12+ credits)</option>
                  <option value="part-time" ${p.enrollment === "part-time" ? "selected" : ""}>Part-Time (&lt;12 credits)</option>
                </select>
              </div>
              <div class="field">
                <label for="reg-phone">Phone Number <span class="muted-sm">(optional)</span></label>
                <input id="reg-phone" type="tel" placeholder="+1 (555) 234-5678" autocomplete="tel" value="${escapeHtml(p.phone || "")}" />
              </div>
            </div>

            <label class="checkbox-row">
              <input id="reg-terms" type="checkbox" checked />
              <span>I agree to the Eduvia student terms and understand my details are used to match eligible benefits.</span>
            </label>
            <span class="field-error" id="err-terms" hidden></span>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:8px">
              <button class="btn btn-ghost btn-sm" type="button" data-nav="explore">Continue without registering</button>
              <button class="btn btn-primary" type="submit">
                <span>Create Account</span>
                ${ICONS.arrowRight}
              </button>
            </div>
          </form>
        </div>
      </section>
    `;

    // Show / hide password toggles
    root.querySelectorAll("[data-toggle-pw]").forEach(btn => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.togglePw);
        if (!input) return;
        input.type = input.type === "password" ? "text" : "password";
      });
    });

    // Live password strength indicator
    const pwInput = document.getElementById("reg-password");
    const pwBars = root.querySelectorAll("#pw-bars .strength-bar");
    const pwLabel = document.getElementById("pw-label");
    pwInput.addEventListener("input", () => {
      const res = evaluatePassword(pwInput.value);
      pwLabel.textContent = pwInput.value ? res.label : "8+ chars";
      pwBars.forEach((bar, i) => {
        bar.className = "strength-bar" + (i < res.score && res.cls ? " " + res.cls : "");
      });
    });

    const setErr = (id, inputId, msg) => {
      const err = document.getElementById(id);
      const inp = inputId ? document.getElementById(inputId) : null;
      if (err) {
        err.textContent = msg;
        err.hidden = !msg;
      }
      if (inp) inp.classList.toggle("is-invalid", Boolean(msg));
    };

    document.getElementById("register-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim().toLowerCase();
      const pw = pwInput.value;
      const confirm = document.getElementById("reg-confirm").value;
      const school = document.getElementById("reg-school").value.trim();
      const major = document.getElementById("reg-major").value.trim();
      const level = document.getElementById("reg-level").value;
      const year = document.getElementById("reg-year").value;
      const enrollment = document.getElementById("reg-enrollment").value;
      const phone = document.getElementById("reg-phone").value.trim();
      const terms = document.getElementById("reg-terms").checked;

      let valid = true;
      if (name.length < 2) { setErr("err-name", "reg-name", "Please enter your full name."); valid = false; } else setErr("err-name", "reg-name", "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr("err-email", "reg-email", "Enter a valid email address."); valid = false; } else setErr("err-email", "reg-email", "");
      if (pw.length < 8) { setErr("err-password", "reg-password", "Password must be at least 8 characters."); valid = false; } else setErr("err-password", "reg-password", "");
      if (confirm !== pw) { setErr("err-confirm", "reg-confirm", "Passwords do not match."); valid = false; } else setErr("err-confirm", "reg-confirm", "");
      if (!school) { setErr("err-school", "reg-school", "Enter your school or university."); valid = false; } else setErr("err-school", "reg-school", "");
      if (!major) { setErr("err-major", "reg-major", "Enter your major or program."); valid = false; } else setErr("err-major", "reg-major", "");
      if (!terms) { setErr("err-terms", null, "Please accept the terms to continue."); valid = false; } else setErr("err-terms", null, "");

      if (!valid) {
        showToast("Please fix the highlighted fields");
        return;
      }

      const newProfile = {
        ...state.profile,
        name,
        email,
        school,
        major,
        level,
        year,
        enrollment,
        phone,
        verified: true,
        registered: true,
        studentId: state.profile.studentId || ("EDV-2026-" + Math.floor(10000 + Math.random() * 89999))
      };

      if (await databaseReady) {
        try {
          const result = await apiRequest("/register", {
            method: "POST",
            body: { email, password: pw, profile: newProfile, remember: false }
          });
          installDatabaseSession(result, false);
          await hydrateDatabaseState(result.profile);
        } catch (error) {
          setErr("err-email", "reg-email", error.message);
          showToast("Account could not be saved to the database");
          return;
        }
      } else {
        const salt = randomHex(16);
        const hash = await hashPassword(pw, salt);
        const accounts = loadAccounts();
        if (accounts[email]) {
          setErr("err-email", "reg-email", "An account already exists for that email.");
          return;
        }
        accounts[email] = { email, salt, hash, createdAt: formatToday(), profile: newProfile };
        saveAccounts(accounts);
        createSession(email, false);
      }

      state.profile = newProfile;
      state.notifications.unshift({
        id: "n-" + Date.now(),
        title: `Welcome to Eduvia, ${name.split(" ")[0]}!`,
        body: `Account created and signed in for ${school}.`,
        time: "Just now",
        unread: true,
        type: "update",
        target: "explore"
      });
      saveState();
      syncChrome();
      registerComplete = true;
      showToast("Account created & signed in securely!");
      renderRegister(root);
    });
  }

  // =========================================================
  // View: Secure Student Login Page
  // =========================================================
  function renderLogin(root) {
    const lock = loadLockState();
    const remainingSec = Math.max(0, Math.ceil((lock.until - Date.now()) / 1000));
    const isLocked = remainingSec > 0;
    const authed = isAuthenticated();

    if (authed) {
      root.innerHTML = `
        <section class="card card-pad register-success" style="max-width:560px;margin:12px auto">
          <div class="register-success-icon">${ICONS.shield}</div>
          <h2 style="font-size:1.35rem;font-weight:800">You are signed in</h2>
          <p class="muted-sm">Active session for <strong>${escapeHtml(state.profile.email)}</strong> (${escapeHtml(state.profile.name)}).</p>
          <p class="muted-sm">Session expires ${new Date(currentSession.expiresAt).toLocaleString()}.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px">
            <button class="btn btn-primary" data-nav="explore" type="button">Go to Student Benefits</button>
            <button class="btn btn-danger-soft" id="login-logout-now" type="button">Log Out</button>
          </div>
        </section>
      `;
      document.getElementById("login-logout-now").addEventListener("click", logoutUser);
      return;
    }

    root.innerHTML = `
      <section class="register-layout">
        <aside class="register-aside" aria-label="Security highlights">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,0.16);display:grid;place-items:center">
              ${ICONS.shield}
            </span>
            <strong style="font-size:1.1rem">Protected Sign In</strong>
          </div>
          <h2>Safe, reliable access to your student benefits.</h2>
          <p>${databaseAvailable ? "Your login is checked by the connected server, and student progress is saved in its SQLite database." : "Start the Eduvia server to use database-backed student accounts and progress. Standalone mode uses this browser's local storage."}</p>
          <ul class="register-perks">
            <li>${ICONS.checkCircle}<span>${databaseAvailable ? "Passwords are stored as salted PBKDF2 hashes" : "Standalone fallback keeps account credentials in browser-local storage"}</span></li>
            <li>${ICONS.checkCircle}<span>Server sessions expire after 2 hours, or 7 days when remembered</span></li>
            <li>${ICONS.checkCircle}<span>${databaseAvailable ? "Activities, quiz results, bookmarks, and progress sync with your account" : "Run the local server to sync activities, results, bookmarks, and progress"}</span></li>
          </ul>
          <div style="padding-top:14px;border-top:1px solid rgba(255,255,255,0.16);font-size:0.8rem;color:rgba(219,234,254,0.82)">
            The included server binds to this device by default. Public hosting needs HTTPS and production database and session configuration.
          </div>
        </aside>

        <div class="card register-card">
          <div class="section-header" style="margin-bottom:14px">
            <div>
              <h2>Student Sign In</h2>
              <p>Sign in with your registered email and password</p>
            </div>
          </div>

          <div class="demo-hint-box" style="margin-bottom:16px">
            <strong>Demo Student Account:</strong><br/>
            Email: <code>maya.patel@state.edu</code> · Password: <code>Eduvia2026!</code>
          </div>

          ${isLocked ? `<div class="lockout-banner" id="lockout-banner" style="margin-bottom:14px">Too many failed attempts. Please wait <span id="lockout-sec">${remainingSec}</span>s before trying again.</div>` : ""}

          <form id="login-form" class="form-stack" novalidate>
            <div class="field">
              <label for="login-email">Student Email</label>
              <input id="login-email" type="email" placeholder="you@university.edu" autocomplete="email" required value="maya.patel@state.edu" ${isLocked ? "disabled" : ""} />
              <span class="field-error" id="err-login-email" hidden></span>
            </div>

            <div class="field">
              <label for="login-password">Password</label>
              <div class="input-wrap">
                <input id="login-password" type="password" placeholder="Enter your password" autocomplete="current-password" required ${isLocked ? "disabled" : ""} />
                <button class="input-eye-btn" type="button" id="toggle-login-pw" aria-label="Show or hide password">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>
                </button>
              </div>
              <span class="field-error" id="err-login-password" hidden></span>
            </div>

            <label class="checkbox-row">
              <input id="login-remember" type="checkbox" />
              <span>Keep me signed in on this device for 7 days</span>
            </label>

            <span class="field-error" id="err-login-general" hidden></span>

            <button class="btn btn-primary btn-block" id="login-submit-btn" type="submit" ${isLocked ? "disabled" : ""}>
              <span>Sign In</span>
              ${ICONS.arrowRight}
            </button>

            <div style="text-align:center;font-size:0.86rem;color:var(--text-muted);padding-top:4px">
              New to Eduvia?
              <button class="btn-link" type="button" data-nav="register">Create Student Account</button>
            </div>
          </form>
        </div>
      </section>
    `;

    if (isLocked) {
      const timer = setInterval(() => {
        const left = Math.max(0, Math.ceil((loadLockState().until - Date.now()) / 1000));
        const span = document.getElementById("lockout-sec");
        if (!span) { clearInterval(timer); return; }
        if (left <= 0) {
          clearInterval(timer);
          saveLockState({ attempts: 0, until: 0 });
          renderLogin(root);
        } else {
          span.textContent = left;
        }
      }, 1000);
      return;
    }

    document.getElementById("toggle-login-pw").addEventListener("click", () => {
      const inp = document.getElementById("login-password");
      inp.type = inp.type === "password" ? "text" : "password";
    });

    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim().toLowerCase();
      const pw = document.getElementById("login-password").value;
      const remember = document.getElementById("login-remember").checked;
      const genErr = document.getElementById("err-login-general");
      genErr.hidden = true;

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        genErr.textContent = "Please enter a valid student email address.";
        genErr.hidden = false;
        return;
      }
      if (!pw) {
        genErr.textContent = "Please enter your password.";
        genErr.hidden = false;
        return;
      }

      if (await databaseReady) {
        try {
          const result = await apiRequest("/login", { method: "POST", body: { email, password: pw, remember } });
          installDatabaseSession(result, remember);
          await hydrateDatabaseState(result.profile);
        } catch (error) {
          genErr.textContent = error.message;
          genErr.hidden = false;
          return;
        }
      } else {
      await ensureDemoAccount();
      const accounts = loadAccounts();
      const acct = accounts[email];
      const computed = acct ? await hashPassword(pw, acct.salt) : "";

      if (!acct || computed !== acct.hash) {
        const curLock = loadLockState();
        const attempts = curLock.attempts + 1;
        if (attempts >= MAX_LOGIN_ATTEMPTS) {
          saveLockState({ attempts, until: Date.now() + LOCKOUT_MS });
          showToast("Too many failed attempts — account temporarily locked");
          renderLogin(root);
          return;
        }
        saveLockState({ attempts, until: 0 });
        genErr.textContent = `Invalid email or password. (${MAX_LOGIN_ATTEMPTS - attempts} attempts remaining)`;
        genErr.hidden = false;
        return;
      }

      // Success: clear lockout, create token session, hydrate profile
      saveLockState({ attempts: 0, until: 0 });
      createSession(email, remember);
      if (acct.profile) {
        state.profile = { ...state.profile, ...acct.profile };
      }
      saveState();
      }
      saveLockState({ attempts: 0, until: 0 });
      syncChrome();
      showToast(`Welcome back, ${state.profile.name.split(" ")[0]}!`);
      navigate("explore");
    });
  }

  // Master View Renderer + Delegated Events
  function renderView() {
    const root = document.getElementById("main-content");
    if (currentView === "dashboard") renderDashboard(root);
    else if (currentView === "progress") renderProgress(root);
    else if (currentView === "login") renderLogin(root);
    else if (currentView === "register") renderRegister(root);
    else if (currentView === "explore") renderExplore(root);
    else if (currentView === "eligibility") renderEligibility(root);
    else if (currentView === "activities") renderActivities(root);
    else if (currentView === "applications") renderApplications(root);
    else if (currentView === "wallet") renderWallet(root);
    else if (currentView === "support") renderSupport(root);
  }

  // Global delegated click handling
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest("[data-nav]");
    if (navBtn) {
      e.preventDefault();
      navigate(navBtn.dataset.nav);
      return;
    }

    const saveBtn = e.target.closest("[data-toggle-save]");
    if (saveBtn) {
      e.stopPropagation();
      toggleSave(saveBtn.dataset.toggleSave);
      return;
    }

    const openBtn = e.target.closest("[data-open-benefit]");
    if (openBtn) {
      openBenefitModal(openBtn.dataset.openBenefit);
    }
  });

  // Topbar & chrome events
  document.getElementById("theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    syncChrome();
  });

  document.getElementById("global-search-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      exploreFilter.query = e.target.value.trim();
      exploreFilter.category = "all";
      navigate("explore");
    }
  });

  document.getElementById("notif-toggle").addEventListener("click", openNotifs);
  document.getElementById("close-notif").addEventListener("click", closeNotifs);
  notifOverlay.addEventListener("click", closeNotifs);
  document.getElementById("mark-all-read").addEventListener("click", () => {
    state.notifications.forEach(n => (n.unread = false));
    saveState();
    syncChrome();
    renderNotifList();
    showToast("All notifications marked as read");
  });

  document.getElementById("close-modal").addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", closeModal);
  document.getElementById("open-profile-sidebar").addEventListener("click", openProfileModal);
  document.getElementById("open-profile-top").addEventListener("click", openProfileModal);

  // Splash Screen Controller
  const splashEl = document.getElementById("splash-screen");
  const splashStatus = splashEl ? splashEl.querySelector(".splash-status") : null;
  let splashStatusTimer = null;

  function showSplash() {
    if (!splashEl) return;
    splashEl.hidden = false;
    splashEl.classList.remove("is-leaving");
    document.body.classList.add("splash-active");
    const fill = splashEl.querySelector(".splash-loader-fill");
    if (fill) {
      fill.style.animation = "none";
      void fill.offsetWidth;
      fill.style.animation = "";
    }
    if (splashStatus) {
      splashStatus.textContent = "Preparing your student hub…";
      clearTimeout(splashStatusTimer);
      splashStatusTimer = setTimeout(() => {
        splashStatus.textContent = "Ready when you are";
      }, 1750);
    }
    const enterBtn = document.getElementById("splash-enter");
    if (enterBtn) setTimeout(() => enterBtn.focus(), 80);
  }

  function hideSplash() {
    if (!splashEl || splashEl.hidden) return;
    clearTimeout(splashStatusTimer);
    splashEl.classList.add("is-leaving");
    document.body.classList.remove("splash-active");
    setTimeout(() => {
      splashEl.hidden = true;
      splashEl.classList.remove("is-leaving");
    }, 460);
  }

  document.getElementById("splash-enter")?.addEventListener("click", hideSplash);
  document.getElementById("splash-register")?.addEventListener("click", () => {
    hideSplash();
    registerComplete = false;
    navigate("register");
  });
  document.getElementById("splash-login")?.addEventListener("click", () => {
    hideSplash();
    navigate("login");
  });
  document.getElementById("splash-skip")?.addEventListener("click", hideSplash);

  const handleAuthBtn = () => {
    if (isAuthenticated()) logoutUser();
    else navigate("login");
  };
  document.getElementById("sidebar-auth-btn")?.addEventListener("click", handleAuthBtn);
  document.getElementById("topbar-auth-btn")?.addEventListener("click", handleAuthBtn);
  document.getElementById("splash-replay")?.addEventListener("click", showSplash);

  document.addEventListener("keydown", (e) => {
    if (splashEl && !splashEl.hidden) {
      if (e.key === "Escape" || e.key === "Enter") {
        hideSplash();
      }
      return;
    }
    if (e.key === "Escape") {
      if (!modalEl.hidden) closeModal();
      if (!notifDrawer.hidden) closeNotifs();
    }
  });

  async function initializeApplication() {
    const databaseConnected = await databaseReady;
    if (databaseConnected && currentSession && !currentSession.database) {
      clearSessionStorage();
      currentSession = null;
    }
    if (databaseConnected && currentSession?.database) {
      try {
        await hydrateDatabaseState(state.profile);
      } catch (_) {
        clearSessionStorage();
        currentSession = null;
      }
    } else if (!databaseConnected && currentSession?.database) {
      clearSessionStorage();
      currentSession = null;
    }
    if (!databaseConnected) await ensureDemoAccount();
    const initialHash = window.location.hash.replace("#", "");
    if (VIEW_META[initialHash]) currentView = initialHash;
    syncChrome();
    renderView();
    showSplash();
  }

  initializeApplication();
})();
