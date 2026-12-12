/**
 * Every text of the student interface (P03-01), in one place. Unless marked otherwise, each text
 * is taken word for word from the supervisor's design file for the student portal
 * (docs/design/student-reference/index.html). Academic names never live here: they come from the
 * plan entered in the system (article 33).
 */
export const studentTexts = {
  journey: {
    title: "رحلتك العلمية",
  },
  stage: {
    details: "عرض التفاصيل",
    /** Counts from the plan: «4 سنوات · 12 فصلًا» in the design file. */
    years: (count: number) =>
      `${String(count)} ${count === 1 ? "سنة" : count === 2 ? "سنتان" : count <= 10 ? "سنوات" : "سنة"}`,
    terms: (count: number) =>
      `${String(count)} ${count === 1 ? "فصل" : count === 2 ? "فصلان" : count <= 10 ? "فصول" : "فصلًا"}`,
    /** The departments of a stage («9 علوم», the supervisor's notes, 12-12-2026). */
    departments: (count: number) =>
      `${String(count)} ${count === 1 ? "علم" : count === 2 ? "علمان" : count <= 10 ? "علوم" : "علمًا"}`,
    status: { done: "مكتملة", current: "جارٍ الآن", upcoming: "قادمة" },
    subjects: (count: number) =>
      `${String(count)} ${count === 1 ? "مادة" : count === 2 ? "مادتان" : count <= 10 ? "مواد" : "مادة"}`,
  },
  stageSheet: {
    tabDepartments: "الأقسام والمواد",
    tabPlan: "الخطة الدراسية",
    /** The supervisor's notes, 12-12-2026. */
    tabTerm: "هذا الفصل",
    subject: "المادة",
    continuous: "مستمر",
    oneTerm: "فصل واحد",
    books: "الكتب",
  },
  tasks: {
    title: "مهامي الآن",
  },
  /**
   * The modules, opened in the bottom sheet. The ☰ menu holds four entries in the supervisor's
   * order (12-12-2026): the profile, attendance and exams, then sign-out in red. Announcements open
   * from the bell at the left of the header instead (12-12-2026). The Quran and Sunnah belong to the formative
   * stage, and tasks and the timetable to «مهامي الآن» and the stages, so they are not here.
   */
  modules: {
    profile: { title: "الملف الشخصي" },
    attendance: { title: "الحضور والغياب" },
    exams: { title: "الاختبارات" },
    announcements: { title: "الإعلانات والتنبيهات" },
  },
  menu: {
    /** Accessible name of the ☰ button; not written on screen. */
    open: "القائمة",
    signOut: "تسجيل الخروج",
    /** «طالب — المرحلة التكوينية» under the student's name. */
    student: "طالب",
    /** Accessible name of the bell button; not written on screen. */
    notifications: "الإعلانات والتنبيهات",
  },
  profile: {
    academic: "بيانات الحساب",
    /** Not in the design file: the field names of the session the profile shows. */
    name: "الاسم",
    interface: "الواجهة",
    roles: "أدوارك في المعهد",
  },
} as const;

export type ModuleKey = keyof typeof studentTexts.modules;
