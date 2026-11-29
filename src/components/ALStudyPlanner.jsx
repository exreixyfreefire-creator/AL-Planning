'use client';
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Home, Calendar, Clock, BookOpen, Sparkles, Settings,
  Sun, Moon, Monitor, Bell, BellOff, Volume2, VolumeX,
  Play, Pause, RotateCcw, Plus, Trash2, Check, CheckCircle2,
  Circle, Download, Upload, Wifi, WifiOff, ExternalLink,
  Send, RefreshCw, Award, Flame, Target, Search,
  ChevronLeft, ChevronRight, X, Copy, Key, Layers,
  Zap, BarChart3, GraduationCap, Edit3, Save, AlertCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

/* ==========================================================================
   1. PERSISTENT STORAGE (localStorage + IndexedDB Mirror, Legacy-Safe)
   ========================================================================== */
const STORAGE_KEY = 'sl_al_study_planner_v1';
const IDB_NAME = 'SLALStudyPlannerDB';
const IDB_STORE = 'appState';

function safeSaveLocal(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (_) {}
  try {
    if (typeof indexedDB !== 'undefined') {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = (e) => {
        try {
          const db = e.target.result;
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(data, 'main');
        } catch (_) {}
      };
    }
  } catch (_) {}
}

function safeLoadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return null;
}

function safeLoadIDB(callback) {
  try {
    if (typeof indexedDB === 'undefined') return;
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = (e) => {
      try {
        const db = e.target.result;
        const tx = db.transaction(IDB_STORE, 'readonly');
        const getReq = tx.objectStore(IDB_STORE).get('main');
        getReq.onsuccess = () => {
          if (getReq.result) callback(getReq.result);
        };
      } catch (_) {}
    };
  } catch (_) {}
}

/* ==========================================================================
   2. AUDIO CHIME SYNTHESIZER (100% Offline Web Audio API)
   ========================================================================== */
function playStudyChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.6);
    });
  } catch (_) {}
}

/* ==========================================================================
   3. TRILINGUAL DICTIONARY (English, Sinhala, Tamil)
   ========================================================================== */
const TRANSLATIONS = {
  en: {
    appName: 'Lanka A/L Planner',
    appSub: 'Bio & Maths Offline Study Hub',
    navHome: 'Home',
    navSchedule: 'Schedule',
    navLog: 'Log & Stats',
    navHub: 'A/L Hub',
    navAI: 'AI Tutor',
    greetingMorning: 'Good Morning',
    greetingAfternoon: 'Good Afternoon',
    greetingEvening: 'Good Evening',
    bioStream: 'Bio Science',
    mathsStream: 'Combined Maths',
    examCountdown: 'G.C.E. A/L Countdown',
    days: 'Days',
    hours: 'Hrs',
    mins: 'Mins',
    secs: 'Secs',
    editExam: 'Edit Target',
    todayProgress: "Today's Study Progress",
    dailyGoal: 'Daily Goal',
    loggedToday: 'Logged Today',
    startStudying: 'Start Timer',
    dailyQuote: 'Daily A/L Motivation',
    refreshOnline: 'Online Refresh',
    offlineMode: 'Offline',
    onlineMode: 'Online',
    upcomingToday: "Today's Planned Sessions",
    noTasksToday: 'No sessions scheduled for today yet.',
    planNow: 'Plan Schedule',
    scheduleTitle: 'Study Schedule & Reminders',
    today: 'Today',
    tomorrow: 'Tomorrow',
    nextDay: '+2 Days',
    addTask: 'Add Study Session',
    subject: 'Subject',
    topic: 'Unit / Topic',
    topicPlaceholder: 'e.g. Organic Reactions, Integration by Parts...',
    startTime: 'Start',
    endTime: 'End',
    date: 'Date',
    enableNotif: 'Enable Alerts',
    notifEnabled: 'Alerts Active',
    testChime: 'Test Chime',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    noTasksDate: 'No study sessions planned for this date.',
    pomodoro: 'Pomodoro',
    stopwatch: 'Stopwatch',
    workPhase: 'Focus Session',
    breakPhase: 'Short Break',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    saveSession: 'Save to Log',
    manualLog: 'Manual Study Logger',
    durationMins: 'Duration (mins)',
    addLog: 'Log Study Time',
    studyStats: 'Study Analytics',
    thisWeek: 'Week',
    thisMonth: 'Month',
    allTime: 'All Time',
    totalHours: 'Total Hours',
    streakDays: 'Day Streak',
    sessionsCount: 'Sessions',
    studyCalendar: 'Study History Calendar',
    syllabusTracker: 'Syllabus',
    pastPapers: 'Past Papers (2015–2025)',
    formulaVault: 'Formula Vault',
    onlineBonus: 'Online Bonus',
    mastered: 'Mastered',
    inProgress: 'In Progress',
    notStarted: 'Not Started',
    year: 'Year',
    mcq: 'MCQ /50',
    structured: 'Struct /100',
    essay: 'Essay /100',
    grade: 'Est. Grade',
    searchFormulas: 'Search formulas, laws, or concepts...',
    onlineBonusTitle: 'Online Study Resources & Community',
    offlineNotice: 'You are currently offline. Connect to the internet to access live Sri Lankan past paper portals and online community tips.',
    aiPlanGen: 'AI Study Plan Generator',
    aiChat: 'A/L Doubt Solver Chat',
    apiKeySet: 'Gemini API Key Saved',
    apiKeyMissing: 'Built-in AI Ready (No API Key Needed)',
    configureKey: 'API Settings',
    weakSubjects: 'Weak Subjects',
    dailyFreeHours: 'Daily Free Hours',
    monthsLeft: 'Months Left',
    generatePlan: 'Generate Custom Study Plan',
    generating: 'Generating...',
    addToSchedule: 'Add to My Schedule',
    askDoubtPlaceholder: 'Ask any A/L Bio, Maths, Physics or Chemistry question...',
    clearChat: 'Clear Chat',
    settingsTitle: 'Settings & Performance',
    appearance: 'Theme & Appearance',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    glassEffect: 'Glassmorphism Effect (Legacy Device Mode)',
    glassFull: 'Full Blur',
    glassLight: 'Light Blur',
    glassOff: 'Off (Solid)',
    glassHint: 'Set to "Off (Solid)" on iPhone 6 / iOS 12 or Android 6 for zero lag.',
    animations: 'Animations',
    animFull: 'Full',
    animReduced: 'Reduced',
    animOff: 'Off',
    language: 'Language / භාෂාව / மொழி',
    studentProfile: 'Student Profile',
    studentName: 'Your Name',
    stream: 'A/L Stream',
    geminiSettings: 'Google Gemini Pro API',
    geminiKeyLabel: 'Gemini API Key (Stored Locally Only)',
    geminiModel: 'Gemini Model',
    backupTitle: 'Offline Data Backup (JSON)',
    exportJson: 'Export JSON Backup',
    importJson: 'Import JSON Backup',
    pwaTip: 'Install Offline: Tap Share → "Add to Home Screen" (iOS Safari) or Menu → "Install App" (Android Chrome).',
    subjects: {
      Biology: 'Biology',
      'Combined Maths': 'Combined Maths',
      Physics: 'Physics',
      Chemistry: 'Chemistry',
      'General English / GIT': 'General English / GIT'
    }
  },
  si: {
    appName: 'ලංකා A/L සැලසුම්කරු',
    appSub: 'ජීව විද්‍යා සහ ගණිත අධ්‍යයන මධ්‍යස්ථානය',
    navHome: 'මුල් පිටුව',
    navSchedule: 'කාලසටහන',
    navLog: 'සටහන්',
    navHub: 'A/L කේන්ද්‍රය',
    navAI: 'AI ගුරුවරයා',
    greetingMorning: 'සුභ උදෑසනක්',
    greetingAfternoon: 'සුභ දහවලක්',
    greetingEvening: 'සුභ සන්ධ්‍යාවක්',
    bioStream: 'ජීව විද්‍යා අංශය',
    mathsStream: 'භෞතික විද්‍යා (ගණිත)',
    examCountdown: 'උසස් පෙළ විභාගයට තව',
    days: 'දින',
    hours: 'පැය',
    mins: 'මිනි',
    secs: 'තත්',
    editExam: 'දිනය වෙනස් කරන්න',
    todayProgress: 'අද දින අධ්‍යයන ප්‍රගතිය',
    dailyGoal: 'දෛනික ඉලක්කය',
    loggedToday: 'අද අධ්‍යයනය කළ',
    startStudying: 'ටයිමරය අරඹන්න',
    dailyQuote: 'දෛනික උසස් පෙළ අභිප්‍රේරණය',
    refreshOnline: 'නව වැකියක්',
    offlineMode: 'නොබැඳි (Offline)',
    onlineMode: 'සබැඳි (Online)',
    upcomingToday: 'අද දින සැලසුම් කළ පාඩම්',
    noTasksToday: 'අද දිනට තවම පාඩම් සැලසුම් කර නැත.',
    planNow: 'කාලසටහන සදන්න',
    scheduleTitle: 'අධ්‍යයන කාලසටහන සහ සිහිකැඳවීම්',
    today: 'අද',
    tomorrow: 'හෙට',
    nextDay: 'අනිද්දා',
    addTask: 'පාඩමක් එක් කරන්න',
    subject: 'විෂය',
    topic: 'ඒකකය / මාතෘකාව',
    topicPlaceholder: 'උදා: කාබනික ප්‍රතික්‍රියා, අනුකලනය...',
    startTime: 'ආරම්භය',
    endTime: 'අවසානය',
    date: 'දිනය',
    enableNotif: 'දැනුම්දීම් සක්‍රීය කරන්න',
    notifEnabled: 'දැනුම්දීම් සක්‍රීයයි',
    testChime: 'හඬ පරීක්ෂාව',
    soundOn: 'හඬ සක්‍රීයයි',
    soundOff: 'නිහඬයි',
    noTasksDate: 'මෙම දිනය සඳහා පාඩම් සැලසුම් කර නැත.',
    pomodoro: 'පොමොඩෝරෝ',
    stopwatch: 'නැවතුම් ඔරලෝසුව',
    workPhase: 'අධ්‍යයන වාරය',
    breakPhase: 'කෙටි විවේකය',
    start: 'අරඹන්න',
    pause: 'නවතන්න',
    reset: 'යළි අරඹන්න',
    saveSession: 'සටහනට එක් කරන්න',
    manualLog: 'අතින් පැය සටහන් කරන්න',
    durationMins: 'කාලය (මිනිත්තු)',
    addLog: 'සටහන් කරන්න',
    studyStats: 'අධ්‍යයන විශ්ලේෂණය',
    thisWeek: 'සතිය',
    thisMonth: 'මාසය',
    allTime: 'සියල්ල',
    totalHours: 'මුළු පැය',
    streakDays: 'අඛණ්ඩ දින',
    sessionsCount: 'වාර ගණන',
    studyCalendar: 'අධ්‍යයන දින දර්ශනය',
    syllabusTracker: 'විෂය නිර්දේශය',
    pastPapers: 'පසුගිය විභාග (2015–2025)',
    formulaVault: 'සූත්‍ර සහ කෙටි සටහන්',
    onlineBonus: 'සබැඳි සම්පත්',
    mastered: 'අවසන්',
    inProgress: 'හදාරමින්',
    notStarted: 'ආරම්භ කර නැත',
    year: 'වසර',
    mcq: 'MCQ /50',
    structured: 'ව්‍යුහගත /100',
    essay: 'රචනා /100',
    grade: 'ශ්‍රේණිය',
    searchFormulas: 'සූත්‍ර හෝ කරුණු සොයන්න...',
    onlineBonusTitle: 'සබැඳි පසුගිය ප්‍රශ්න පත්‍ර සහ උපදෙස්',
    offlineNotice: 'ඔබ දැනට නොබැඳිව (Offline) සිටී. පසුගිය ප්‍රශ්න පත්‍ර වෙබ් අඩවි වෙත පිවිසීමට අන්තර්ජාලයට සම්බන්ධ වන්න.',
    aiPlanGen: 'AI අධ්‍යයන සැලසුම්කරු',
    aiChat: 'A/L ගැටළු විසඳන AI ගුරුවරයා',
    apiKeySet: 'Gemini API යතුර සුරකින ලදී',
    apiKeyMissing: 'AI ගුරුවරයා සූදානම් (API යතුරක් අවශ්‍ය නැත)',
    configureKey: 'API සැකසුම්',
    weakSubjects: 'දුර්වල විෂයන්',
    dailyFreeHours: 'දෛනික නිදහස් පැය',
    monthsLeft: 'ඉතිරි මාස ගණන',
    generatePlan: 'AI සැලසුම සාදන්න',
    generating: 'සකසමින් පවතී...',
    addToSchedule: 'මගේ කාලසටහනට එක් කරන්න',
    askDoubtPlaceholder: 'A/L ජීව විද්‍යාව, ගණිතය, භෞතික විද්‍යාව හෝ රසායන විද්‍යා ප්‍රශ්නයක් අසන්න...',
    clearChat: 'මකන්න',
    settingsTitle: 'සැකසුම් සහ කාර්යසාධනය',
    appearance: 'තේමාව (Theme)',
    light: 'ආලෝක',
    dark: 'අඳුරු',
    system: 'පද්ධතිය',
    glassEffect: 'Glassmorphism ප්‍රයෝගය (පැරණි දුරකථන සඳහා)',
    glassFull: 'පූර්ණ Blur',
    glassLight: 'මඳ Blur',
    glassOff: 'අක්‍රීය (වේගවත්)',
    glassHint: 'iPhone 6 / Android 6 දුරකථනවල වේගවත් ක්‍රියාකාරිත්වයට "අක්‍රීය" තෝරන්න.',
    animations: 'සජීවීකරණ (Animations)',
    animFull: 'පූර්ණ',
    animReduced: 'අඩු',
    animOff: 'අක්‍රීය',
    language: 'භාෂාව / Language / மொழி',
    studentProfile: 'ශිෂ්‍ය තොරතුරු',
    studentName: 'ඔබේ නම',
    stream: 'විෂය ධාරාව',
    geminiSettings: 'Google Gemini Pro API',
    geminiKeyLabel: 'Gemini API යතුර (ඔබේ දුරකථනයේ පමණක් සුරැකේ)',
    geminiModel: 'Gemini මාදිලිය',
    backupTitle: 'දත්ත උපස්ථය (JSON Backup)',
    exportJson: 'JSON ලෙස සුරකින්න',
    importJson: 'JSON ලබාගන්න',
    pwaTip: 'Offline භාවිතයට: Safari Share → "Add to Home Screen" හෝ Chrome Menu → "Install App" ඔබන්න.',
    subjects: {
      Biology: 'ජීව විද්‍යාව',
      'Combined Maths': 'සංයුක්ත ගණිතය',
      Physics: 'භෞතික විද්‍යාව',
      Chemistry: 'රසායන විද්‍යාව',
      'General English / GIT': 'සාමාන්‍ය ඉංග්‍රීසි / GIT'
    }
  },
  ta: {
    appName: 'இலங்கை A/L திட்டமிடி',
    appSub: 'உயிரியல் & கணித கற்றல் மையம்',
    navHome: 'முகப்பு',
    navSchedule: 'அட்டவணை',
    navLog: 'பதிவுகள்',
    navHub: 'A/L மையம்',
    navAI: 'AI ஆசிரியர்',
    greetingMorning: 'காலை வணக்கம்',
    greetingAfternoon: 'மதிய வணக்கம்',
    greetingEvening: 'மாலை வணக்கம்',
    bioStream: 'உயிரியல் பிரிவு',
    mathsStream: 'இணைந்த கணிதம்',
    examCountdown: 'க.பொ.த உ/த பரீட்சைக்கு இன்னும்',
    days: 'நாட்கள்',
    hours: 'மணி',
    mins: 'நிமி',
    secs: 'வினா',
    editExam: 'திகதியை மாற்று',
    todayProgress: 'இன்றைய கற்றல் முன்னேற்றம்',
    dailyGoal: 'தினசரி இலக்கு',
    loggedToday: 'இன்று படித்தது',
    startStudying: 'நேரங்காட்டியை தொடங்கு',
    dailyQuote: 'தினசரி A/L ஊக்குவிப்பு',
    refreshOnline: 'புதிய பொன்மொழி',
    offlineMode: 'இணையமில்லை',
    onlineMode: 'இணையம் உண்டு',
    upcomingToday: 'இன்றைய திட்டமிட்ட பாடங்கள்',
    noTasksToday: 'இன்றைக்கு இன்னும் பாடங்கள் திட்டமிடப்படவில்லை.',
    planNow: 'அட்டவணை சேர்',
    scheduleTitle: 'கற்றல் அட்டவணை & நினைவூட்டல்கள்',
    today: 'இன்று',
    tomorrow: 'நாளை',
    nextDay: 'நாளை மறுநாள்',
    addTask: 'பாடத்தைச் சேர்',
    subject: 'பாடம்',
    topic: 'அலகு / தலைப்பு',
    topicPlaceholder: 'உதா: சேதன இரசாயனம், தொகையிடல்...',
    startTime: 'ஆரம்பம்',
    endTime: 'முடிவு',
    date: 'திகதி',
    enableNotif: 'அறிவிப்புகளை இயக்கு',
    notifEnabled: 'அறிவிப்புகள் இயக்கத்தில்',
    testChime: 'ஒலி சோதனை',
    soundOn: 'ஒலி உண்டு',
    soundOff: 'ஒலி இல்லை',
    noTasksDate: 'இந்த திகதியில் பாடங்கள் திட்டமிடப்படவில்லை.',
    pomodoro: 'பொமோடோரோ',
    stopwatch: 'நிறுத்தற்கடிகாரம்',
    workPhase: 'கற்றல் நேரம்',
    breakPhase: 'சிறு ஓய்வு',
    start: 'தொடங்கு',
    pause: 'நிறுத்து',
    reset: 'மீட்டமை',
    saveSession: 'பதிவில் சேமி',
    manualLog: 'கற்றல் நேரத்தை கைமுறையாகப் பதி',
    durationMins: 'நேரம் (நிமிடங்கள்)',
    addLog: 'நேரத்தைப் பதி',
    studyStats: 'கற்றல் பகுப்பாய்வு',
    thisWeek: 'வாரம்',
    thisMonth: 'மாதம்',
    allTime: 'முழுவதும்',
    totalHours: 'மொத்த மணி',
    streakDays: 'தொடர் நாட்கள்',
    sessionsCount: 'அமர்வுகள்',
    studyCalendar: 'கற்றல் வரலாற்று நாட்காட்டி',
    syllabusTracker: 'பாடத்திட்டம்',
    pastPapers: 'கடந்த வினாத்தாள் (2015–2025)',
    formulaVault: 'சூத்திரங்கள் & குறிப்புகள்',
    onlineBonus: 'இணைய வளங்கள்',
    mastered: 'முடிந்தது',
    inProgress: 'படிக்கிறேன்',
    notStarted: 'தொடங்கவில்லை',
    year: 'ஆண்டு',
    mcq: 'MCQ /50',
    structured: 'அமைப்பு /100',
    essay: 'கட்டுரை /100',
    grade: 'தரம்',
    searchFormulas: 'சூத்திரங்கள் அல்லது விதிகளைத் தேடு...',
    onlineBonusTitle: 'இணைய கடந்தகால வினாத்தாள்கள் & குறிப்புகள்',
    offlineNotice: 'நீங்கள் தற்போது இணையத்தில் இல்லை. இலங்கை A/L வினாத்தாள் தளங்களை அணுக இணையத்துடன் இணையவும்.',
    aiPlanGen: 'AI கற்றல் திட்ட உருவாக்கி',
    aiChat: 'A/L சந்தேகம் தீர்க்கும் AI ஆசிரியர்',
    apiKeySet: 'Gemini API திறவுகோல் சேமிக்கப்பட்டது',
    apiKeyMissing: 'AI ஆசிரியர் தயார் (API திறவுகோல் தேவையில்லை)',
    configureKey: 'API அமைப்புகள்',
    weakSubjects: 'பலவீனமான பாடங்கள்',
    dailyFreeHours: 'தினசரி ஓய்வு மணி',
    monthsLeft: 'மீதமுள்ள மாதங்கள்',
    generatePlan: 'கற்றல் திட்டத்தை உருவாக்கு',
    generating: 'உருவாக்குகிறது...',
    addToSchedule: 'எனது அட்டவணையில் சேர்',
    askDoubtPlaceholder: 'A/L உயிரியல், கணிதம், பௌதிகவியல் அல்லது இரசாயனவியல் கேள்வியைக் கேளுங்கள்...',
    clearChat: 'அழி',
    settingsTitle: 'அமைப்புகள் & செயல்திறன்',
    appearance: 'தோற்றம் (Theme)',
    light: 'வெளிச்சம்',
    dark: 'இருள்',
    system: 'கணினி',
    glassEffect: 'Glassmorphism விளைவு (பழைய போன்களுக்கு)',
    glassFull: 'முழு மங்கல்',
    glassLight: 'லேசான மங்கல்',
    glassOff: 'நிறுத்து (வேகம்)',
    glassHint: 'iPhone 6 / Android 6 இல் வேகமாக இயங்க "நிறுத்து" என்பதைத் தேர்ந்தெடுக்கவும்.',
    animations: 'அனிமேஷன்கள்',
    animFull: 'முழு',
    animReduced: 'குறைவு',
    animOff: 'நிறுத்து',
    language: 'மொழி / Language / භාෂාව',
    studentProfile: 'மாணவர் விவரம்',
    studentName: 'உங்கள் பெயர்',
    stream: 'பிரிவு',
    geminiSettings: 'Google Gemini Pro API',
    geminiKeyLabel: 'Gemini API திறவுகோல் (சாதனத்தில் மட்டும் சேமிக்கப்படும்)',
    geminiModel: 'Gemini மாதிரி',
    backupTitle: 'தரவு காப்புப்பிரதி (JSON)',
    exportJson: 'JSON ஏற்றுமதி',
    importJson: 'JSON இறக்குமதி',
    pwaTip: 'Offline நிறுவல்: Safari Share → "Add to Home Screen" அல்லது Chrome Menu → "Install App".',
    subjects: {
      Biology: 'உயிரியல்',
      'Combined Maths': 'இணைந்த கணிதம்',
      Physics: 'பௌதிகவியல்',
      Chemistry: 'இரசாயனவியல்',
      'General English / GIT': 'பொது ஆங்கிலம் / GIT'
    }
  }
};

