// **תפקיד הקובץ:** הגדרת קבועים למערכת במקום אינומים
// זהו הקובץ שמכיל את כל הערכים הקבועים שהמערכת משתמשת בהם

// תפקידי משתמשים במערכת
export const USER_ROLES = {
  ADMIN: "ADMIN", // מנהל מערכת - הרשאות מלאות לכל המערכת
  MANAGER: "MANAGER", // מנהל אירועים - יכול לנהל אירועים שלו
  USER: "USER", // משתמש רגיל - יכול להירשם לאירועים ולצפות בהם
} as const;

// סטטוסי משתמש במערכת
export const USER_STATUS = {
  ACTIVE: "ACTIVE", // משתמש פעיל - יכול להתחבר ולהשתמש במערכת
  BLOCKED: "BLOCKED", // משתמש חסום - לא יכול להתחבר למערכת
} as const;

// רמות נראות של אירועים
export const EVENT_VISIBILITY = {
  PUBLIC: "PUBLIC", // אירוע ציבורי - כולם יכולים לראות ולהירשם
  PRIVATE: "PRIVATE", // אירוע פרטי - רק מוזמנים יכולים לראות ולהירשם
} as const;

// טיפוסי טייפסקריפט לשימוש בקוד (אוטו-השלמה ובדיקת טיפוסים)
export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];
export type EventVisibility =
  (typeof EVENT_VISIBILITY)[keyof typeof EVENT_VISIBILITY];

// פונקציות עזר לבדיקת תקינות הערכים
export const isValidUserRole = (role: string): role is UserRole => {
  return Object.values(USER_ROLES).includes(role as UserRole);
};

export const isValidUserStatus = (status: string): status is UserStatus => {
  return Object.values(USER_STATUS).includes(status as UserStatus);
};

export const isValidEventVisibility = (
  visibility: string
): visibility is EventVisibility => {
  return Object.values(EVENT_VISIBILITY).includes(
    visibility as EventVisibility
  );
};

// רשימות לשימוש ברכיבי יוּאיי (לטפסים וסלקטים)
export const USER_ROLES_LIST = Object.values(USER_ROLES);
export const USER_STATUS_LIST = Object.values(USER_STATUS);
export const EVENT_VISIBILITY_LIST = Object.values(EVENT_VISIBILITY);
