export enum PrayerStatus {
  PENDING = 'PENDING',
  MOSQUE = 'MOSQUE',
  ON_TIME = 'ON_TIME',
  LATE = 'LATE',
  MISSED = 'MISSED',
}

export enum FastingType {
  NONE = 'NONE',
  SPARROW = 'SPARROW', // صوم العصفورة
  FULL = 'FULL',       // صوم كامل
}

export enum AppTheme {
  SPACE = 'SPACE',      // الفضاء (أزرق/بنفسجي)
  JUNGLE = 'JUNGLE',    // الغابة (أخضر/أصفر)
  OCEAN = 'OCEAN',      // المحيط (أزرق سماوي)
  UNICORN = 'UNICORN',  // وحيد القرن (وردي/بمبي)
  RAMADAN = 'RAMADAN',  // رمضان (ليلي/فوانيس)
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export interface DayData {
  prayers: {
    fajr: PrayerStatus;
    dhuhr: PrayerStatus;
    asr: PrayerStatus;
    maghrib: PrayerStatus;
    isha: PrayerStatus;
  };
  fasting: FastingType;
  quranRead: boolean; // قراءة القرآن
}

// Map date string (YYYY-MM-DD) to data
export type HistoryData = Record<string, DayData>;

export interface DayRecord extends DayData {
  id: string;      // This will now be the date string YYYY-MM-DD
  dateObj: Date;
  nameEn: string;
  nameAr: string;
  dayNumber: number; // Day of month
  monthName: string;
}

export interface UserSettings {
  childName: string;
  gender: Gender;       // نوع الطفل
  age: number;
  startDate: string;    // YYYY-MM-DD
  theme: AppTheme;      // خلفية التطبيق
  showFasting: boolean;
  enabledPrayers: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
}

export interface Achievement {
  id: string;
  title: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

export enum AppTab {
  TRACKER = 'TRACKER',
  AVATAR = 'AVATAR',
}