/* ==========================================================================
   4. 32 TRILINGUAL MOTIVATIONAL QUOTES (100% OFFLINE LIBRARY)
   ========================================================================== */
const QUOTES_LIBRARY = [
  {
    en: 'Your Island Rank is built quietly on the days nobody is watching.',
    si: 'කිසිවෙකු නොබලන දිනවල ඔබ කරන නිහඬ කැපවීම ඔබේ දිවයිනේ කුසලතාව ගොඩනඟයි.',
    ta: 'யாரும் பார்க்காத நாட்களில் நீங்கள் செய்யும் அமைதியான உழைப்பே உங்கள் தீவுத் தரவரிசையை உருவாக்கும்.'
  },
  {
    en: 'One past paper a day turns exam fear into exam mastery.',
    si: 'දිනකට එක් පසුගිය ප්‍රශ්න පත්‍රයක් විභාග බිය විශ්වාසය බවට පත් කරයි.',
    ta: 'நாளொன்றுக்கு ஒரு கடந்தகால வினாத்தாள் பரீட்சை பயத்தை வெற்றியாக மாற்றும்.'
  },
  {
    en: 'Do not count the hours you sit at the desk; make every hour count.',
    si: 'මේසය අසල වාඩි වී සිටි පැය ගණන නොව, සැබවින්ම ඉගෙන ගත් පැය ගණන වැදගත් වේ.',
    ta: 'மேசையில் அமர்ந்த மணிநேரத்தை எண்ணாதீர்; ஒவ்வொரு மணிநேரத்தையும் பயனுள்ளதாக்குங்கள்.'
  },
  {
    en: 'Every hard Physics MCQ you solve today is one fewer surprise in the exam hall.',
    si: 'අද ඔබ විසඳන සෑම අමාරු භෞතික විද්‍යා ප්‍රශ්නයක්ම විභාග ශාලාවේදී ඔබට ශක්තියකි.',
    ta: 'இன்று நீங்கள் தீர்க்கும் ஒவ்வொரு கடினமான பௌதிகவியல் வினாவும் பரீட்சை மண்டபத்தில் உங்கள் பலம்.'
  },
  {
    en: 'Medical and Engineering faculties are not for geniuses alone—they belong to the consistent.',
    si: 'වෛද්‍ය සහ ඉංජිනේරු පීඨ හිමිවන්නේ අතිදක්ෂයන්ට පමණක් නොව, අඛණ්ඩව කැපවෙන අයටයි.',
    ta: 'மருத்துவம் மற்றும் பொறியியல் பீடங்கள் மேதைகளுக்கு மட்டுமல்ல, விடாமுயற்சி உடையவர்களுக்கும் உரியவை.'
  },
  {
    en: 'Master the NIE Resource Book line by line; every essay mark hides inside it.',
    si: 'NIE සම්පත් පොතේ සෑම පේළියක්ම හොඳින් අවබෝධ කරගන්න; සෑම රචනා ලකුණක්ම එහි ඇත.',
    ta: 'NIE வளநூலை வரிக்கு வரி கற்றுக்கொள்ளுங்கள்; ஒவ்வொரு கட்டுரைப் புள்ளியும் அதனுள் உள்ளது.'
  },
  {
    en: 'When Organic Chemistry feels impossible, draw the mechanism one more time.',
    si: 'කාබනික රසායනය අපහසු යැයි හැඟෙන විට, යාන්ත්‍රණය තවත් එක් වරක් ඇඳ බලන්න.',
    ta: 'சேதன இரசாயனம் கடினமாகத் தோன்றும்போது, அதன் வினைவழிமுறையை இன்னும் ஒருமுறை வரைந்து பாருங்கள்.'
  },
  {
    en: 'Small daily progress beats last-minute panic every single time.',
    si: 'අවසන් මොහොතේ කලබල වීමට වඩා දිනපතා කරන කුඩා ප්‍රගතිය සැමවිටම ජය ගනී.',
    ta: 'கடைசி நேரப் பதற்றத்தை விட தினசரி சிறு முன்னேற்றம் எப்போதும் வெல்லும்.'
  },
  {
    en: 'Your parents’ silent prayers and your late-night effort will meet on results day.',
    si: 'දෙමාපියන්ගේ නිහඬ ආශිර්වාදයත් ඔබේ රාත්‍රී කැපවීමත් ප්‍රතිඵල දිනයේදී හමුවනු ඇත.',
    ta: 'பெற்றோரின் அமைதியான பிரார்த்தனையும் உங்கள் இரவு உழைப்பும் பெறுபேறு நாளில் சந்திக்கும்.'
  },
  {
    en: 'Do not skip the marking scheme—it teaches you how examiners award every single mark.',
    si: 'ලකුණු දීමේ පටිපාටිය මඟ නොහරින්න; පරීක්ෂකයන් ලකුණු දෙන ආකාරය එයින් ඉගෙන ගත හැක.',
    ta: 'புள்ளி வழங்கும் திட்டத்தைத் தவிர்க்காதீர்; அதுவே பரீட்சகர்கள் புள்ளி வழங்கும் ரகசியத்தைக் கற்பிக்கும்.'
  },
  {
    en: 'Integration gets easier after your 100th problem, not your 5th.',
    si: 'අනුකලනය පහසු වන්නේ 5 වැනි ගැටලුවෙන් නොව, 100 වැනි ගැටලුවෙන් පසුවයි.',
    ta: 'தொகையிடல் 5வது கணக்கில் அல்ல, 100வது கணக்கிற்குப் பிறகே எளிதாகும்.'
  },
  {
    en: 'Protect your sleep as fiercely as your study hours; a tired brain forgets.',
    si: 'ඔබේ අධ්‍යයන කාලය මෙන්ම නින්දත් රැකගන්න; වෙහෙසට පත් මොළයට මතක තබා ගැනීම අපහසුයි.',
    ta: 'படிக்கும் நேரத்தைப் போலவே உங்கள் தூக்கத்தையும் பாதுகாக்கவும்; சோர்வான மூளை மறந்துவிடும்.'
  },
  {
    en: 'A 3A result starts with deciding not to waste today.',
    si: 'A සාමාර්ථ 3ක ප්‍රතිඵලයක් ඇරඹෙන්නේ අද දිනය අපතේ නොයැවීමේ තීරණයෙනි.',
    ta: '3A பெறுபேறு என்பது இன்றைய நாளை வீணாக்க மாட்டேன் என்ற முடிவில் தொடங்குகிறது.'
  },
  {
    en: 'Reviewing your mistakes is worth ten times more than re-reading what you already know.',
    si: 'දන්නා දේම නැවත කියවනවාට වඩා, වැරදුණු තැන් නිවැරදි කර ගැනීම දස ගුණයකින් වටී.',
    ta: 'தெரிந்ததை மீண்டும் படிப்பதை விட, செய்த தவறுகளைத் திருத்துவது பத்து மடங்கு மதிப்புடையது.'
  },
  {
    en: 'Focus on your own Z-score journey; comparison steals your momentum.',
    si: 'ඔබේම Z-score ගමන කෙරෙහි අවධානය යොමු කරන්න; අනුන් සමඟ සැසඳීම ඔබේ වේගය අඩාල කරයි.',
    ta: 'உங்கள் சொந்த Z-புள்ளி பயணத்தில் கவனம் செலுத்துங்கள்; ஒப்பீடு உங்கள் வேகத்தைத் திருடும்.'
  },
  {
    en: 'Turn off notifications for 50 minutes and watch your understanding double.',
    si: 'මිනිත්තු 50ක් දුරකථන දැනුම්දීම් අක්‍රීය කර බලන්න; ඔබේ අවබෝධය දෙගුණ වනු ඇත.',
    ta: '50 நிமிடங்கள் தொலைபேசி அறிவிப்புகளை நிறுத்திப் பாருங்கள்; உங்கள் புரிதல் இரட்டிப்பாகும்.'
  },
  {
    en: 'Success in A/L is a marathon, not a sprint—pace yourself and keep moving.',
    si: 'උසස් පෙළ ජයග්‍රහණය මැරතන් තරඟයකි; ඉවසීමෙන් නොනැවතී ඉදිරියට යන්න.',
    ta: 'உயர்தர வெற்றி ஒரு மாரத்தான் ஓட்டம்; நிதானமாகத் தொடர்ந்து முன்னேறுங்கள்.'
  },
  {
    en: 'Diagrams in Biology and free-body diagrams in Physics are half the answer.',
    si: 'ජීව විද්‍යාවේ රූප සටහන් සහ භෞතික විද්‍යාවේ නිදහස් වස්තු සටහන් පිළිතුරෙන් අඩක් සම්පූර්ණ කරයි.',
    ta: 'உயிரியலில் படங்களும் பௌதிகவியலில் விசைப்படங்களும் பாதி விடையை நிறைவு செய்யும்.'
  },
  {
    en: 'Even 25 focused minutes on a hard day keeps your habit unbroken.',
    si: 'අමාරු දවසක වුවත් අවධානයෙන් කරන මිනිත්තු 25ක් ඔබේ අධ්‍යයන පුරුද්ද රැක දෙයි.',
    ta: 'கடினமான நாளிலும் 25 நிமிட முழுமையான கவனம் உங்கள் பழக்கத்தை உடையாமல் காக்கும்.'
  },
  {
    en: 'You do not need to feel motivated to start; start for 5 minutes and motivation follows.',
    si: 'ආරම්භ කිරීමට අභිප්‍රේරණය එනතුරු බලා නොසිටින්න; මිනිත්තු 5ක් අරඹන්න, උනන්දුව ඉබේම ඒවි.',
    ta: 'தொடங்க ஊக்கம் வரும் வரை காத்திருக்க வேண்டாம்; 5 நிமிடம் தொடங்குங்கள், ஊக்கம் தானாக வரும்.'
  },
  {
    en: 'Write your own short notes—your hand remembers what your eyes skim past.',
    si: 'ඔබේම කෙටි සටහන් ලියන්න; ඇසින් බලා යනවාට වඩා අතින් ලියන දේ හොඳින් මතකයේ රැඳේ.',
    ta: 'உங்கள் சொந்த சுருக்கக் குறிப்புகளை எழுதுங்கள்; கண்கள் கடந்து செல்வதை கைகள் நினைவில் வைக்கும்.'
  },
  {
    en: 'Master the basics of Stoichiometry and Equilibrium—they unlock half of Chemistry.',
    si: 'රසායනික ගණනය සහ සමතුලිතතාව ප්‍රගුණ කරන්න; එය රසායන විද්‍යාවෙන් අඩක් විවෘත කරයි.',
    ta: 'இரசாயனக் கணிப்பு மற்றும் சமநிலையை நன்கு கற்றுக்கொள்ளுங்கள்; அவை இரசாயனவியலின் பாதியைத் திறக்கும்.'
  },
  {
    en: 'Every great Sri Lankan doctor, scientist, and engineer once sat where you are sitting now.',
    si: 'ලංකාවේ සෑම විශිෂ්ට වෛද්‍යවරයෙකුම, විද්‍යාඥයෙකුම සහ ඉංජිනේරුවරයෙකුම දිනක ඔබ සිටින තැන සිටියේය.',
    ta: 'இலங்கையின் ஒவ்வொரு சிறந்த மருத்துவரும், விஞ்ஞானியும், பொறியியலாளரும் ஒருநாள் நீங்கள் இருக்கும் இடத்தில் இருந்தவர்களே.'
  },
  {
    en: 'Timed practice builds speed; untimed practice builds depth. Do both.',
    si: 'වේලාව තබා පුහුණු වීම වේගය වැඩි කරයි; නිදහසේ පුහුණු වීම ගැඹුර වැඩි කරයි. දෙකම කරන්න.',
    ta: 'நேரம் வைத்துப் பயிற்சி செய்வது வேகத்தைத் தரும்; நிதானமாகப் படிப்பது ஆழத்தைத் தரும். இரண்டையும் செய்யுங்கள்.'
  },
  {
    en: 'When you feel like quitting, remember why you chose this stream.',
    si: 'අත්හරින්නට සිතෙන සෑම විටම, ඔබ මෙම විෂය ධාරාව තෝරාගත් හේතුව සිහිපත් කරන්න.',
    ta: 'விட்டுவிடத் தோன்றும்போதெல்லாம், இந்தப் பிரிவை நீங்கள் ஏன் தேர்ந்தெடுத்தீர்கள் என்பதை நினைவுகூருங்கள்.'
  },
  {
    en: 'Teach a difficult unit aloud to an empty room—if you can explain it, you own it.',
    si: 'අමාරු පාඩමක් හඬ නඟා පැහැදිලි කර බලන්න; ඔබට එය පැහැදිලි කළ හැකි නම් එය ඔබ සතුයි.',
    ta: 'கடினமான அலகை சத்தமாக விளக்கிப் பாருங்கள்; விளக்க முடிந்தால் அது உங்கள் வசமாகிவிட்டது.'
  },
  {
    en: 'Discipline is doing the scheduled topic even when you prefer an easier subject.',
    si: 'විනය යනු පහසු විෂය වෙනුවට කාලසටහනේ ඇති අමාරු පාඩමම තෝරාගෙන අධ්‍යයනය කිරීමයි.',
    ta: 'ஒழுக்கம் என்பது எளிதான பாடத்தை விட்டுவிட்டு, அட்டவணையில் உள்ள கடினமான பாடத்தைப் படிப்பதாகும்.'
  },
  {
    en: 'Your weak unit today can become your highest-scoring question next month.',
    si: 'අද ඔබට අපහසු ඒකකය ලබන මාසයේ ඔබ වැඩිම ලකුණු ගන්නා ප්‍රශ්නය බවට පත් කළ හැක.',
    ta: 'இன்று உங்களுக்குப் பலவீனமாக உள்ள அலகு அடுத்த மாதம் அதிக புள்ளிகள் தரும் கேள்வியாக மாறும்.'
  },
  {
    en: 'Drink water, stretch your shoulders, and return to the desk with a clear mind.',
    si: 'වතුර ටිකක් බී, සුළු විවේකයක් ගෙන පැහැදිලි මනසකින් නැවත පාඩමට එන්න.',
    ta: 'தண்ணீர் குடித்து, சிறு ஓய்வெடுத்து தெளிவான மனதுடன் மீண்டும் படிப்பிற்குத் திரும்புங்கள்.'
  },
  {
    en: 'Consistency turns ordinary students into extraordinary university entrants.',
    si: 'අඛණ්ඩ උත්සාහය සාමාන්‍ය සිසුන් අසාමාන්‍ය විශ්වවිද්‍යාල සිසුන් බවට පත් කරයි.',
    ta: 'தொடர் முயற்சி சாதாரண மாணவர்களைச் சிறந்த பல்கலைக்கழக மாணவர்களாக மாற்றும்.'
  },
  {
    en: 'Believe in the compound interest of studying well every single day.',
    si: 'දිනපතා හොඳින් අධ්‍යයනය කිරීමෙන් ලැබෙන වැල් පොලී ප්‍රතිඵලය විශ්වාස කරන්න.',
    ta: 'தினமும் நன்றாகப் படிப்பதன் கூட்டு வளர்ச்சியை முழுமையாக நம்புங்கள்.'
  },
  {
    en: 'You are closer to your dream university than you were yesterday. Keep going!',
    si: 'ඔබ ඊයේ සිටියාට වඩා අද ඔබේ සිහින විශ්වවිද්‍යාලයට සමීපයි. ඉදිරියටම යන්න!',
    ta: 'நேற்றை விட இன்று உங்கள் கனவுப் பல்கலைக்கழகத்திற்கு மிக அருகில் உள்ளீர்கள். தொடருங்கள்!'
  }
];

