import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type AppLanguage = "en" | "bn" | "ar";

export const APP_LANGUAGES: { code: AppLanguage; label: string; nativeLabel: string }[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "bn", label: "Bangla", nativeLabel: "বাংলা" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية" },
];

const LANGUAGE_KEY = "curiouszen.language.v1";

const messages: Record<AppLanguage, Record<string, string>> = {
  en: {
    language: "Language", topic: "Topic", searchTopics: "Search topics or type your own", popular: "Popular right now",
    niche: "How niche", broad: "Broad", nichest: "Nichest", voice: "Voice", factsPerDay: "Facts per day",
    playful: "Playful", playfulBlurb: "Warm, curious, a little whimsical", plain: "Plain", plainBlurb: "Just the fact. No garnish.",
    comedic: "Comedic", comedicBlurb: "Dry, absurd, punchline-first", interactive: "Interactive", interactiveBlurb: "Think, then uncover the reveal",
    curating: "Curating…", generateFacts: "Generate today's facts", applyRegenerate: "Apply & regenerate", buildQuiz: "Build quiz",
    yourTopic: "your topic", loading: "loading", noFacts: "No facts yet — set your topic below.", readAloud: "Read aloud", stopReading: "Stop reading", speechUnavailable: "Speech isn't available in this browser",
    facts: "Facts", quiz: "Quiz", newQuiz: "New quiz", buildTodaysQuiz: "Build today's quiz", newBatch: "New batch", generateTodaysFacts: "Generate today's facts", tune: "Tune",
    account: "Account", look: "Look", streaks: "Streaks", studio: "Studio", closeStudio: "Close studio", closeNote: "Close note", welcome: "Welcome to CuriousZen", begin: "Begin", studioNote: "A note from the studio",
    dark: "Dark", light: "Light", theme: "Theme", font: "Font", mode: "Mode",
    previousFact: "Previous fact", nextFact: "Next fact", fact: "Fact", quizComplete: "Quiz complete", flawless: "Flawless. Go nichest next time.", solid: "Solid — a few deep cuts got you.", stillToLearn: "Plenty left to learn on this one.", noQuiz: "No quiz yet — generate one below.", writingQuiz: "Writing your quiz…", nextQuestion: "Next question", seeScore: "See score",
    offlineSaved: "You're offline — showing today's saved facts and quiz. New batches resume when you reconnect.", pinIt: "Pin it", addHome: "Add CuriousZen to your home screen", installDescription: "It opens full-screen like a widget from your home screen — and on iOS you can add it to your Lock Screen too. Keeps your topic and still shows today's facts offline.", installApp: "Install app", iosInstall: "Tap Share, then Add to Home Screen.", dismissInstall: "Dismiss install prompt",
    accountHistory: "Your history syncs to your account — clear it any time from the account panel.", deviceSaved: "Your topic, voice and look are saved on this device. Add a username to keep your fact history.",
    streak: "Streak", longest: "Longest", daysTotal: "days total", factsRead: "facts read", badges: "Badges", dailyNudge: "Daily nudge", notificationsOn: "Notifications on", turnOnNotifications: "Turn on notifications", remindMeAt: "Remind me at", backup: "Backup", export: "Export", restore: "Restore", closeStreaks: "Close streaks panel", notificationBlocked: "Notifications are blocked in your browser settings.", backupDownloaded: "Backup downloaded.", backupFailed: "Couldn't build the backup.", restoreReloading: "Restored — reloading.", restoreFailed: "Restore failed.",
    pickUsername: "Pick a username", welcomeBack: "Welcome back", usernameNote: "A username is all you need. Email is optional.", username: "username", passphrase: "passphrase", emailOptional: "email (optional)", createAccount: "Create account", signIn: "Sign in", continueGoogle: "Continue with Google", alreadyUsername: "I already have a username", createUsername: "Create a new username", signedIn: "Signed in", historyCount: "facts seen — new batches skip these.", loadingHistory: "Loading history…", nothingYet: "Nothing yet — generate a batch.", clearHistory: "Clear history", signOut: "Sign out", historyCleared: "History cleared.", clearHistoryFailed: "Couldn't clear history.",
    offlineGenerate: "You're offline — reconnect to generate a new batch.", offlineFacts: "You're offline — showing your saved facts.", offlineQuiz: "You're offline — showing your saved quiz.", fetchFailed: "Couldn't fetch facts. Try again in a moment.", quizFailed: "Couldn't build the quiz. Try again in a moment.",
    category0: "Nature & science", category1: "History & culture", category2: "Sport & games", category3: "Design & making", category4: "Food & everyday", tagline: "One topic, dialled from broad to nichest, in the voice you like — read it, or take the quiz.", noteFromStudio: "A note from the studio", factsViewedSync: "Your history syncs to your account — clear it any time from the account panel.", factsViewedLocal: "Your topic, voice and look are saved on this device. Add a username to keep your fact history.", closeAccount: "Close account panel", usernameInvalid: "Username: 3–24 letters, numbers or underscores.", passwordShort: "Password needs at least 6 characters.", signInFailed: "Sign-in failed.", accountError: "Something went wrong.", signedInToast: "Signed in.", accountWelcome: "Welcome", googleFailed: "Google sign-in failed.",
    badgeSpark: "First Spark", badgeSparkBlurb: "Open CuriousZen once", badgeThree: "Moonlit Trio", badgeThreeBlurb: "3-day streak", badgeWeek: "Week of Wonder", badgeWeekBlurb: "7-day streak", badgeFortnight: "Two Week Cat", badgeFortnightBlurb: "14-day streak", badgeMonth: "Lunar Cycle", badgeMonthBlurb: "30-day streak", badgeReader50: "Fifty Facts", badgeReader50Blurb: "Read 50 facts", badgeReader250: "Fact Hoarder", badgeReader250Blurb: "Read 250 facts", badgeQuiz5: "Quiz Curious", badgeQuiz5Blurb: "Finish 5 quizzes", tune: "Tune", noNotifications: "This browser doesn't support notifications. Install CuriousZen to your home screen for reminders.", backupDescription: "Export saves your topic, look, streak, badges and", backupHistory: "fact history", backupSettings: "settings", backupAsJson: "as a JSON file.", currentDays: "day streak", studioWelcomeMessage: "To the every curious heart out there, this is for you. We see you, we feel you. May Allah SWT Bless you, Ameen.",
  },
  bn: {
    language: "ভাষা", topic: "বিষয়", searchTopics: "বিষয় খুঁজুন বা নিজের বিষয় লিখুন", popular: "এখন জনপ্রিয়",
    niche: "কতটা নির্দিষ্ট", broad: "সাধারণ", nichest: "সবচেয়ে নির্দিষ্ট", voice: "ভঙ্গি", factsPerDay: "প্রতিদিন তথ্য",
    playful: "মজার", playfulBlurb: "উষ্ণ, কৌতূহলোদ্দীপক ও একটু কল্পনাময়", plain: "সাধারণ", plainBlurb: "শুধু তথ্য, বাড়তি কিছু নয়।",
    comedic: "রসাত্মক", comedicBlurb: "শুষ্ক রসিকতা ও অপ্রত্যাশিত মজা", interactive: "অংশগ্রহণমূলক", interactiveBlurb: "ভাবুন, তারপর উত্তরটি জানুন",
    curating: "তৈরি হচ্ছে…", generateFacts: "আজকের তথ্য তৈরি করুন", applyRegenerate: "প্রয়োগ করে আবার তৈরি করুন", buildQuiz: "কুইজ তৈরি করুন",
    yourTopic: "আপনার বিষয়", loading: "লোড হচ্ছে", noFacts: "এখনও কোনো তথ্য নেই — নিচে বিষয় নির্বাচন করুন।", readAloud: "জোরে পড়ুন", stopReading: "পড়া থামান", speechUnavailable: "এই ব্রাউজারে কথা পড়ে শোনানো যায় না",
    facts: "তথ্য", quiz: "কুইজ", newQuiz: "নতুন কুইজ", buildTodaysQuiz: "আজকের কুইজ তৈরি করুন", newBatch: "নতুন তথ্যসমষ্টি", generateTodaysFacts: "আজকের তথ্য তৈরি করুন", tune: "সাজান",
    account: "অ্যাকাউন্ট", look: "দেখতে", streaks: "ধারাবাহিকতা", studio: "স্টুডিও", closeStudio: "স্টুডিও বন্ধ করুন", closeNote: "নোট বন্ধ করুন", welcome: "CuriousZen-এ স্বাগতম", begin: "শুরু করুন", studioNote: "স্টুডিওর বার্তা",
    dark: "ডার্ক", light: "লাইট", theme: "থিম", font: "ফন্ট", mode: "মোড",
    previousFact: "আগের তথ্য", nextFact: "পরের তথ্য", fact: "তথ্য", quizComplete: "কুইজ শেষ", flawless: "দারুণ! পরের বার আরও নির্দিষ্ট বিষয় নিন।", solid: "ভালো করেছেন — কিছু কঠিন তথ্য বাকি ছিল।", stillToLearn: "এই বিষয়ে আরও অনেক কিছু শেখার আছে।", noQuiz: "এখনও কুইজ নেই — নিচে তৈরি করুন।", writingQuiz: "কুইজ তৈরি হচ্ছে…", nextQuestion: "পরের প্রশ্ন", seeScore: "ফলাফল দেখুন",
    offlineSaved: "আপনি অফলাইনে আছেন — আজকের সংরক্ষিত তথ্য ও কুইজ দেখানো হচ্ছে। আবার সংযুক্ত হলে নতুন তথ্য তৈরি হবে।", pinIt: "হোম স্ক্রিনে রাখুন", addHome: "CuriousZen হোম স্ক্রিনে যোগ করুন", installDescription: "হোম স্ক্রিন থেকে এটি পূর্ণ পর্দায় খুলবে। iOS-এ লক স্ক্রিনেও যোগ করা যায়। বিষয় সংরক্ষিত থাকবে এবং আজকের তথ্য অফলাইনেও দেখা যাবে।", installApp: "অ্যাপ ইনস্টল করুন", iosInstall: "শেয়ার-এ চাপ দিন, তারপর হোম স্ক্রিনে যোগ করুন।", dismissInstall: "ইনস্টল বার্তা বন্ধ করুন",
    accountHistory: "আপনার ইতিহাস অ্যাকাউন্টে সংরক্ষিত হয় — অ্যাকাউন্ট থেকে যেকোনো সময় মুছতে পারবেন।", deviceSaved: "আপনার বিষয়, ভঙ্গি ও চেহারা এই ডিভাইসে সংরক্ষিত। তথ্যের ইতিহাস রাখতে ব্যবহারকারীর নাম যোগ করুন।",
    streak: "ধারাবাহিক দিন", longest: "সর্বোচ্চ", daysTotal: "মোট দিন", factsRead: "পড়া তথ্য", badges: "ব্যাজ", dailyNudge: "দৈনিক মনে করানো", notificationsOn: "নোটিফিকেশন চালু", turnOnNotifications: "নোটিফিকেশন চালু করুন", remindMeAt: "মনে করাবেন", backup: "ব্যাকআপ", export: "রপ্তানি", restore: "পুনরুদ্ধার", closeStreaks: "ধারাবাহিকতার প্যানেল বন্ধ করুন", notificationBlocked: "ব্রাউজার সেটিংসে নোটিফিকেশন বন্ধ রয়েছে।", backupDownloaded: "ব্যাকআপ ডাউনলোড হয়েছে।", backupFailed: "ব্যাকআপ তৈরি করা যায়নি।", restoreReloading: "পুনরুদ্ধার হয়েছে — আবার লোড হচ্ছে।", restoreFailed: "পুনরুদ্ধার করা যায়নি।",
    pickUsername: "একটি ব্যবহারকারীর নাম নিন", welcomeBack: "আবার স্বাগতম", usernameNote: "শুধু ব্যবহারকারীর নামই যথেষ্ট। ইমেইল ঐচ্ছিক।", username: "ব্যবহারকারীর নাম", passphrase: "পাসফ্রেজ", emailOptional: "ইমেইল (ঐচ্ছিক)", createAccount: "অ্যাকাউন্ট তৈরি করুন", signIn: "সাইন ইন", continueGoogle: "Google দিয়ে চালিয়ে যান", alreadyUsername: "আমার ব্যবহারকারীর নাম আছে", createUsername: "নতুন ব্যবহারকারীর নাম তৈরি করুন", signedIn: "সাইন ইন করা হয়েছে", historyCount: "টি তথ্য দেখা হয়েছে — নতুন তথ্যসমষ্টিতে এগুলো থাকবে না।", loadingHistory: "ইতিহাস লোড হচ্ছে…", nothingYet: "এখনও কিছু নেই — তথ্য তৈরি করুন।", clearHistory: "ইতিহাস মুছুন", signOut: "সাইন আউট", historyCleared: "ইতিহাস মুছে ফেলা হয়েছে।", clearHistoryFailed: "ইতিহাস মোছা যায়নি।",
    offlineGenerate: "আপনি অফলাইনে — নতুন তথ্য তৈরি করতে সংযোগ করুন।", offlineFacts: "আপনি অফলাইনে — সংরক্ষিত তথ্য দেখানো হচ্ছে।", offlineQuiz: "আপনি অফলাইনে — সংরক্ষিত কুইজ দেখানো হচ্ছে।", fetchFailed: "তথ্য আনা যায়নি। একটু পরে আবার চেষ্টা করুন।", quizFailed: "কুইজ তৈরি করা যায়নি। একটু পরে আবার চেষ্টা করুন।",
    category0: "প্রকৃতি ও বিজ্ঞান", category1: "ইতিহাস ও সংস্কৃতি", category2: "খেলাধুলা ও খেলা", category3: "নকশা ও নির্মাণ", category4: "খাবার ও দৈনন্দিন জীবন", tagline: "একটি বিষয় বেছে নিন, সাধারণ থেকে সবচেয়ে নির্দিষ্ট করুন, পছন্দের ভঙ্গিতে পড়ুন অথবা কুইজ দিন।", noteFromStudio: "স্টুডিওর বার্তা", factsViewedSync: "আপনার ইতিহাস অ্যাকাউন্টে সংরক্ষিত হয় — অ্যাকাউন্ট থেকে যেকোনো সময় মুছতে পারবেন।", factsViewedLocal: "আপনার বিষয়, ভঙ্গি ও চেহারা এই ডিভাইসে সংরক্ষিত। তথ্যের ইতিহাস রাখতে ব্যবহারকারীর নাম যোগ করুন।", closeAccount: "অ্যাকাউন্ট প্যানেল বন্ধ করুন", usernameInvalid: "ব্যবহারকারীর নাম ৩–২৪ অক্ষরের হতে হবে; অক্ষর, সংখ্যা বা আন্ডারস্কোর ব্যবহার করুন।", passwordShort: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।", signInFailed: "সাইন ইন করা যায়নি।", accountError: "কিছু একটা সমস্যা হয়েছে।", signedInToast: "সাইন ইন করা হয়েছে।", accountWelcome: "স্বাগতম", googleFailed: "Google দিয়ে সাইন ইন করা যায়নি।",
    badgeSpark: "প্রথম ঝিলিক", badgeSparkBlurb: "CuriousZen একবার খুলুন", badgeThree: "চাঁদের আলোয় তিন দিন", badgeThreeBlurb: "টানা ৩ দিন", badgeWeek: "কৌতূহলের সপ্তাহ", badgeWeekBlurb: "টানা ৭ দিন", badgeFortnight: "দুই সপ্তাহের বিড়াল", badgeFortnightBlurb: "টানা ১৪ দিন", badgeMonth: "চন্দ্রচক্র", badgeMonthBlurb: "টানা ৩০ দিন", badgeReader50: "পঞ্চাশ তথ্য", badgeReader50Blurb: "৫০টি তথ্য পড়ুন", badgeReader250: "তথ্য সংগ্রাহক", badgeReader250Blurb: "২৫০টি তথ্য পড়ুন", badgeQuiz5: "কৌতূহলী কুইজার", badgeQuiz5Blurb: "৫টি কুইজ শেষ করুন", tune: "সাজান", noNotifications: "এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয়। মনে করানোর জন্য CuriousZen হোম স্ক্রিনে ইনস্টল করুন।", backupDescription: "রপ্তানিতে আপনার বিষয়, চেহারা, ধারাবাহিকতা, ব্যাজ এবং", backupHistory: "তথ্যের ইতিহাস", backupSettings: "সেটিংস", backupAsJson: "JSON ফাইল হিসেবে সংরক্ষিত হয়।", currentDays: "দিনের ধারাবাহিকতা", studioWelcomeMessage: "সকল কৌতূহলী হৃদয়ের প্রতি, এটি তোমাদের জন্য। আমরা তোমাদের দেখি, অনুভব করি। আল্লাহ সুবহানাহু ওয়া তায়ালা তোমাদের বরকত দিন, আমিন।",
  },
  ar: {
    language: "اللغة", topic: "الموضوع", searchTopics: "ابحث عن موضوع أو اكتب موضوعك", popular: "شائع الآن",
    niche: "مستوى التخصص", broad: "عام", nichest: "الأكثر تخصصًا", voice: "الأسلوب", factsPerDay: "حقائق يوميًا",
    playful: "مرح", playfulBlurb: "دافئ وفضولي مع لمسة خيال", plain: "مباشر", plainBlurb: "المعلومة فقط دون إضافات.",
    comedic: "كوميدي", comedicBlurb: "فكاهة جافة ولمسة مفاجئة", interactive: "تفاعلي", interactiveBlurb: "فكّر ثم اكتشف الإجابة",
    curating: "جارٍ التحضير…", generateFacts: "أنشئ حقائق اليوم", applyRegenerate: "تطبيق وإعادة الإنشاء", buildQuiz: "أنشئ الاختبار",
    yourTopic: "موضوعك", loading: "جارٍ التحميل", noFacts: "لا توجد حقائق بعد — اختر موضوعًا أدناه.", readAloud: "استمع إلى الحقيقة", stopReading: "إيقاف القراءة", speechUnavailable: "القراءة الصوتية غير متاحة في هذا المتصفح",
    facts: "حقائق", quiz: "اختبار", newQuiz: "اختبار جديد", buildTodaysQuiz: "أنشئ اختبار اليوم", newBatch: "مجموعة جديدة", generateTodaysFacts: "أنشئ حقائق اليوم", tune: "تخصيص",
    account: "الحساب", look: "المظهر", streaks: "الإنجازات", studio: "الاستوديو", closeStudio: "إغلاق الاستوديو", closeNote: "إغلاق الملاحظة", welcome: "مرحبًا بك في CuriousZen", begin: "ابدأ", studioNote: "رسالة من الاستوديو",
    dark: "داكن", light: "فاتح", theme: "السمة", font: "الخط", mode: "الوضع",
    previousFact: "الحقيقة السابقة", nextFact: "الحقيقة التالية", fact: "حقيقة", quizComplete: "اكتمل الاختبار", flawless: "ممتاز! اختر موضوعًا أكثر تخصصًا في المرة القادمة.", solid: "أحسنت — بقيت بعض المعلومات الدقيقة.", stillToLearn: "ما زال هناك الكثير لتتعلمه عن هذا الموضوع.", noQuiz: "لا يوجد اختبار بعد — أنشئ واحدًا أدناه.", writingQuiz: "جارٍ إعداد الاختبار…", nextQuestion: "السؤال التالي", seeScore: "اعرض النتيجة",
    offlineSaved: "أنت غير متصل — نعرض حقائق اليوم المحفوظة والاختبار. ستعود المجموعات الجديدة عند الاتصال.", pinIt: "أضفه إلى الشاشة", addHome: "أضف CuriousZen إلى الشاشة الرئيسية", installDescription: "يفتح بملء الشاشة من شاشتك الرئيسية. وفي iOS يمكنك إضافته إلى شاشة القفل أيضًا. سيحتفظ بموضوعك ويعرض حقائق اليوم دون اتصال.", installApp: "تثبيت التطبيق", iosInstall: "اضغط على مشاركة، ثم إضافة إلى الشاشة الرئيسية.", dismissInstall: "إخفاء رسالة التثبيت",
    accountHistory: "تتم مزامنة سجلّك مع حسابك — ويمكنك مسحه في أي وقت من لوحة الحساب.", deviceSaved: "يُحفظ موضوعك وأسلوبك ومظهرك على هذا الجهاز. أضف اسم مستخدم للاحتفاظ بسجل الحقائق.",
    streak: "أيام متتالية", longest: "الأطول", daysTotal: "إجمالي الأيام", factsRead: "حقائق مقروءة", badges: "الشارات", dailyNudge: "تذكير يومي", notificationsOn: "التنبيهات مفعّلة", turnOnNotifications: "فعّل التنبيهات", remindMeAt: "ذكّرني عند", backup: "نسخة احتياطية", export: "تصدير", restore: "استعادة", closeStreaks: "إغلاق لوحة الإنجازات", notificationBlocked: "التنبيهات محظورة في إعدادات المتصفح.", backupDownloaded: "تم تنزيل النسخة الاحتياطية.", backupFailed: "تعذّر إنشاء النسخة الاحتياطية.", restoreReloading: "تمت الاستعادة — جارٍ إعادة التحميل.", restoreFailed: "تعذّرت الاستعادة.",
    pickUsername: "اختر اسم مستخدم", welcomeBack: "مرحبًا بعودتك", usernameNote: "اسم المستخدم يكفي. البريد الإلكتروني اختياري.", username: "اسم المستخدم", passphrase: "عبارة المرور", emailOptional: "البريد الإلكتروني (اختياري)", createAccount: "إنشاء حساب", signIn: "تسجيل الدخول", continueGoogle: "المتابعة باستخدام Google", alreadyUsername: "لدي اسم مستخدم بالفعل", createUsername: "إنشاء اسم مستخدم جديد", signedIn: "تم تسجيل الدخول", historyCount: "حقائق تمت مشاهدتها — لن تتكرر في المجموعات الجديدة.", loadingHistory: "جارٍ تحميل السجل…", nothingYet: "لا شيء بعد — أنشئ مجموعة.", clearHistory: "مسح السجل", signOut: "تسجيل الخروج", historyCleared: "تم مسح السجل.", clearHistoryFailed: "تعذّر مسح السجل.",
    offlineGenerate: "أنت غير متصل — اتصل بالإنترنت لإنشاء مجموعة جديدة.", offlineFacts: "أنت غير متصل — نعرض الحقائق المحفوظة.", offlineQuiz: "أنت غير متصل — نعرض الاختبار المحفوظ.", fetchFailed: "تعذّر جلب الحقائق. حاول مجددًا بعد قليل.", quizFailed: "تعذّر إنشاء الاختبار. حاول مجددًا بعد قليل.",
    category0: "الطبيعة والعلوم", category1: "التاريخ والثقافة", category2: "الرياضة والألعاب", category3: "التصميم والصناعة", category4: "الطعام والحياة اليومية", tagline: "اختر موضوعًا، وحدد مستوى تخصصه، ثم اقرأ بالأسلوب الذي تحبه أو اختبر معلوماتك.", noteFromStudio: "رسالة من الاستوديو", factsViewedSync: "تتم مزامنة سجلّك مع حسابك — ويمكنك مسحه في أي وقت من لوحة الحساب.", factsViewedLocal: "يُحفظ موضوعك وأسلوبك ومظهرك على هذا الجهاز. أضف اسم مستخدم للاحتفاظ بسجل الحقائق.", closeAccount: "إغلاق لوحة الحساب", usernameInvalid: "اسم المستخدم: من ٣ إلى ٢٤ حرفًا أو رقمًا أو شرطة سفلية.", passwordShort: "يجب ألا تقل كلمة المرور عن ٦ أحرف.", signInFailed: "تعذّر تسجيل الدخول.", accountError: "حدث خطأ ما.", signedInToast: "تم تسجيل الدخول.", accountWelcome: "مرحبًا", googleFailed: "تعذّر تسجيل الدخول عبر Google.",
    badgeSpark: "الشرارة الأولى", badgeSparkBlurb: "افتح CuriousZen مرة واحدة", badgeThree: "ثلاث ليالٍ مقمرة", badgeThreeBlurb: "٣ أيام متتالية", badgeWeek: "أسبوع من الدهشة", badgeWeekBlurb: "٧ أيام متتالية", badgeFortnight: "قط الأسبوعين", badgeFortnightBlurb: "١٤ يومًا متتاليًا", badgeMonth: "دورة قمرية", badgeMonthBlurb: "٣٠ يومًا متتاليًا", badgeReader50: "خمسون حقيقة", badgeReader50Blurb: "اقرأ ٥٠ حقيقة", badgeReader250: "جامع الحقائق", badgeReader250Blurb: "اقرأ ٢٥٠ حقيقة", badgeQuiz5: "فضولي الاختبارات", badgeQuiz5Blurb: "أكمل ٥ اختبارات", tune: "تخصيص", noNotifications: "هذا المتصفح لا يدعم التنبيهات. ثبّت CuriousZen على الشاشة الرئيسية لتلقي التذكيرات.", backupDescription: "يشمل التصدير موضوعك ومظهرك وإنجازاتك وشاراتك و", backupHistory: "سجل الحقائق", backupSettings: "الإعدادات", backupAsJson: "في ملف JSON.", currentDays: "أيام متتالية", studioWelcomeMessage: "إلى كل قلب فضولي، هذا لكم. نراكم ونشعر بكم. بارك الله فيكم، آمين.",
  },
};

type LocaleContextValue = {
  language: AppLanguage;
  ready: boolean;
  setLanguage: (language: AppLanguage) => void;
  t: (key: string) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("en");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_KEY);
      if (saved === "en" || saved === "bn" || saved === "ar") setLanguageState(saved);
    } catch {
      /* Storage can be disabled. */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    if (ready) {
      try {
        window.localStorage.setItem(LANGUAGE_KEY, language);
      } catch {
        /* Storage can be disabled. */
      }
    }
  }, [language, ready]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      language,
      ready,
      setLanguage: setLanguageState,
      t: (key) => messages[language][key] ?? messages.en[key] ?? key,
    }),
    [language, ready],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used inside LocaleProvider");
  return context;
}

export function speechLanguage(language: AppLanguage) {
  if (language === "bn") return "bn-BD";
  if (language === "ar") return "ar-SA";
  return "en-US";
}