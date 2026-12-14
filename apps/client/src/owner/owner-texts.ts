/**
 * The owner's single panel (14-12-2026): five sections, each opening the bottom sheet with its
 * tabs. Titles and tabs are the supervisor's words; the descriptions sum up what they said each
 * section holds.
 */
export const ownerTexts = {
  sections: {
    users: {
      title: "إدارة المستخدمين",
      description: "الطلاب والمدرسون والمشرفون وطلبات التسجيل",
    },
    education: {
      title: "الإدارة التعليمية",
      description: "الإدارة الزمنية للمراحل والسنوات والفصول، والإدارة العلمية للمقررات",
    },
    finance: {
      title: "الإدارة المالية",
      description: "إيرادات المعهد ومصروفاته",
    },
    messages: {
      title: "الإشعارات والرسائل والإعلانات",
      description: "رسائل جماعية، ومراسلات خاصة مع الإدارة، وإعلانات المعهد",
    },
    security: {
      title: "الحساب والأمان",
      description: "بيانات الحساب وإعدادات الأمان",
    },
  },
  tabs: {
    students: "الطلاب",
    teachers: "المدرسون",
    supervisors: "المشرفون",
    registrations: "طلبات التسجيل",
    time: "الإدارة الزمنية",
    science: "الإدارة العلمية",
    income: "الإيرادات",
    expenses: "المصروفات",
    notifications: "الإشعارات",
    messages: "الرسائل",
    announcements: "الإعلانات",
    account: "الحساب",
    safety: "الأمان",
  },
  details: "عرض التفاصيل",
} as const;

export type OwnerSectionKey = keyof typeof ownerTexts.sections;