/* ==========================================================================
   5. OFFICIAL SRI LANKAN NIE G.C.E. A/L SYLLABUS UNITS
   ========================================================================== */
const SYLLABUS_DATA = {
  Biology: [
    'Unit 01: Introduction to Biology',
    'Unit 02: Chemical & Cellular Basis of Life',
    'Unit 03: Evolution & Diversity of Organisms',
    'Unit 04: Plant Form & Function',
    'Unit 05: Animal Form & Function',
    'Unit 06: Genetics',
    'Unit 07: Molecular Biology & Recombinant DNA',
    'Unit 08: Environmental Biology',
    'Unit 09: Microbiology',
    'Unit 10: Applied Biology'
  ],
  'Combined Maths': [
    'Pure 01: Real Numbers, Polynomials & Quadratic Functions',
    'Pure 02: Inequalities, Partial Fractions & Permutations/Combinations',
    'Pure 03: Binomial Expansion, Series & Mathematical Induction',
    'Pure 04: Trigonometry & Circular Functions',
    'Pure 05: Straight Line & Circle (Coordinate Geometry)',
    'Pure 06: Limits, Differentiation & Applications',
    'Pure 07: Integration & Area/Volume Applications',
    'Pure 08: Complex Numbers & Matrices',
    'Applied 01: Vectors & Relative Velocity',
    'Applied 02: Coplanar Forces, Equilibrium & Frameworks',
    'Applied 03: Kinematics, Projectiles & Newton’s Laws',
    'Applied 04: Work, Power, Energy, Impulse & Circular Motion',
    'Applied 05: Simple Harmonic Motion & Centre of Mass',
    'Applied 06: Probability & Statistics'
  ],
  Physics: [
    'Unit 01: Measurement',
    'Unit 02: Mechanics',
    'Unit 03: Oscillations & Waves',
    'Unit 04: Thermal Physics',
    'Unit 05: Gravitational Field',
    'Unit 06: Electrostatic Field',
    'Unit 07: Magnetic Field',
    'Unit 08: Current Electricity',
    'Unit 09: Electronics',
    'Unit 10: Mechanical Properties of Matter',
    'Unit 11: Matter & Radiation'
  ],
  Chemistry: [
    'Unit 01: Atomic Structure',
    'Unit 02: Structure & Bonding',
    'Unit 03: Chemical Calculations (Stoichiometry)',
    'Unit 04: Gaseous State of Matter',
    'Unit 05: Energetics (Thermochemistry)',
    'Unit 06: Chemistry of s, p & d Block Elements',
    'Unit 07: Basic Concepts of Organic Chemistry',
    'Unit 08: Hydrocarbons & Halohydrocarbons',
    'Unit 09: Oxygen-Containing Organic Compounds',
    'Unit 10: Nitrogen-Containing Organic Compounds',
    'Unit 11: Chemical Kinetics',
    'Unit 12: Chemical Equilibrium',
    'Unit 13: Electrochemistry',
    'Unit 14: Industrial & Environmental Chemistry'
  ]
};

const PAST_PAPER_YEARS = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015];

/* ==========================================================================
   6. OFFLINE FORMULA & CONCEPT VAULT
   ========================================================================== */
const FORMULA_VAULT = [
  {
    id: 'm1',
    subject: 'Combined Maths',
    title: 'Trigonometric Identities',
    formula: 'sin(A ± B) = sinA cosB ± cosA sinB\ncos(A ± B) = cosA cosB ∓ sinA sinB\nsin2A = 2sinA cosA | cos2A = 1 - 2sin²A',
    note: 'Essential for Pure Maths integration and solving trig equations.'
  },
  {
    id: 'm2',
    subject: 'Combined Maths',
    title: 'Integration by Parts & Standard Forms',
    formula: '∫ u dv = uv - ∫ v du\n∫ dx / (a² + x²) = (1/a) tan⁻¹(x/a) + C\n∫ dx / √(a² - x²) = sin⁻¹(x/a) + C',
    note: 'Use LIATE rule (Log, Inverse trig, Algebraic, Trig, Exponential) to pick u.'
  },
  {
    id: 'm3',
    subject: 'Combined Maths',
    title: 'Projectile Motion (Applied Maths)',
    formula: 'Range R = (u² sin2α) / g\nMax Height H = (u² sin²α) / 2g\nTrajectory: y = x tanα - (gx²) / (2u² cos²α)',
    note: 'Maximum horizontal range occurs when launch angle α = 45°.'
  },
  {
    id: 'm4',
    subject: 'Combined Maths',
    title: 'Complex Numbers & De Moivre’s Theorem',
    formula: 'z = r(cosθ + i sinθ) = r e^(iθ)\nzⁿ = rⁿ(cos nθ + i sin nθ)\n|z₁z₂| = |z₁||z₂|, arg(z₁/z₂) = arg(z₁) - arg(z₂)',
    note: 'Keep principal argument θ in (-π, π].'
  },
  {
    id: 'p1',
    subject: 'Physics',
    title: 'Simple Harmonic Motion (SHM)',
    formula: 'a = -ω²x | v² = ω²(A² - x²)\nT = 2π / ω | Pendulum: T = 2π√(l/g)\nSpring: T = 2π√(m/k)',
    note: 'Velocity is max at mean position (x=0); acceleration is max at extremes (x=±A).'
  },
  {
    id: 'p2',
    subject: 'Physics',
    title: 'Gravitational & Electrostatic Fields',
    formula: 'F = GMm / r² | g = GM / r² | V = -GM / r\nF = (1 / 4πε₀)(q₁q₂ / r²) | E = -dV/dr\nEscape velocity: vₑ = √(2gR)',
    note: 'Gravitational potential is always negative; zero at infinity.'
  },
  {
    id: 'p3',
    subject: 'Physics',
    title: 'Current Electricity & Kirchhoff’s Laws',
    formula: 'V = IR | P = VI = I²R = V²/R\nTerminal PD: V = E - Ir\nWheatstone Balance: R₁/R₂ = R₃/R₄',
    note: 'Max power transfer to external load occurs when R = r (internal resistance).'
  },
  {
    id: 'p4',
    subject: 'Physics',
    title: 'Photoelectric Effect & Radiation',
    formula: 'hf = Φ + ½mv²_max = hf₀ + eVₛ\nλ = h / p (de Broglie)\nN = N₀ e^(-λt) | T₁/₂ = ln(2) / λ',
    note: 'Stopping potential Vₛ depends only on frequency, not intensity.'
  },
  {
    id: 'c1',
    subject: 'Chemistry',
    title: 'Ideal Gas & Thermochemistry',
    formula: 'PV = nRT (R = 8.314 J mol⁻¹ K⁻¹)\nΔG° = ΔH° - TΔS°\nΔH°_rxn = ΣΔH°_f(products) - ΣΔH°_f(reactants)',
    note: 'Reaction is spontaneous at constant T, P when ΔG < 0.'
  },
  {
    id: 'c2',
    subject: 'Chemistry',
    title: 'Equilibria, pH & Buffer Solutions',
    formula: 'Kp = Kc(RT)^Δn | Kw = [H⁺][OH⁻] = 10⁻¹⁴ (25°C)\npH = pKa + log([Salt]/[Acid])\nKsp(AₓBᵧ) = xˣ yʸ s^(x+y)',
    note: 'Henderson-Hasselbalch equation applies to weak acid/conjugate base buffers.'
  },
  {
    id: 'c3',
    subject: 'Chemistry',
    title: 'Key Organic Conversions',
    formula: 'Alkene → Alcohol: dil. H₂SO₄ / H₂O\n1° Alcohol → Aldehyde: PCC / CH₂Cl₂\n1° Alcohol → Carboxylic Acid: KMnO₄/H⁺ or K₂Cr₂O₇/H⁺\nBenzene → Nitrobenzene: conc. HNO₃ + conc. H₂SO₄',
    note: 'Check Markovnikov vs anti-Markovnikov (HBr + peroxide) regioselectivity.'
  },
  {
    id: 'b1',
    subject: 'Biology',
    title: 'Cellular Respiration (Aerobic Summary)',
    formula: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + 32 ATP\n1. Glycolysis (Cytosol): 2 ATP + 2 NADH\n2. Link + Krebs (Matrix): 2 ATP + 8 NADH + 2 FADH₂\n3. Oxidative Phosphorylation (Cristae): ~28 ATP',
    note: 'Memorize exact locations and enzyme roles from the NIE Biology Resource Book.'
  },
  {
    id: 'b2',
    subject: 'Biology',
    title: 'Photosynthesis: C3 vs C4 Plants',
    formula: 'C3: RuBisCO fixes CO₂ → 3-PGA (Mesophyll)\nC4: PEP Carboxylase fixes CO₂ → OAA (Mesophyll) → Malate → Calvin Cycle (Bundle Sheath)',
    note: 'C4 plants minimize photorespiration under high temperature and light intensity.'
  },
  {
    id: 'b3',
    subject: 'Biology',
    title: 'Hardy-Weinberg Equilibrium (Genetics)',
    formula: 'p + q = 1 (Allele frequencies)\np² + 2pq + q² = 1 (Genotype frequencies)',
    note: 'Requires large population, random mating, no mutation, no migration, no natural selection.'
  }
];

/* ==========================================================================
   7. VERIFIED SRI LANKAN A/L ONLINE RESOURCES (From Grounded Search)
   ========================================================================== */
const ONLINE_RESOURCES = [
  {
    title: 'Department of Examinations — Past Papers',
    desc: 'Official G.C.E. A/L past papers archive by year (doenets.lk).',
    url: 'https://www.doenets.lk/pastpapers',
    tag: 'Official'
  },
  {
    title: 'Department of Examinations — Marking Schemes & Evaluation Reports',
    desc: 'Official Chief Examiner evaluation reports and marking schemes.',
    url: 'https://www.doenets.lk/evaluationreports',
    tag: 'Marking Schemes'
  },
  {
    title: 'E-Thaksalawa — G.C.E. A/L Courses & Past Papers (English)',
    desc: 'Ministry of Education online lessons, model papers, and term test papers.',
    url: 'https://e-thaksalawa.moe.gov.lk/lcms/course/index.php?categoryid=80&lang=en',
    tag: 'MOE Portal'
  },
  {
    title: 'E-Thaksalawa — G.C.E. A/L Courses (Tamil Medium)',
    desc: 'Ministry of Education Tamil medium A/L lessons and past papers.',
    url: 'https://e-thaksalawa.moe.gov.lk/lcms/course/index.php?categoryid=80&lang=ta_lk',
    tag: 'Tamil Medium'
  },
  {
    title: 'G.C.E. A/L Biology Syllabus & Chapter Guide',
    desc: 'Structured overview of all 10 Sri Lankan NIE Biology syllabus units.',
    url: 'https://alevellers.lk/biology/',
    tag: 'Biology'
  },
  {
    title: 'G.C.E. A/L Physics NIE Syllabus Guide',
    desc: 'Unit breakdown for Grade 12 & 13 NIE Physics.',
    url: 'https://academy.idasara.org/subjects/al-physics/',
    tag: 'Physics'
  },
  {
    title: 'G.C.E. A/L Combined Mathematics NIE Guide',
    desc: 'Pure & Applied Mathematics competencies and period allocations.',
    url: 'https://academy.idasara.org/subjects/al-combined-maths/',
    tag: 'Combined Maths'
  }
];

const SUBJECT_LIST = [
  'Biology',
  'Combined Maths',
  'Physics',
  'Chemistry',
  'General English / GIT'
];

const SUBJECT_COLORS = {
  Biology: '#10b981',
  'Combined Maths': '#6366f1',
  Physics: '#0ea5e9',
  Chemistry: '#f59e0b',
  'General English / GIT': '#ec4899'
};

/* ==========================================================================
   8. DATE & HELPER UTILITIES
   ========================================================================== */
function formatDateISO(d) {
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${yr}-${mo}-${da}`;
}

function addDaysISO(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return formatDateISO(d);
}

function getDayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  return Math.floor(diff / 86400000);
}

function calcGrade(pct) {
  if (pct >= 75) return { letter: 'A', color: 'text-emerald-500' };
  if (pct >= 65) return { letter: 'B', color: 'text-sky-500' };
  if (pct >= 55) return { letter: 'C', color: 'text-amber-500' };
  if (pct >= 35) return { letter: 'S', color: 'text-orange-500' };
  return { letter: 'F', color: 'text-rose-500' };
}

function getDefaultState() {
  return {
    profile: {
      name: 'Student',
      stream: 'bio',
      dailyGoalHours: 6,
      examTitle: 'G.C.E. A/L 2027',
      examDate: '2027-08-02T08:30'
    },
    settings: {
      lang: 'en',
      theme: 'system',
      glassMode: 'full',
      animMode: 'full',
      soundEnabled: true,
      geminiApiKey: '',
      geminiModel: 'gemini-3.8-flash'
    },
    tasks: [],
    studyLogs: [],
    syllabusProgress: {},
    pastPapers: {},
    chatHistory: []
  };
}

/* ==========================================================================
   9. MAIN APPLICATION COMPONENT
   ========================================================================== */

async function callGeminiWithFallback(apiKey, preferredModel, payload) {
  const trimmedKey = (apiKey || '').trim();

  // If user didn't enter a personal key, use the built-in secure Vercel server endpoint (/api/gemini)
  if (!trimmedKey) {
    const serverRes = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: preferredModel, payload })
    });
    if (!serverRes.ok) {
      let msg = `API error ${serverRes.status}`;
      try {
        const errData = await serverRes.json();
        if (errData?.error) msg = errData.error;
      } catch (_) {}
      throw new Error(msg);
    }
    return await serverRes.json();
  }

  // Otherwise call Google Gemini API directly with the user's own key
  const candidates = [
    preferredModel,
    'gemini-3.8-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash'
  ].filter((v, i, a) => v && a.indexOf(v) === i);

  let lastErr = null;
  for (const model of candidates) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': trimmedKey
        },
        body: JSON.stringify(payload)
      }
    );
    if (res.ok) {
      const data = await res.json();
      return { data, usedModel: model };
    }
    lastErr = new Error(`API error ${res.status}`);
    if (res.status !== 404) break;
  }
  throw lastErr || new Error('Gemini API request failed');
}

export default function App() {
  const [state, setState] = useState(() => {
    const saved = safeLoadLocal();
    if (saved && saved.profile && saved.settings) {
      return {
        ...getDefaultState(),
        ...saved,
        profile: { ...getDefaultState().profile, ...saved.profile },
        settings: { ...getDefaultState().settings, ...saved.settings }
      };
    }
    return getDefaultState();
  });

  const [activeTab, setActiveTab] = useState('home');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [systemDark, setSystemDark] = useState(() => {
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (_) {
      return false;
    }
  });
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Hydrate from IndexedDB if localStorage was cleared on legacy device
  useEffect(() => {
    if (!safeLoadLocal()) {
      safeLoadIDB((idbData) => {
        if (idbData && idbData.profile && idbData.settings) {
          setState((prev) => ({ ...prev, ...idbData }));
        }
      });
    }
  }, []);

  // Persist every state change to localStorage + IndexedDB
  useEffect(() => {
    safeSaveLocal(state);
  }, [state]);

  // Listen to online/offline & system dark mode
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    let mq;
    const onMq = (e) => setSystemDark(e.matches);
    try {
      mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    } catch (_) {}

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if (mq) {
        if (mq.removeEventListener) mq.removeEventListener('change', onMq);
        else if (mq.removeListener) mq.removeListener(onMq);
      }
    };
  }, []);

  const showToast = useCallback((msg, type = 'info') => {
    setToast({ msg, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3800);
  }, []);

  const isDark =
    state.settings.theme === 'dark' ||
    (state.settings.theme === 'system' && systemDark);

  const t = TRANSLATIONS[state.settings.lang] || TRANSLATIONS.en;

  const updateSettings = (patch) =>
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));

  const updateProfile = (patch) =>
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));

  /* ---------------- Background Schedule Reminder Checker ---------------- */
  const alertedIdsRef = useRef(new Set());
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const todayStr = formatDateISO(now);
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHM = `${hh}:${mm}`;

      state.tasks.forEach((task) => {
        if (
          !task.completed &&
          task.date === todayStr &&
          task.startTime === currentHM &&
          !alertedIdsRef.current.has(task.id)
        ) {
          alertedIdsRef.current.add(task.id);
          if (state.settings.soundEnabled) playStudyChime();
          const subjLabel = t.subjects[task.subject] || task.subject;
          showToast(`⏰ ${subjLabel}: ${task.topic} (${task.startTime})`, 'success');
          try {
            if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
              new Notification(`${t.appName} — ${subjLabel}`, {
                body: `${task.topic} (${task.startTime} – ${task.endTime})`
              });
            }
          } catch (_) {}
        }
      });
    };
    const interval = setInterval(checkReminders, 15000);
    return () => clearInterval(interval);
  }, [state.tasks, state.settings.soundEnabled, t, showToast]);

  /* ---------------- Countdown Timer State ---------------- */
  const [nowTick, setNowTick] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const countdown = useMemo(() => {
    const target = new Date(state.profile.examDate).getTime();
    const diff = Math.max(0, target - nowTick);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return { days, hours, mins, secs };
  }, [state.profile.examDate, nowTick]);

  const [editingExam, setEditingExam] = useState(false);
  const [examDraftTitle, setExamDraftTitle] = useState(state.profile.examTitle);
  const [examDraftDate, setExamDraftDate] = useState(state.profile.examDate);

  /* ---------------- Daily Motivational Quote ---------------- */
  const [quoteIdx, setQuoteIdx] = useState(() => getDayOfYear() % QUOTES_LIBRARY.length);
  const [onlineQuote, setOnlineQuote] = useState(null);
  const [refreshingQuote, setRefreshingQuote] = useState(false);

  const activeQuoteText = onlineQuote
    ? onlineQuote
    : QUOTES_LIBRARY[quoteIdx % QUOTES_LIBRARY.length][state.settings.lang] ||
      QUOTES_LIBRARY[quoteIdx % QUOTES_LIBRARY.length].en;

  const handleOnlineQuoteRefresh = async () => {
    if (!isOnline) {
      showToast(t.offlineNotice, 'warn');
      return;
    }
    setRefreshingQuote(true);
    try {
      if (isOnline) {
        const langName =
          state.settings.lang === 'si' ? 'Sinhala' : state.settings.lang === 'ta' ? 'Tamil' : 'English';
        const { data } = await callGeminiWithFallback(
          state.settings.geminiApiKey.trim(),
          state.settings.geminiModel,
          {
            contents: [
              {
                parts: [
                  {
                    text: `Write one short, inspiring motivational quote (max 22 words) for a Sri Lankan G.C.E. A/L Science/Maths student in ${langName}. Return only the quote text without quotation marks.`
                  }
                ]
              }
            ]
          }
        );
        if (data) {
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            setOnlineQuote(text);
            showToast('Refreshed quote via Gemini!', 'success');
            setRefreshingQuote(false);
            return;
          }
        }
      }
      // Cycle to a fresh quote from the built-in 32-quote library
      setOnlineQuote(null);
      setQuoteIdx((prev) => (prev + 1 + Math.floor(Math.random() * 5)) % QUOTES_LIBRARY.length);
      showToast('Fresh motivational quote loaded!', 'success');
    } catch (_) {
      setOnlineQuote(null);
      setQuoteIdx((prev) => (prev + 1) % QUOTES_LIBRARY.length);
    } finally {
      setRefreshingQuote(false);
    }
  };

  /* ---------------- Schedule Tab State ---------------- */
  const [selectedDate, setSelectedDate] = useState(() => addDaysISO(1)); // Defaults to Tomorrow's Plan
  const [taskSubject, setTaskSubject] = useState(
    state.profile.stream === 'bio' ? 'Biology' : 'Combined Maths'
  );
  const [taskTopic, setTaskTopic] = useState('');
  const [taskStart, setTaskStart] = useState('16:00');
  const [taskEnd, setTaskEnd] = useState('17:30');
  const [notifPermission, setNotifPermission] = useState(() => {
    try {
      return typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    } catch (_) {
      return 'unsupported';
    }
  });

  const handleRequestNotification = async () => {
    try {
      if (typeof Notification === 'undefined') {
        showToast('Browser notifications are not supported on this device; audio chimes still work!', 'warn');
        return;
      }
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
      if (perm === 'granted') {
        showToast(t.notifEnabled, 'success');
        if (state.settings.soundEnabled) playStudyChime();
      } else {
        showToast('Notification permission denied. In-app sound chimes remain active.', 'warn');
      }
    } catch (_) {
      showToast('In-app audio chimes are ready!', 'info');
    }
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskTopic.trim()) return;
    const newTask = {
      id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: selectedDate,
      subject: taskSubject,
      topic: taskTopic.trim(),
      startTime: taskStart,
      endTime: taskEnd,
      completed: false
    };
    setState((s) => ({ ...s, tasks: [...s.tasks, newTask] }));
    setTaskTopic('');
    showToast(`${t.addTask}: ${newTask.topic}`, 'success');
  };

  const toggleTaskComplete = (id) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((tk) => (tk.id === id ? { ...tk, completed: !tk.completed } : tk))
    }));
  };

  const deleteTask = (id) => {
    setState((s) => ({ ...s, tasks: s.tasks.filter((tk) => tk.id !== id) }));
  };

  /* ---------------- Timer & Study Log State ---------------- */
  const [timerMode, setTimerMode] = useState('pomodoro'); // 'pomodoro' | 'stopwatch'
  const [pomoWorkMins, setPomoWorkMins] = useState(25);
  const [pomoBreakMins, setPomoBreakMins] = useState(5);
  const [pomoPhase, setPomoPhase] = useState('work'); // 'work' | 'break'
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSubject, setTimerSubject] = useState('Physics');
  const [timerTopic, setTimerTopic] = useState('');
  const [elapsedFocusSecs, setElapsedFocusSecs] = useState(0);

  // Manual logger
  const [manualDate, setManualDate] = useState(() => formatDateISO(new Date()));
  const [manualSubject, setManualSubject] = useState('Chemistry');
  const [manualMins, setManualMins] = useState('60');
  const [manualTopic, setManualTopic] = useState('');

  // Stats filter & Calendar month
  const [statsRange, setStatsRange] = useState('week'); // 'week' | 'month' | 'all'
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [selectedCalDay, setSelectedCalDay] = useState(() => formatDateISO(new Date()));

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      if (timerMode === 'stopwatch') {
        setTimerSeconds((s) => s + 1);
        setElapsedFocusSecs((e) => e + 1);
      } else {
        setTimerSeconds((s) => {
          if (s <= 1) {
            if (state.settings.soundEnabled) playStudyChime();
            if (pomoPhase === 'work') {
              setPomoPhase('break');
              showToast('Focus session complete! Time for a short break.', 'success');
              return pomoBreakMins * 60;
            } else {
              setPomoPhase('work');
              setTimerRunning(false);
              showToast('Break finished! Ready for the next round.', 'info');
              return pomoWorkMins * 60;
            }
          }
          if (pomoPhase === 'work') {
            setElapsedFocusSecs((e) => e + 1);
          }
          return s - 1;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerMode, pomoPhase, pomoWorkMins, pomoBreakMins, state.settings.soundEnabled, showToast]);

  const switchTimerMode = (mode) => {
    setTimerRunning(false);
    setTimerMode(mode);
    setPomoPhase('work');
    setElapsedFocusSecs(0);
    setTimerSeconds(mode === 'pomodoro' ? pomoWorkMins * 60 : 0);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setPomoPhase('work');
    setElapsedFocusSecs(0);
    setTimerSeconds(timerMode === 'pomodoro' ? pomoWorkMins * 60 : 0);
  };

  const applyPomoPreset = (w, b) => {
    setTimerRunning(false);
    setPomoWorkMins(w);
    setPomoBreakMins(b);
    setPomoPhase('work');
    setElapsedFocusSecs(0);
    setTimerSeconds(w * 60);
  };

  const handleSaveTimerSession = () => {
    const mins = Math.max(1, Math.round(elapsedFocusSecs / 60));
    if (elapsedFocusSecs < 10) {
      showToast('Run the timer for at least 10 seconds before saving.', 'warn');
      return;
    }
    const newLog = {
      id: `l_${Date.now()}`,
      date: formatDateISO(new Date()),
      subject: timerSubject,
      minutes: mins,
      topic: timerTopic.trim() || `${timerMode === 'pomodoro' ? 'Pomodoro' : 'Stopwatch'} Session`
    };
    setState((s) => ({ ...s, studyLogs: [newLog, ...s.studyLogs] }));
    setTimerRunning(false);
    setElapsedFocusSecs(0);
    setTimerSeconds(timerMode === 'pomodoro' ? pomoWorkMins * 60 : 0);
    setTimerTopic('');
    if (state.settings.soundEnabled) playStudyChime();
    showToast(`Saved ${mins} mins of ${t.subjects[timerSubject] || timerSubject}!`, 'success');
  };

  const handleManualLog = (e) => {
    e.preventDefault();
    const mins = parseInt(manualMins, 10);
    if (!mins || mins <= 0) return;
    const newLog = {
      id: `l_${Date.now()}`,
      date: manualDate,
      subject: manualSubject,
      minutes: mins,
      topic: manualTopic.trim() || 'Self Study'
    };
    setState((s) => ({ ...s, studyLogs: [newLog, ...s.studyLogs] }));
    setManualTopic('');
    showToast(`Logged ${mins} mins for ${t.subjects[manualSubject] || manualSubject}`, 'success');
  };

  const deleteLog = (id) => {
    setState((s) => ({ ...s, studyLogs: s.studyLogs.filter((l) => l.id !== id) }));
  };

  /* ---------------- Derived Study Analytics ---------------- */
  const todayISO = formatDateISO(new Date());
  const todayLoggedMins = useMemo(
    () =>
      state.studyLogs
        .filter((l) => l.date === todayISO)
        .reduce((sum, l) => sum + l.minutes, 0),
    [state.studyLogs, todayISO]
  );

  const dailyGoalMins = Math.max(30, (state.profile.dailyGoalHours || 6) * 60);
  const todayPct = Math.min(100, Math.round((todayLoggedMins / dailyGoalMins) * 100));

  const studyStreak = useMemo(() => {
    const datesSet = new Set(state.studyLogs.map((l) => l.date));
    let streak = 0;
    const cur = new Date();
    for (let i = 0; i < 365; i++) {
      const iso = formatDateISO(cur);
      if (datesSet.has(iso)) {
        streak++;
      } else if (i > 0) {
        break;
      }
      cur.setDate(cur.getDate() - 1);
    }
    return streak;
  }, [state.studyLogs]);

  const filteredLogs = useMemo(() => {
    const now = new Date();
    return state.studyLogs.filter((l) => {
      if (statsRange === 'all') return true;
      const d = new Date(`${l.date}T00:00:00`);
      const diffDays = (now - d) / 86400000;
      if (statsRange === 'week') return diffDays <= 7;
      if (statsRange === 'month') return diffDays <= 31;
      return true;
    });
  }, [state.studyLogs, statsRange]);

  const chartData = useMemo(() => {
    const totals = {};
    SUBJECT_LIST.forEach((s) => (totals[s] = 0));
    filteredLogs.forEach((l) => {
      totals[l.subject] = (totals[l.subject] || 0) + l.minutes / 60;
    });
    return SUBJECT_LIST.map((s) => ({
      subject: s === 'Combined Maths' ? 'C. Maths' : s === 'General English / GIT' ? 'Eng/GIT' : s,
      fullSubject: s,
      hours: Number((totals[s] || 0).toFixed(2)),
      color: SUBJECT_COLORS[s]
    }));
  }, [filteredLogs]);

  const totalFilteredHours = useMemo(
    () => (filteredLogs.reduce((sum, l) => sum + l.minutes, 0) / 60).toFixed(1),
    [filteredLogs]
  );

  /* ---------------- A/L Hub State ---------------- */
  const [hubSubTab, setHubSubTab] = useState('syllabus'); // 'syllabus' | 'papers' | 'formulas' | 'online'
  const [hubSubject, setHubSubject] = useState(
    state.profile.stream === 'bio' ? 'Biology' : 'Combined Maths'
  );
  const [formulaSearch, setFormulaSearch] = useState('');
  const [formulaFilter, setFormulaFilter] = useState('All');
  const [liveRoomSecs, setLiveRoomSecs] = useState(0);
  const [liveRoomActive, setLiveRoomActive] = useState(false);

  useEffect(() => {
    if (!liveRoomActive) return;
    const id = setInterval(() => setLiveRoomSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [liveRoomActive]);

  const cycleSyllabusStatus = (subject, unitIdx) => {
    const key = `${subject}::${unitIdx}`;
    setState((s) => {
      const cur = s.syllabusProgress[key] || 'todo';
      const next = cur === 'todo' ? 'doing' : cur === 'doing' ? 'done' : 'todo';
      return {
        ...s,
        syllabusProgress: { ...s.syllabusProgress, [key]: next }
      };
    });
  };

  const updatePastPaper = (subject, year, field, value) => {
    const key = `${subject}::${year}`;
    const numVal = value === '' ? '' : Math.max(0, Math.min(field === 'mcq' ? 50 : 100, Number(value)));
    setState((s) => ({
      ...s,
      pastPapers: {
        ...s.pastPapers,
        [key]: {
          mcq: '',
          structured: '',
          essay: '',
          ...(s.pastPapers[key] || {}),
          [field]: numVal
        }
      }
    }));
  };

  /* ---------------- AI Tutor State ---------------- */
  const [aiSubTab, setAiSubTab] = useState('plan'); // 'plan' | 'chat'
  const [planStream, setPlanStream] = useState(state.profile.stream);
  const [planWeakSubjects, setPlanWeakSubjects] = useState(['Physics', 'Chemistry']);
  const [planHours, setPlanHours] = useState(5);
  const [planMonths, setPlanMonths] = useState(8);
  const [planStartDate, setPlanStartDate] = useState(() => addDaysISO(1));
  const [generatedPlan, setGeneratedPlan] = useState([]);
  const [planSourceLabel, setPlanSourceLabel] = useState('');
  const [planLoading, setPlanLoading] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (aiSubTab === 'chat' && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: state.settings.animMode === 'off' ? 'auto' : 'smooth' });
    }
  }, [state.chatHistory, aiSubTab, state.settings.animMode]);

  const toggleWeakSubject = (subj) => {
    setPlanWeakSubjects((prev) =>
      prev.includes(subj) ? prev.filter((x) => x !== subj) : [...prev, subj]
    );
  };

  const buildOfflineFallbackPlan = () => {
    const core =
      planStream === 'bio'
        ? ['Biology', 'Chemistry', 'Physics']
        : ['Combined Maths', 'Physics', 'Chemistry'];
    const weak = planWeakSubjects.length > 0 ? planWeakSubjects : [core[0]];
    const ordered = [...new Set([...weak, ...core, 'General English / GIT'])];
    const blocks = [];
    let currentHour = 15;
    const totalBlocks = Math.max(2, Math.min(5, Math.ceil(planHours / 1.5)));

    for (let i = 0; i < totalBlocks; i++) {
      const subj = ordered[i % ordered.length];
      const isWeak = weak.includes(subj);
      const startH = String(currentHour).padStart(2, '0');
      const endH = String(Math.min(23, currentHour + 1)).padStart(2, '0');
      const endM = isWeak ? '30' : '15';
      const units = SYLLABUS_DATA[subj] || ['Comprehension & Essay Practice'];
      const focusTopic =
        planMonths <= 4
          ? `${units[i % units.length]} + Timed Past Paper Marking Scheme`
          : `${units[i % units.length]} — Active Recall & MCQ Drill`;
      blocks.push({
        date: planStartDate,
        subject: subj,
        topic: focusTopic,
        startTime: `${startH}:00`,
        endTime: `${endH}:${endM}`
      });
      currentHour = Math.min(22, currentHour + 2);
    }
    return blocks;
  };

  const handleGeneratePlan = async () => {
    setPlanLoading(true);
    const apiKey = state.settings.geminiApiKey.trim();
    if (!isOnline) {
      const fallback = buildOfflineFallbackPlan();
      setGeneratedPlan(fallback);
      setPlanSourceLabel(
        !isOnline
          ? 'Generated Offline (Smart A/L Heuristic)'
          : 'Generated Locally (Add Gemini API Key in Settings for AI)'
      );
      setPlanLoading(false);
      showToast('Study plan generated!', 'success');
      return;
    }

    try {
      const streamLabel = planStream === 'bio' ? 'Biological Science (Biology, Chemistry, Physics)' : 'Physical Science (Combined Maths, Physics, Chemistry)';
      const prompt = `You are a Sri Lankan G.C.E. A/L academic strategist.
Student Stream: ${streamLabel}
Weak Subjects: ${planWeakSubjects.join(', ') || 'None specified'}
Daily Free Study Hours: ${planHours} hours
Months Left to Exam: ${planMonths} months
Target Date: ${planStartDate}

Return ONLY a valid JSON array (no markdown fences) of 3 to 5 study sessions for ${planStartDate} fitting within ${planHours} hours total. Each object must have exact keys:
- "subject": one of ["Biology", "Combined Maths", "Physics", "Chemistry", "General English / GIT"]
- "topic": specific NIE A/L syllabus unit or past paper task (concise, max 60 chars)
- "startTime": "HH:MM" (24h format)
- "endTime": "HH:MM" (24h format)`;

      const { data, usedModel } = await callGeminiWithFallback(
        apiKey,
        state.settings.geminiModel,
        {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4 }
        }
      );
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = rawText.match(/\[[\s\S]*\]/);
      if (!jsonMatch) throw new Error('Invalid JSON response');
      const parsed = JSON.parse(jsonMatch[0]);
      const normalized = parsed.map((item) => ({
        date: planStartDate,
        subject: SUBJECT_LIST.includes(item.subject) ? item.subject : (planStream === 'bio' ? 'Biology' : 'Combined Maths'),
        topic: String(item.topic || 'Focused Revision').slice(0, 80),
        startTime: /^\d{2}:\d{2}$/.test(item.startTime) ? item.startTime : '16:00',
        endTime: /^\d{2}:\d{2}$/.test(item.endTime) ? item.endTime : '17:30'
      }));
      setGeneratedPlan(normalized);
      setPlanSourceLabel(`Generated with Google ${usedModel}`);
      showToast('AI Study Plan ready!', 'success');
    } catch (err) {
      const fallback = buildOfflineFallbackPlan();
      setGeneratedPlan(fallback);
      setPlanSourceLabel('Fallback Local Plan (Check Gemini API key or network)');
      showToast('Could not reach Gemini API; created smart local plan instead.', 'warn');
    } finally {
      setPlanLoading(false);
    }
  };

  const handleAddPlanToSchedule = () => {
    if (!generatedPlan.length) return;
    const newTasks = generatedPlan.map((p, idx) => ({
      id: `ai_${Date.now()}_${idx}`,
      date: p.date,
      subject: p.subject,
      topic: p.topic,
      startTime: p.startTime,
      endTime: p.endTime,
      completed: false
    }));
    setState((s) => ({ ...s, tasks: [...s.tasks, ...newTasks] }));
    setSelectedDate(planStartDate);
    showToast(`Added ${newTasks.length} sessions to your Schedule!`, 'success');
    setActiveTab('schedule');
  };

  const handleSendChat = async (customPrompt) => {
    const text = (customPrompt || chatInput).trim();
    if (!text) return;
    setChatInput('');
    const userMsg = { id: `m_${Date.now()}`, role: 'user', text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setState((s) => ({ ...s, chatHistory: [...s.chatHistory, userMsg] }));
    setChatLoading(true);

    const apiKey = state.settings.geminiApiKey.trim();
    if (!isOnline) {
      const offlineReply = !isOnline
        ? 'You are currently offline. Your question is saved in chat history—reconnect to the internet to query Google Gemini Pro, or check the A/L Hub Formula Vault for offline notes.'
        : 'Please add your Google Gemini API Key in Settings (top-right gear icon) to activate live AI Tutor answers in Sinhala, English, and Tamil.';
      setState((s) => ({
        ...s,
        chatHistory: [
          ...s.chatHistory,
          { id: `m_${Date.now() + 1}`, role: 'assistant', text: offlineReply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        ]
      }));
      setChatLoading(false);
      return;
    }

    try {
      const langName =
        state.settings.lang === 'si' ? 'Sinhala' : state.settings.lang === 'ta' ? 'Tamil' : 'English';
      const systemCtx = `You are an expert Sri Lankan G.C.E. A/L tutor specializing in NIE Biology, Combined Mathematics, Physics, and Chemistry. Answer clearly, step-by-step, aligned with Sri Lankan marking schemes. Reply in ${langName} unless the student asks in another language.`;
      const historyPayload = state.chatHistory.slice(-6).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }));

      const { data } = await callGeminiWithFallback(
        apiKey,
        state.settings.geminiModel,
        {
          systemInstruction: { parts: [{ text: systemCtx }] },
          contents: [...historyPayload, { role: 'user', parts: [{ text }] }]
        }
      );
      const replyText =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'No response returned from Gemini. Please try again.';
      setState((s) => ({
        ...s,
        chatHistory: [
          ...s.chatHistory,
          { id: `m_${Date.now() + 1}`, role: 'assistant', text: replyText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        ]
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        chatHistory: [
          ...s.chatHistory,
          {
            id: `m_${Date.now() + 1}`,
            role: 'assistant',
            text: `Could not reach Gemini API (${err.message}). Verify your API key and model in Settings.`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]
      }));
    } finally {
      setChatLoading(false);
    }
  };

  /* ---------------- JSON Export / Import Backup ---------------- */
  const handleExportJSON = () => {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lanka-al-planner-backup-${formatDateISO(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('JSON Backup exported successfully!', 'success');
    } catch (_) {
      showToast('Export failed on this browser.', 'warn');
    }
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed.profile || !parsed.settings) {
          showToast('Invalid backup file format.', 'warn');
          return;
        }
        setState({
          ...getDefaultState(),
          ...parsed,
          profile: { ...getDefaultState().profile, ...parsed.profile },
          settings: { ...getDefaultState().settings, ...parsed.settings }
        });
        showToast('Backup restored successfully!', 'success');
      } catch (_) {
        showToast('Could not parse JSON backup file.', 'warn');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  /* ---------------- Dynamic Glassmorphism & Animation Classes ---------------- */
  const glassClass =
    state.settings.glassMode === 'full'
      ? 'glass-full'
      : state.settings.glassMode === 'light'
      ? 'glass-light'
      : 'glass-off';

  const animClass =
    state.settings.animMode === 'full'
      ? 'anim-full'
      : state.settings.animMode === 'reduced'
      ? 'anim-reduced'
      : 'anim-off';

  const greetingText = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return t.greetingMorning;
    if (hr < 17) return t.greetingAfternoon;
    return t.greetingEvening;
  }, [t]);

  const tasksForSelectedDate = useMemo(
    () =>
      state.tasks
        .filter((tk) => tk.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [state.tasks, selectedDate]
  );

  const tasksForToday = useMemo(
    () =>
      state.tasks
        .filter((tk) => tk.date === todayISO)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [state.tasks, todayISO]
  );

  /* ---------------- Calendar Grid Computation ---------------- */
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const minsByDate = {};
    state.studyLogs.forEach((l) => {
      minsByDate[l.date] = (minsByDate[l.date] || 0) + l.minutes;
    });
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso, mins: minsByDate[iso] || 0 });
    }
    return cells;
  }, [calYear, calMonth, state.studyLogs]);

  const selectedDayLogs = useMemo(
    () => state.studyLogs.filter((l) => l.date === selectedCalDay),
    [state.studyLogs, selectedCalDay]
  );

  const filteredFormulas = useMemo(() => {
    const q = formulaSearch.trim().toLowerCase();
    return FORMULA_VAULT.filter((f) => {
      const matchSubj = formulaFilter === 'All' || f.subject === formulaFilter;
      const matchQ =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.formula.toLowerCase().includes(q) ||
        f.note.toLowerCase().includes(q) ||
        f.subject.toLowerCase().includes(q);
      return matchSubj && matchQ;
    });
  }, [formulaSearch, formulaFilter]);

  const formatTimerClock = (totalSecs) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const navItems = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'schedule', label: t.navSchedule, icon: Calendar },
    { id: 'log', label: t.navLog, icon: Clock },
    { id: 'hub', label: t.navHub, icon: BookOpen },
    { id: 'ai', label: t.navAI, icon: Sparkles }
  ];

  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (todayPct / 100) * ringCircumference;

  return (
    <div
      className={`min-h-screen font-sans ${isDark ? 'theme-dark text-slate-100' : 'theme-light text-slate-900'} ${glassClass} ${animClass}`}
    >
      {/* Dynamic Performance & Glassmorphism CSS */}
      <style>{`
        .theme-light {
          background: radial-gradient(circle at 12% 10%, #e0f2fe 0%, #f1f5f9 45%, #ede9fe 100%);
        }
        .theme-dark {
          background: radial-gradient(circle at 15% 10%, #0f172a 0%, #0b1120 50%, #1e1b4b 100%);
        }
        .glass-full.theme-light .glass-card {
          background: rgba(255, 255, 255, 0.68);
          -webkit-backdrop-filter: blur(18px) saturate(160%);
          backdrop-filter: blur(18px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.72);
          box-shadow: 0 8px 30px rgba(15, 23, 42, 0.07);
        }
        .glass-full.theme-dark .glass-card {
          background: rgba(15, 23, 42, 0.62);
          -webkit-backdrop-filter: blur(18px) saturate(160%);
          backdrop-filter: blur(18px) saturate(160%);
          border: 1px solid rgba(148, 163, 184, 0.18);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
        }
        .glass-light.theme-light .glass-card {
          background: rgba(255, 255, 255, 0.86);
          -webkit-backdrop-filter: blur(6px);
          backdrop-filter: blur(6px);
          border: 1px solid rgba(203, 213, 225, 0.8);
          box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
        }
        .glass-light.theme-dark .glass-card {
          background: rgba(15, 23, 42, 0.84);
          -webkit-backdrop-filter: blur(6px);
          backdrop-filter: blur(6px);
          border: 1px solid rgba(71, 85, 105, 0.45);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
        }
        .glass-off.theme-light .glass-card {
          background: #ffffff;
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
          border: 1px solid #cbd5e1;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
        }
        .glass-off.theme-dark .glass-card {
          background: #111827;
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
          border: 1px solid #334155;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
        }
        .anim-full * {
          transition-duration: 200ms;
        }
        .anim-reduced * {
          transition-duration: 80ms !important;
          animation-duration: 0.01ms !important;
        }
        .anim-off *, .anim-off *::before, .anim-off *::after {
          transition: none !important;
          animation: none !important;
        }
      `}</style>

      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-4 right-4 left-4 sm:left-auto z-50 max-w-sm ml-auto">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center justify-between gap-3 border ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : toast.type === 'warn'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-indigo-600 text-white border-indigo-500'
            }`}
          >
            <span>{toast.msg}</span>
            <button onClick={() => setToast(null)} className="opacity-80 hover:opacity-100" aria-label="Dismiss">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 glass-card border-b">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 flex items-center justify-center text-white shrink-0 shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="truncate">
              <h1 className="font-bold text-sm sm:text-base leading-tight truncate">{t.appName}</h1>
              <p className={`text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {t.appSub}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : isDark
                      ? 'text-slate-300 hover:bg-slate-800/70'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Network Pill, Language Switcher, Theme, Settings */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                isOnline
                  ? isDark
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-emerald-100 text-emerald-700'
                  : isDark
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {isOnline ? t.onlineMode : t.offlineMode}
            </span>

            {/* Instant Trilingual Switcher */}
            <div className={`flex items-center rounded-lg p-0.5 text-xs font-semibold ${isDark ? 'bg-slate-800' : 'bg-slate-200/80'}`}>
              {[
                { code: 'si', label: 'සිං' },
                { code: 'en', label: 'EN' },
                { code: 'ta', label: 'தமி' }
              ].map((l) => (
                <button
                  key={l.code}
                  onClick={() => updateSettings({ lang: l.code })}
                  className={`px-2 py-1 rounded-md ${
                    state.settings.lang === l.code
                      ? 'bg-indigo-600 text-white'
                      : isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setSettingsOpen(true)}
              className={`p-2 rounded-xl border ${
                isDark
                  ? 'border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200'
                  : 'border-slate-300 bg-white/80 hover:bg-slate-100 text-slate-700'
              }`}
              aria-label={t.settingsTitle}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-5 pb-24 md:pb-10 space-y-5">
        {/* ==============================================================
            TAB 1: HOME (DASHBOARD)
           ============================================================== */}
        {activeTab === 'home' && (
          <div className="space-y-5">
            {/* Greeting & Stream Banner */}
            <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-bold">
                    {greetingText}, {state.profile.name}!
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-600/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
                    {state.profile.stream === 'bio' ? t.bioStream : t.mathsStream}
                  </span>
                </div>
                <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {new Date().toLocaleDateString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('log')}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm"
                >
                  <Play className="w-4 h-4" />
                  {t.startStudying}
                </button>
                <button
                  onClick={() => setActiveTab('schedule')}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold border ${
                    isDark
                      ? 'border-slate-700 bg-slate-800/70 hover:bg-slate-700'
                      : 'border-slate-300 bg-white/80 hover:bg-slate-100'
                  }`}
                >
                  {t.planNow}
                </button>
              </div>
            </div>

            {/* Countdown + Today's Progress Ring */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Editable A/L Exam Countdown */}
              <div className="lg:col-span-2 glass-card rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-indigo-500" />
                    <h3 className="font-bold text-base">
                      {t.examCountdown}: <span className="text-indigo-500">{state.profile.examTitle}</span>
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setExamDraftTitle(state.profile.examTitle);
                      setExamDraftDate(state.profile.examDate);
                      setEditingExam(!editingExam);
                    }}
                    className={`text-xs font-medium px-2.5 py-1.5 rounded-lg flex items-center gap-1 border ${
                      isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {t.editExam}
                  </button>
                </div>

                {editingExam ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-2">
                    <input
                      type="text"
                      value={examDraftTitle}
                      onChange={(e) => setExamDraftTitle(e.target.value)}
                      className={`px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                      placeholder="Exam Name"
                    />
                    <input
                      type="datetime-local"
                      value={examDraftDate}
                      onChange={(e) => setExamDraftDate(e.target.value)}
                      className={`px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                    />
                    <button
                      onClick={() => {
                        updateProfile({ examTitle: examDraftTitle || 'G.C.E. A/L', examDate: examDraftDate });
                        setEditingExam(false);
                        showToast('Exam countdown updated!', 'success');
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Save className="w-4 h-4" /> Save
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 sm:gap-4 my-2">
                    {[
                      { val: countdown.days, label: t.days },
                      { val: countdown.hours, label: t.hours },
                      { val: countdown.mins, label: t.mins },
                      { val: countdown.secs, label: t.secs }
                    ].map((box) => (
                      <div
                        key={box.label}
                        className={`rounded-2xl p-3 sm:p-4 text-center border ${
                          isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white/70 border-slate-200'
                        }`}
                      >
                        <div className="text-2xl sm:text-4xl font-extrabold tracking-tight text-indigo-500">
                          {String(box.val).padStart(2, '0')}
                        </div>
                        <div className={`text-xs font-medium mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {box.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <span className="flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-amber-500" />
                    {t.streakDays}: <strong className={isDark ? 'text-white' : 'text-slate-900'}>{studyStreak}</strong>
                  </span>
                  <span>
                    {t.glassEffect.split(' ')[0]}: <strong>{state.settings.glassMode.toUpperCase()}</strong>
                  </span>
                </div>
              </div>

              {/* Today's Study Progress Ring */}
              <div className="glass-card rounded-2xl p-5 flex flex-col items-center justify-center text-center">
                <h3 className="font-bold text-sm mb-3">{t.todayProgress}</h3>
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r={ringRadius}
                      fill="none"
                      stroke={isDark ? '#1e293b' : '#e2e8f0'}
                      strokeWidth="10"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r={ringRadius}
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold">{todayPct}%</span>
                    <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {(todayLoggedMins / 60).toFixed(1)}h / {state.profile.dailyGoalHours}h
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>{t.dailyGoal}:</span>
                  <button
                    onClick={() => updateProfile({ dailyGoalHours: Math.max(1, state.profile.dailyGoalHours - 1) })}
                    className={`w-6 h-6 rounded-md font-bold ${isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-200 hover:bg-slate-300'}`}
                  >
                    -
                  </button>
                  <span className="font-semibold">{state.profile.dailyGoalHours}h</span>
                  <button
                    onClick={() => updateProfile({ dailyGoalHours: Math.min(16, state.profile.dailyGoalHours + 1) })}
                    className={`w-6 h-6 rounded-md font-bold ${isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-200 hover:bg-slate-300'}`}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Daily Rotating Motivational Quote (32 Trilingual Offline Quotes + Online Refresh) */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  <h3 className="font-bold text-sm sm:text-base">{t.dailyQuote}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-200/80 text-slate-600'}`}>
                    #{quoteIdx + 1} / {QUOTES_LIBRARY.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setOnlineQuote(null);
                      setQuoteIdx((i) => (i - 1 + QUOTES_LIBRARY.length) % QUOTES_LIBRARY.length);
                    }}
                    className={`p-1.5 rounded-lg border ${isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'}`}
                    aria-label="Previous quote"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setOnlineQuote(null);
                      setQuoteIdx((i) => (i + 1) % QUOTES_LIBRARY.length);
                    }}
                    className={`p-1.5 rounded-lg border ${isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'}`}
                    aria-label="Next quote"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleOnlineQuoteRefresh}
                    disabled={refreshingQuote}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-600 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshingQuote ? 'animate-spin' : ''}`} />
                    {t.refreshOnline}
                  </button>
                </div>
              </div>
              <p className="text-base sm:text-lg font-medium leading-relaxed italic">
                “{activeQuoteText}”
              </p>
            </div>

            {/* Today's Planned Sessions Preview */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-teal-500" />
                  {t.upcomingToday}
                </h3>
                <button
                  onClick={() => {
                    setSelectedDate(todayISO);
                    setActiveTab('schedule');
                  }}
                  className="text-xs font-semibold text-indigo-500 hover:underline"
                >
                  {t.navSchedule} →
                </button>
              </div>
              {tasksForToday.length === 0 ? (
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {t.noTasksToday}
                </p>
              ) : (
                <div className="space-y-2">
                  {tasksForToday.map((tk) => (
                    <div
                      key={tk.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                        isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white/70 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button onClick={() => toggleTaskComplete(tk.id)}>
                          {tk.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <div className={`text-sm font-semibold truncate ${tk.completed ? 'line-through opacity-60' : ''}`}>
                            {tk.topic}
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-2">
                            <span
                              className="inline-block w-2 h-2 rounded-full"
                              style={{ backgroundColor: SUBJECT_COLORS[tk.subject] || '#6366f1' }}
                            />
                            {t.subjects[tk.subject] || tk.subject} • {tk.startTime}–{tk.endTime}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB 2: SCHEDULE (TOMORROW'S PLAN & REMINDERS)
           ============================================================== */}
        {activeTab === 'schedule' && (
          <div className="space-y-5">
            {/* Header & Notification/Sound Bar */}
            <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-500" />
                  {t.scheduleTitle}
                </h2>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {selectedDate === addDaysISO(1) ? `${t.tomorrow} (${selectedDate})` : selectedDate}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleRequestNotification}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
                    notifPermission === 'granted'
                      ? 'bg-emerald-600/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
                      : 'bg-indigo-600 text-white border-indigo-500'
                  }`}
                >
                  {notifPermission === 'granted' ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                  {notifPermission === 'granted' ? t.notifEnabled : t.enableNotif}
                </button>
                <button
                  onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
                    isDark ? 'border-slate-700 bg-slate-800/70' : 'border-slate-300 bg-white/80'
                  }`}
                >
                  {state.settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-teal-500" /> : <VolumeX className="w-3.5 h-3.5 text-rose-500" />}
                  {state.settings.soundEnabled ? t.soundOn : t.soundOff}
                </button>
                <button
                  onClick={() => {
                    playStudyChime();
                    showToast('Audio reminder chime tested!', 'info');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                    isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {t.testChime}
                </button>
              </div>
            </div>

            {/* Quick Date Selector */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { label: t.today, iso: addDaysISO(0) },
                { label: t.tomorrow, iso: addDaysISO(1) },
                { label: t.nextDay, iso: addDaysISO(2) }
              ].map((d) => (
                <button
                  key={d.iso}
                  onClick={() => setSelectedDate(d.iso)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
                    selectedDate === d.iso
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : isDark
                      ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                      : 'bg-white/80 text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {d.label}
                </button>
              ))}
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                  isDark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-800'
                }`}
              />
            </div>

            {/* Add Study Task Form */}
            <form onSubmit={handleAddTask} className="glass-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.subject}</label>
                <select
                  value={taskSubject}
                  onChange={(e) => setTaskSubject(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                >
                  {SUBJECT_LIST.map((s) => (
                    <option key={s} value={s}>
                      {t.subjects[s] || s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">{t.topic}</label>
                <input
                  type="text"
                  required
                  value={taskTopic}
                  onChange={(e) => setTaskTopic(e.target.value)}
                  placeholder={t.topicPlaceholder}
                  className={`w-full px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.startTime}</label>
                  <input
                    type="time"
                    value={taskStart}
                    onChange={(e) => setTaskStart(e.target.value)}
                    className={`w-full px-2 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.endTime}</label>
                  <input
                    type="time"
                    value={taskEnd}
                    onChange={(e) => setTaskEnd(e.target.value)}
                    className={`w-full px-2 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                  />
                </div>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {t.addTask}
                </button>
              </div>
            </form>

            {/* Scheduled Tasks List */}
            <div className="glass-card rounded-2xl p-5">
              {tasksForSelectedDate.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-10 h-10 mx-auto text-slate-400 mb-2" />
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t.noTasksDate}</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tasksForSelectedDate.map((tk) => (
                    <div
                      key={tk.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                        isDark ? 'bg-slate-900/55 border-slate-800' : 'bg-white/80 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button onClick={() => toggleTaskComplete(tk.id)} aria-label="Toggle done">
                          {tk.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <div className={`font-semibold text-sm truncate ${tk.completed ? 'line-through opacity-55' : ''}`}>
                            {tk.topic}
                          </div>
                          <div className="flex items-center gap-2 text-xs mt-0.5 flex-wrap">
                            <span
                              className="px-2 py-0.5 rounded-md font-semibold text-white text-[11px]"
                              style={{ backgroundColor: SUBJECT_COLORS[tk.subject] || '#6366f1' }}
                            >
                              {t.subjects[tk.subject] || tk.subject}
                            </span>
                            <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                              {tk.startTime} – {tk.endTime}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteTask(tk.id)}
                        className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 shrink-0"
                        aria-label="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB 3: LOG & STATS (PERMANENT STUDY TRACKER)
           ============================================================== */}
        {activeTab === 'log' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Pomodoro / Stopwatch Card */}
              <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className={`flex p-1 rounded-xl text-xs font-semibold ${isDark ? 'bg-slate-900' : 'bg-slate-200/80'}`}>
                      <button
                        onClick={() => switchTimerMode('pomodoro')}
                        className={`px-3 py-1.5 rounded-lg ${timerMode === 'pomodoro' ? 'bg-indigo-600 text-white' : ''}`}
                      >
                        {t.pomodoro}
                      </button>
                      <button
                        onClick={() => switchTimerMode('stopwatch')}
                        className={`px-3 py-1.5 rounded-lg ${timerMode === 'stopwatch' ? 'bg-indigo-600 text-white' : ''}`}
                      >
                        {t.stopwatch}
                      </button>
                    </div>
                    {timerMode === 'pomodoro' && (
                      <div className="flex items-center gap-1.5 text-xs">
                        <button
                          onClick={() => applyPomoPreset(25, 5)}
                          className={`px-2 py-1 rounded-lg border ${pomoWorkMins === 25 ? 'border-indigo-500 text-indigo-500 font-bold' : isDark ? 'border-slate-700' : 'border-slate-300'}`}
                        >
                          25/5
                        </button>
                        <button
                          onClick={() => applyPomoPreset(50, 10)}
                          className={`px-2 py-1 rounded-lg border ${pomoWorkMins === 50 ? 'border-indigo-500 text-indigo-500 font-bold' : isDark ? 'border-slate-700' : 'border-slate-300'}`}
                        >
                          50/10
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="text-center py-4">
                    {timerMode === 'pomodoro' && (
                      <span
                        className={`inline-block px-3 py-0.5 rounded-full text-xs font-semibold mb-2 ${
                          pomoPhase === 'work'
                            ? 'bg-indigo-600/15 text-indigo-500'
                            : 'bg-emerald-600/15 text-emerald-500'
                        }`}
                      >
                        {pomoPhase === 'work' ? t.workPhase : t.breakPhase}
                      </span>
                    )}
                    <div className="text-5xl sm:text-6xl font-extrabold tracking-tight font-mono">
                      {formatTimerClock(timerSeconds)}
                    </div>
                    <p className={`text-xs mt-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Tracked focus: {Math.floor(elapsedFocusSecs / 60)}m {elapsedFocusSecs % 60}s
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-3">
                    <select
                      value={timerSubject}
                      onChange={(e) => setTimerSubject(e.target.value)}
                      className={`px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                    >
                      {SUBJECT_LIST.map((s) => (
                        <option key={s} value={s}>
                          {t.subjects[s] || s}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={timerTopic}
                      onChange={(e) => setTimerTopic(e.target.value)}
                      placeholder={t.topicPlaceholder}
                      className={`px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    onClick={() => setTimerRunning((r) => !r)}
                    className={`px-5 py-2.5 rounded-xl font-semibold text-sm text-white flex items-center gap-2 ${
                      timerRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {timerRunning ? t.pause : t.start}
                  </button>
                  <button
                    onClick={resetTimer}
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold border flex items-center gap-1.5 ${
                      isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t.reset}
                  </button>
                  <button
                    onClick={handleSaveTimerSession}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    {t.saveSession}
                  </button>
                </div>
              </div>

              {/* Manual Study Logger */}
              <form onSubmit={handleManualLog} className="glass-card rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-teal-500" />
                    {t.manualLog}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t.date}</label>
                      <input
                        type="date"
                        value={manualDate}
                        onChange={(e) => setManualDate(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t.subject}</label>
                      <select
                        value={manualSubject}
                        onChange={(e) => setManualSubject(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                      >
                        {SUBJECT_LIST.map((s) => (
                          <option key={s} value={s}>
                            {t.subjects[s] || s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t.durationMins}</label>
                      <input
                        type="number"
                        min="5"
                        max="720"
                        required
                        value={manualMins}
                        onChange={(e) => setManualMins(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t.topic}</label>
                      <input
                        type="text"
                        value={manualTopic}
                        onChange={(e) => setManualTopic(e.target.value)}
                        placeholder={t.topicPlaceholder}
                        className={`w-full px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="mt-4 w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
                >
                  {t.addLog}
                </button>
              </form>
            </div>

            {/* Subject-wise Bar Chart & KPIs */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-500" />
                  {t.studyStats}
                </h3>
                <div className={`flex p-1 rounded-xl text-xs font-semibold self-start ${isDark ? 'bg-slate-900' : 'bg-slate-200/80'}`}>
                  {[
                    { id: 'week', label: t.thisWeek },
                    { id: 'month', label: t.thisMonth },
                    { id: 'all', label: t.allTime }
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setStatsRange(r.id)}
                      className={`px-3 py-1 rounded-lg ${statsRange === r.id ? 'bg-indigo-600 text-white' : ''}`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-5">
                <div className={`p-3 rounded-xl border text-center ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white/70 border-slate-200'}`}>
                  <div className="text-xl sm:text-2xl font-extrabold text-indigo-500">{totalFilteredHours}h</div>
                  <div className="text-xs text-slate-500">{t.totalHours}</div>
                </div>
                <div className={`p-3 rounded-xl border text-center ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white/70 border-slate-200'}`}>
                  <div className="text-xl sm:text-2xl font-extrabold text-amber-500">{studyStreak}</div>
                  <div className="text-xs text-slate-500">{t.streakDays}</div>
                </div>
                <div className={`p-3 rounded-xl border text-center ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white/70 border-slate-200'}`}>
                  <div className="text-xl sm:text-2xl font-extrabold text-emerald-500">{filteredLogs.length}</div>
                  <div className="text-xs text-slate-500">{t.sessionsCount}</div>
                </div>
              </div>

              <div className="relative h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                    <XAxis dataKey="subject" tick={{ fontSize: 12, fill: isDark ? '#cbd5e1' : '#475569' }} />
                    <YAxis tick={{ fontSize: 12, fill: isDark ? '#cbd5e1' : '#475569' }} unit="h" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? '#0f172a' : '#ffffff',
                        borderColor: isDark ? '#334155' : '#cbd5e1',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="hours" radius={[8, 8, 0, 0]}>
                      {chartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Interactive Monthly Calendar + Selected Day Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-base">{t.studyCalendar}</h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (calMonth === 0) {
                          setCalMonth(11);
                          setCalYear((y) => y - 1);
                        } else setCalMonth((m) => m - 1);
                      }}
                      className={`p-1.5 rounded-lg border ${isDark ? 'border-slate-700' : 'border-slate-300'}`}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-semibold min-w-[110px] text-center">
                      {new Date(calYear, calMonth).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                    </span>
                    <button
                      onClick={() => {
                        if (calMonth === 11) {
                          setCalMonth(0);
                          setCalYear((y) => y + 1);
                        } else setCalMonth((m) => m + 1);
                      }}
                      className={`p-1.5 rounded-lg border ${isDark ? 'border-slate-700' : 'border-slate-300'}`}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-slate-500 mb-2">
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {calendarDays.map((cell, i) => {
                    if (!cell) return <div key={`e_${i}`} />;
                    const active = cell.iso === selectedCalDay;
                    const intensity =
                      cell.mins >= 240
                        ? 'bg-emerald-600 text-white'
                        : cell.mins >= 120
                        ? 'bg-emerald-500/75 text-white'
                        : cell.mins > 0
                        ? 'bg-emerald-500/30 text-emerald-700 dark:text-emerald-200'
                        : isDark
                        ? 'bg-slate-900/60 text-slate-300'
                        : 'bg-slate-100 text-slate-700';
                    return (
                      <button
                        key={cell.iso}
                        onClick={() => setSelectedCalDay(cell.iso)}
                        className={`p-2 rounded-xl text-xs font-semibold flex flex-col items-center justify-center ${intensity} ${
                          active ? 'ring-2 ring-indigo-500' : ''
                        }`}
                      >
                        <span>{cell.day}</span>
                        {cell.mins > 0 && (
                          <span className="text-[10px] opacity-90">{(cell.mins / 60).toFixed(1)}h</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <h4 className="font-bold text-sm mb-3">Logs for {selectedCalDay}</h4>
                {selectedDayLogs.length === 0 ? (
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    No study logs recorded on this day.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {selectedDayLogs.map((l) => (
                      <div
                        key={l.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                          isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white/80 border-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{l.topic}</div>
                          <div className="text-slate-500">
                            {t.subjects[l.subject] || l.subject} • <strong>{l.minutes}m</strong>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteLog(l.id)}
                          className="text-rose-500 p-1 hover:bg-rose-500/10 rounded"
                          aria-label="Delete log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            TAB 4: A/L HUB (SYLLABUS, PAST PAPERS, FORMULAS, ONLINE BONUS)
           ============================================================== */}
        {activeTab === 'hub' && (
          <div className="space-y-5">
            {/* Hub Sub-Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'syllabus', label: t.syllabusTracker, icon: CheckCircle2 },
                { id: 'papers', label: t.pastPapers, icon: Award },
                { id: 'formulas', label: t.formulaVault, icon: Layers },
                { id: 'online', label: t.onlineBonus, icon: Wifi }
              ].map((st) => {
                const Icon = st.icon;
                return (
                  <button
                    key={st.id}
                    onClick={() => setHubSubTab(st.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 ${
                      hubSubTab === st.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : isDark
                        ? 'glass-card text-slate-300 hover:bg-slate-800'
                        : 'glass-card text-slate-700 hover:bg-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {st.label}
                  </button>
                );
              })}
            </div>

            {/* Subject Pills for Syllabus & Past Papers */}
            {(hubSubTab === 'syllabus' || hubSubTab === 'papers') && (
              <div className="flex flex-wrap gap-2">
                {Object.keys(SYLLABUS_DATA).map((subj) => (
                  <button
                    key={subj}
                    onClick={() => setHubSubject(subj)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                      hubSubject === subj
                        ? 'text-white border-transparent'
                        : isDark
                        ? 'border-slate-700 bg-slate-900/60 text-slate-300'
                        : 'border-slate-300 bg-white/80 text-slate-700'
                    }`}
                    style={hubSubject === subj ? { backgroundColor: SUBJECT_COLORS[subj] } : {}}
                  >
                    {t.subjects[subj] || subj}
                  </button>
                ))}
              </div>
            )}

            {/* Sub-tab 1: NIE Syllabus Checklist */}
            {hubSubTab === 'syllabus' && (() => {
              const units = SYLLABUS_DATA[hubSubject] || [];
              const doneCount = units.filter((_, idx) => state.syllabusProgress[`${hubSubject}::${idx}`] === 'done').length;
              const pct = units.length ? Math.round((doneCount / units.length) * 100) : 0;
              return (
                <div className="glass-card rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base">
                      {t.subjects[hubSubject] || hubSubject} — NIE Syllabus ({doneCount}/{units.length})
                    </h3>
                    <span className="text-sm font-bold text-emerald-500">{pct}%</span>
                  </div>
                  <div className={`w-full h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: SUBJECT_COLORS[hubSubject] || '#10b981' }}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {units.map((u, idx) => {
                      const status = state.syllabusProgress[`${hubSubject}::${idx}`] || 'todo';
                      return (
                        <button
                          key={idx}
                          onClick={() => cycleSyllabusStatus(hubSubject, idx)}
                          className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 ${
                            isDark ? 'bg-slate-900/55 border-slate-800 hover:border-indigo-500/50' : 'bg-white/80 border-slate-200 hover:border-indigo-400'
                          }`}
                        >
                          <span className={`text-xs sm:text-sm font-medium ${status === 'done' ? 'line-through opacity-70' : ''}`}>
                            {u}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                              status === 'done'
                                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                                : status === 'doing'
                                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                                : isDark
                                ? 'bg-slate-800 text-slate-400'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {status === 'done' ? t.mastered : status === 'doing' ? t.inProgress : t.notStarted}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Sub-tab 2: Past Paper Marks Tracker (2015-2025) */}
            {hubSubTab === 'papers' && (
              <div className="glass-card rounded-2xl p-5 overflow-x-auto">
                <h3 className="font-bold text-base mb-3">
                  {t.subjects[hubSubject] || hubSubject} — {t.pastPapers}
                </h3>
                <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[520px]">
                  <thead>
                    <tr className={`border-b ${isDark ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-600'}`}>
                      <th className="py-2 pr-3">{t.year}</th>
                      <th className="py-2 px-2">{hubSubject === 'Combined Maths' ? 'Pure /100' : t.mcq}</th>
                      <th className="py-2 px-2">{hubSubject === 'Combined Maths' ? 'Applied /100' : t.structured}</th>
                      {hubSubject !== 'Combined Maths' && <th className="py-2 px-2">{t.essay}</th>}
                      <th className="py-2 pl-3 text-right">{t.grade}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PAST_PAPER_YEARS.map((yr) => {
                      const rec = state.pastPapers[`${hubSubject}::${yr}`] || { mcq: '', structured: '', essay: '' };
                      const isMaths = hubSubject === 'Combined Maths';
                      const hasAny = rec.mcq !== '' || rec.structured !== '' || (!isMaths && rec.essay !== '');
                      let avgPct = 0;
                      if (hasAny) {
                        if (isMaths) {
                          avgPct = Math.round(((Number(rec.mcq) || 0) + (Number(rec.structured) || 0)) / 2);
                        } else {
                          const p1 = ((Number(rec.mcq) || 0) / 50) * 100;
                          const p2 = ((Number(rec.structured) || 0) + (Number(rec.essay) || 0)) / 2;
                          avgPct = Math.round((p1 + p2) / 2);
                        }
                      }
                      const g = calcGrade(avgPct);
                      return (
                        <tr key={yr} className={`border-b ${isDark ? 'border-slate-800/80' : 'border-slate-200/70'}`}>
                          <td className="py-2 pr-3 font-bold">{yr}</td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min="0"
                              max={isMaths ? 100 : 50}
                              value={rec.mcq}
                              onChange={(e) => updatePastPaper(hubSubject, yr, 'mcq', e.target.value)}
                              placeholder="—"
                              className={`w-20 px-2 py-1 rounded-lg border text-center ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={rec.structured}
                              onChange={(e) => updatePastPaper(hubSubject, yr, 'structured', e.target.value)}
                              placeholder="—"
                              className={`w-20 px-2 py-1 rounded-lg border text-center ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                            />
                          </td>
                          {!isMaths && (
                            <td className="py-2 px-2">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={rec.essay}
                                onChange={(e) => updatePastPaper(hubSubject, yr, 'essay', e.target.value)}
                                placeholder="—"
                                className={`w-20 px-2 py-1 rounded-lg border text-center ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                              />
                            </td>
                          )}
                          <td className="py-2 pl-3 text-right font-bold">
                            {hasAny ? (
                              <span className={g.color}>
                                {avgPct}% ({g.letter})
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Sub-tab 3: Offline Formula & Concept Vault */}
            {hubSubTab === 'formulas' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={formulaSearch}
                      onChange={(e) => setFormulaSearch(e.target.value)}
                      placeholder={t.searchFormulas}
                      className={`w-full pl-9 pr-3 py-2.5 rounded-xl text-sm border ${isDark ? 'bg-slate-900/80 border-slate-700' : 'bg-white/90 border-slate-300'}`}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['All', 'Combined Maths', 'Physics', 'Chemistry', 'Biology'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setFormulaFilter(f)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold ${
                          formulaFilter === f
                            ? 'bg-indigo-600 text-white'
                            : isDark
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {f === 'All' ? 'All' : t.subjects[f] || f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredFormulas.map((card) => (
                    <div key={card.id} className="glass-card rounded-2xl p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold text-sm">{card.title}</h4>
                        <span
                          className="px-2 py-0.5 rounded-md text-[11px] font-semibold text-white shrink-0"
                          style={{ backgroundColor: SUBJECT_COLORS[card.subject] || '#6366f1' }}
                        >
                          {t.subjects[card.subject] || card.subject}
                        </span>
                      </div>
                      <pre
                        className={`p-3 rounded-xl text-xs font-mono whitespace-pre-wrap leading-relaxed ${
                          isDark ? 'bg-slate-950/70 text-teal-300' : 'bg-slate-900 text-teal-200'
                        }`}
                      >
                        {card.formula}
                      </pre>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{card.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-tab 4: Online-Only Bonus Section (Auto-detected via navigator.onLine) */}
            {hubSubTab === 'online' && (
              <div className="space-y-4">
                {!isOnline ? (
                  <div className="glass-card rounded-2xl p-8 text-center space-y-3">
                    <WifiOff className="w-10 h-10 mx-auto text-amber-500" />
                    <h3 className="font-bold text-base">{t.offlineMode}</h3>
                    <p className={`text-sm max-w-md mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {t.offlineNotice}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Live Study Room Focus Pulse */}
                    <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500 mb-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          Live Online Study Room
                        </span>
                        <h3 className="font-bold text-base">{t.onlineBonusTitle}</h3>
                        <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          Start a synced focus block alongside Sri Lankan A/L students preparing for 2026/2027 exams.
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xl font-bold">{formatTimerClock(liveRoomSecs)}</span>
                        <button
                          onClick={() => setLiveRoomActive((a) => !a)}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold text-white ${
                            liveRoomActive ? 'bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-700'
                          }`}
                        >
                          {liveRoomActive ? t.pause : 'Join Focus'}
                        </button>
                      </div>
                    </div>

                    {/* Official & Verified Sri Lankan A/L Resource Links */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {ONLINE_RESOURCES.map((res) => (
                        <a
                          key={res.url}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="glass-card rounded-2xl p-4 flex items-start justify-between gap-3 hover:border-indigo-500/60"
                        >
                          <div>
                            <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-indigo-600/15 text-indigo-500 mb-1.5">
                              {res.tag}
                            </span>
                            <h4 className="font-bold text-sm">{res.title}</h4>
                            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              {res.desc}
                            </p>
                          </div>
                          <ExternalLink className="w-4 h-4 text-indigo-500 shrink-0 mt-1" />
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==============================================================
            TAB 5: AI TUTOR (GOOGLE GEMINI PRO INTEGRATION)
           ============================================================== */}
        {activeTab === 'ai' && (
          <div className="space-y-5">
            {/* API Key Status Banner */}
            <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm">
                <Key className="w-4 h-4 shrink-0 text-emerald-500" />
                <span className="font-medium">
                  {state.settings.geminiApiKey
                    ? `${t.apiKeySet} (${state.settings.geminiModel})`
                    : t.apiKeyMissing}
                </span>
              </div>
              <button
                onClick={() => setSettingsOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0 self-start sm:self-auto"
              >
                {t.configureKey}
              </button>
            </div>

            {/* Sub-tab Switcher */}
            <div className="flex gap-2">
              <button
                onClick={() => setAiSubTab('plan')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                  aiSubTab === 'plan'
                    ? 'bg-indigo-600 text-white'
                    : isDark
                    ? 'glass-card text-slate-300'
                    : 'glass-card text-slate-700'
                }`}
              >
                <Zap className="w-4 h-4" />
                {t.aiPlanGen}
              </button>
              <button
                onClick={() => setAiSubTab('chat')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                  aiSubTab === 'chat'
                    ? 'bg-indigo-600 text-white'
                    : isDark
                    ? 'glass-card text-slate-300'
                    : 'glass-card text-slate-700'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                {t.aiChat}
              </button>
            </div>

            {/* AI Study Plan Generator */}
            {aiSubTab === 'plan' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="glass-card rounded-2xl p-5 space-y-4">
                  <h3 className="font-bold text-base">{t.aiPlanGen}</h3>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">{t.stream}</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'bio', label: t.bioStream },
                        { id: 'maths', label: t.mathsStream }
                      ].map((st) => (
                        <button
                          key={st.id}
                          onClick={() => setPlanStream(st.id)}
                          className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                            planStream === st.id
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : isDark
                              ? 'border-slate-700 bg-slate-900/60'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">{t.weakSubjects}</label>
                    <div className="flex flex-wrap gap-1.5">
                      {SUBJECT_LIST.map((s) => {
                        const active = planWeakSubjects.includes(s);
                        return (
                          <button
                            key={s}
                            onClick={() => toggleWeakSubject(s)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                              active
                                ? 'bg-amber-500 text-slate-950 border-amber-500'
                                : isDark
                                ? 'border-slate-700 bg-slate-900/60 text-slate-300'
                                : 'border-slate-300 bg-white text-slate-700'
                            }`}
                          >
                            {t.subjects[s] || s}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t.dailyFreeHours}: <span className="text-indigo-500">{planHours}h</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="12"
                        value={planHours}
                        onChange={(e) => setPlanHours(Number(e.target.value))}
                        className="w-full accent-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t.monthsLeft}: <span className="text-indigo-500">{planMonths}m</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="24"
                        value={planMonths}
                        onChange={(e) => setPlanMonths(Number(e.target.value))}
                        className="w-full accent-indigo-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">{t.date}</label>
                    <input
                      type="date"
                      value={planStartDate}
                      onChange={(e) => setPlanStartDate(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
                    />
                  </div>

                  <button
                    onClick={handleGeneratePlan}
                    disabled={planLoading}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-500 hover:opacity-95 text-white font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    {planLoading ? t.generating : t.generatePlan}
                  </button>
                </div>

                {/* Generated Plan Output */}
                <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h4 className="font-bold text-sm">Generated Study Plan ({planStartDate})</h4>
                      {planSourceLabel && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-600/15 text-indigo-500 font-medium">
                          {planSourceLabel}
                        </span>
                      )}
                    </div>

                    {generatedPlan.length === 0 ? (
                      <div className="py-12 text-center">
                        <Zap className="w-9 h-9 mx-auto text-slate-400 mb-2" />
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          Configure your stream, weak subjects, and hours, then click Generate to build a tailored Sri Lankan A/L plan.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {generatedPlan.map((item, idx) => (
                          <div
                            key={idx}
                            className={`p-3 rounded-xl border ${
                              isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white/80 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span
                                className="px-2 py-0.5 rounded-md font-semibold text-white"
                                style={{ backgroundColor: SUBJECT_COLORS[item.subject] || '#6366f1' }}
                              >
                                {t.subjects[item.subject] || item.subject}
                              </span>
                              <span className="font-mono text-slate-500">
                                {item.startTime} – {item.endTime}
                              </span>
                            </div>
                            <div className="text-sm font-semibold">{item.topic}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {generatedPlan.length > 0 && (
                    <button
                      onClick={handleAddPlanToSchedule}
                      className="mt-4 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      {t.addToSchedule}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* A/L Doubt Solver Chat */}
            {aiSubTab === 'chat' && (
              <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col h-[520px]">
                <div className="flex items-center justify-between pb-3 border-b mb-3 border-slate-500/20">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    <h3 className="font-bold text-sm">{t.aiChat}</h3>
                  </div>
                  {state.chatHistory.length > 0 && (
                    <button
                      onClick={() => setState((s) => ({ ...s, chatHistory: [] }))}
                      className="text-xs text-rose-500 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t.clearChat}
                    </button>
                  )}
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {state.chatHistory.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-3">
                      <GraduationCap className="w-10 h-10 text-indigo-500 opacity-80" />
                      <p className={`text-sm max-w-md ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        Ask about NIE Biology essays, Organic Chemistry mechanisms, Physics derivations, or Combined Maths integration in Sinhala, English, or Tamil.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {[
                          'Explain C3 vs C4 photosynthesis for A/L Biology essay',
                          'How to integrate ∫ x·e^(2x) dx step by step?',
                          'State Kirchhoff’s laws and Wheatstone bridge balance'
                        ].map((sample) => (
                          <button
                            key={sample}
                            onClick={() => handleSendChat(sample)}
                            className={`text-xs px-3 py-1.5 rounded-full border ${
                              isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {sample}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    state.chatHistory.map((m) => (
                      <div
                        key={m.id}
                        className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed ${
                            m.role === 'user'
                              ? 'bg-indigo-600 text-white rounded-br-sm'
                              : isDark
                              ? 'bg-slate-800/90 text-slate-100 rounded-bl-sm border border-slate-700'
                              : 'bg-white text-slate-800 rounded-bl-sm border border-slate-200'
                          }`}
                        >
                          {m.text}
                          <div className="text-[10px] opacity-65 mt-1 text-right">{m.time}</div>
                        </div>
                      </div>
                    ))
                  )}
                  {chatLoading && (
                    <div className="text-xs text-indigo-500 font-medium px-2">Thinking...</div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChat();
                  }}
                  className="pt-3 mt-2 border-t border-slate-500/20 flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={t.askDoubtPlaceholder}
                    className={`flex-1 px-3.5 py-2.5 rounded-xl text-sm border ${
                      isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (iPhone 6 / Android 6 Friendly) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 glass-card border-t">
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                  active
                    ? 'text-indigo-500'
                    : isDark
                    ? 'text-slate-400'
                    : 'text-slate-600'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-[64px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ====================================================================
          SETTINGS MODAL (THEME, GLASSMORPHISM, ANIMATIONS, GEMINI KEY, BACKUP)
         ==================================================================== */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4">
          <div
            className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-5 shadow-2xl border space-y-5 ${
              isDark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between border-b pb-3 border-slate-500/20">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-500" />
                {t.settingsTitle}
              </h2>
              <button onClick={() => setSettingsOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-500/15">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student Profile */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500">{t.studentProfile}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={state.profile.name}
                  onChange={(e) => updateProfile({ name: e.target.value })}
                  placeholder={t.studentName}
                  className={`px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                />
                <select
                  value={state.profile.stream}
                  onChange={(e) => updateProfile({ stream: e.target.value })}
                  className={`px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                >
                  <option value="bio">{t.bioStream}</option>
                  <option value="maths">{t.mathsStream}</option>
                </select>
              </div>
            </div>

            {/* Theme Switcher */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500">{t.appearance}</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'light', label: t.light, icon: Sun },
                  { id: 'dark', label: t.dark, icon: Moon },
                  { id: 'system', label: t.system, icon: Monitor }
                ].map((th) => {
                  const Icon = th.icon;
                  return (
                    <button
                      key={th.id}
                      onClick={() => updateSettings({ theme: th.id })}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border ${
                        state.settings.theme === th.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : isDark
                          ? 'border-slate-700 bg-slate-800'
                          : 'border-slate-300 bg-slate-50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {th.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Glassmorphism Performance Control */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500">{t.glassEffect}</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'full', label: t.glassFull },
                  { id: 'light', label: t.glassLight },
                  { id: 'off', label: t.glassOff }
                ].map((g) => (
                  <button
                    key={g.id}
                    onClick={() => updateSettings({ glassMode: g.id })}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border ${
                      state.settings.glassMode === g.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : isDark
                        ? 'border-slate-700 bg-slate-800'
                        : 'border-slate-300 bg-slate-50'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t.glassHint}</p>
            </div>

            {/* Animations Toggle */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500">{t.animations}</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'full', label: t.animFull },
                  { id: 'reduced', label: t.animReduced },
                  { id: 'off', label: t.animOff }
                ].map((a) => (
                  <button
                    key={a.id}
                    onClick={() => updateSettings({ animMode: a.id })}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border ${
                      state.settings.animMode === a.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : isDark
                        ? 'border-slate-700 bg-slate-800'
                        : 'border-slate-300 bg-slate-50'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Google Gemini API Key */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500">{t.geminiSettings}</h3>
              <label className="block text-xs">{t.geminiKeyLabel}</label>
              <input
                type="password"
                value={state.settings.geminiApiKey}
                onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
                placeholder="AIzaSy..."
                className={`w-full px-3 py-2 rounded-xl text-sm border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
              />
              <select
                value={state.settings.geminiModel}
                onChange={(e) => updateSettings({ geminiModel: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl text-xs border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
              >
                <option value="gemini-3.8-flash">gemini-3.8-flash (Recommended)</option>
                <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Fastest Free)</option>
                <option value="gemini-3.6-flash">gemini-3.6-flash</option>
                <option value="gemini-2.5-flash-lite">gemini-2.5-flash-lite</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro (Legacy)</option>
              </select>
            </div>

            {/* JSON Backup Export & Import */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500">{t.backupTitle}</h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={handleExportJSON}
                  className="py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  {t.exportJson}
                </button>
                <label className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  {t.importJson}
                  <input type="file" accept="application/json" onChange={handleImportJSON} className="hidden" />
                </label>
              </div>
            </div>

            {/* PWA Offline Install Tip */}
            <div className={`p-3 rounded-xl text-xs flex items-start gap-2 ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-indigo-50 text-indigo-900'}`}>
              <AlertCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <span>{t.pwaTip}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
