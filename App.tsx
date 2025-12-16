import React, { useState, useMemo } from 'react';
import { DayRecord, AppTab, PrayerStatus, FastingType, UserSettings, AppTheme, HistoryData, DayData, Gender } from './types';
import PrayerGrid from './components/PrayerGrid';
import MagicAvatar from './components/MagicAvatar';
import { LayoutGrid, Sparkles, Heart, Rocket, Trees, Fish, Star, Moon, Lamp, Cloud, Sun, Bird } from 'lucide-react';

const defaultDayData: DayData = {
  prayers: { 
    fajr: PrayerStatus.PENDING, 
    dhuhr: PrayerStatus.PENDING, 
    asr: PrayerStatus.PENDING, 
    maghrib: PrayerStatus.PENDING, 
    isha: PrayerStatus.PENDING 
  }, 
  fasting: FastingType.NONE,
  quranRead: false
};

const initialSettings: UserSettings = {
  childName: '',
  gender: Gender.MALE,
  age: 7,
  startDate: new Date().toISOString().split('T')[0],
  theme: AppTheme.SPACE,
  showFasting: false,
  enabledPrayers: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true
  }
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.TRACKER);
  const [settings, setSettings] = useState<UserSettings>(initialSettings);
  const [history, setHistory] = useState<HistoryData>({});
  const [currentViewDate, setCurrentViewDate] = useState<Date>(new Date());

  // --- Ramadan Helper Logic ---
  const checkIsRamadan = (date: Date): boolean => {
    try {
      // Use Intl to get the Islamic Month
      // '9' represents Ramadan
      const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric' }).formatToParts(date);
      const monthPart = parts.find(p => p.type === 'month');
      return monthPart?.value === '9';
    } catch (e) {
      return false;
    }
  };

  // Check if the current view week contains Ramadan days
  const isRamadanMode = useMemo(() => {
    const midWeek = new Date(currentViewDate);
    midWeek.setDate(midWeek.getDate() + 3); 
    return checkIsRamadan(midWeek);
  }, [currentViewDate]);

  // Determine effective theme
  const currentTheme = isRamadanMode ? AppTheme.RAMADAN : settings.theme;
  
  // Fasting is strictly visible ONLY in Ramadan
  const isFastingVisible = isRamadanMode;

  const formatDateKey = (date: Date): string => {
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };

  const arabicDays = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const englishDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const generateCurrentWeek = (): DayRecord[] => {
    const days: DayRecord[] = [];
    const startOfWeek = new Date(currentViewDate);
    const dayOfWeek = startOfWeek.getDay(); 
    const diff = dayOfWeek === 6 ? 0 : -(dayOfWeek + 1); 
    startOfWeek.setDate(startOfWeek.getDate() + diff);

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);
      const dateKey = formatDateKey(d);
      
      const savedData = history[dateKey];
      // Merge with default to ensure new fields (like quranRead) exist for old records
      const effectiveData = { ...defaultDayData, ...savedData };

      days.push({
        id: dateKey, 
        dateObj: d,
        nameAr: arabicDays[d.getDay()],
        nameEn: englishDays[d.getDay()],
        dayNumber: d.getDate(),
        monthName: d.toLocaleDateString('ar-EG', { month: 'long' }),
        ...effectiveData
      });
    }
    return days;
  };

  const currentDays = generateCurrentWeek();

  const getNextStatus = (current: PrayerStatus): PrayerStatus => {
    switch (current) {
      case PrayerStatus.PENDING: return PrayerStatus.MOSQUE;
      case PrayerStatus.MOSQUE: return PrayerStatus.ON_TIME;
      case PrayerStatus.ON_TIME: return PrayerStatus.LATE;
      case PrayerStatus.LATE: return PrayerStatus.MISSED;
      case PrayerStatus.MISSED: return PrayerStatus.PENDING;
      default: return PrayerStatus.PENDING;
    }
  };

  const getNextFasting = (current: FastingType): FastingType => {
    switch (current) {
      case FastingType.NONE: return FastingType.SPARROW;
      case FastingType.SPARROW: return FastingType.FULL;
      case FastingType.FULL: return FastingType.NONE;
      default: return FastingType.NONE;
    }
  };

  const handleToggle = (dateKey: string, type: string, key?: string) => {
    setHistory(prevHistory => {
      const currentDayData = { ...defaultDayData, ...prevHistory[dateKey] };
      
      let newDayData = { ...currentDayData };

      if (type === 'fasting') {
        newDayData.fasting = getNextFasting(currentDayData.fasting);
      } else if (type === 'quran') {
        newDayData.quranRead = !currentDayData.quranRead;
      } else if (type === 'prayer' && key) {
        const pKey = key as keyof typeof currentDayData.prayers;
        newDayData.prayers = {
            ...currentDayData.prayers,
            [pKey]: getNextStatus(currentDayData.prayers[pKey])
        };
      }

      return {
        ...prevHistory,
        [dateKey]: newDayData
      };
    });
  };

  const handleWeekChange = (direction: 'next' | 'prev') => {
    const newDate = new Date(currentViewDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentViewDate(newDate);
  };

  // Theme Styles
  const getThemeStyles = () => {
    switch (currentTheme) {
      case AppTheme.RAMADAN: return 'bg-gradient-to-b from-indigo-950 via-purple-900 to-indigo-900 text-white/90';
      case AppTheme.JUNGLE: return 'bg-gradient-to-br from-green-100 to-emerald-200';
      case AppTheme.OCEAN: return 'bg-gradient-to-br from-sky-100 to-blue-200';
      case AppTheme.UNICORN: return 'bg-gradient-to-br from-pink-100 to-purple-200';
      case AppTheme.SPACE: default: return 'bg-gradient-to-br from-indigo-100 to-slate-200';
    }
  };

  // Cute Graphics Rendering
  const renderCuteGraphics = () => {
    if (currentTheme === AppTheme.RAMADAN) {
       return (
          <>
             <Moon className="absolute top-10 right-10 w-24 h-24 text-yellow-200 opacity-80 animate-pulse" fill="currentColor" />
             <Star className="absolute top-20 left-20 w-8 h-8 text-white opacity-60 animate-bounce" fill="currentColor" />
             <Star className="absolute bottom-40 right-10 w-6 h-6 text-white opacity-40 animate-pulse" />
             <Lamp className="absolute -top-4 left-10 w-32 h-32 text-orange-300 opacity-90 drop-shadow-lg animate-swing" />
          </>
       );
    }

    return (
        <>
            <Sun className="absolute top-8 right-8 w-24 h-24 text-yellow-400 opacity-60 animate-spin-slow" />
            <Cloud className="absolute top-20 left-10 w-32 h-32 text-white opacity-60 animate-float-slow" fill="white" />
            <Cloud className="absolute top-40 right-10 w-24 h-24 text-white opacity-40 animate-float-medium" fill="white" />
            <Bird className="absolute top-32 left-1/3 w-8 h-8 text-slate-500 opacity-30 animate-fly" />
            {currentTheme === AppTheme.JUNGLE && <Trees className="absolute bottom-0 left-0 w-64 h-64 text-green-600 opacity-10" />}
            {currentTheme === AppTheme.OCEAN && <Fish className="absolute bottom-20 right-20 w-16 h-16 text-blue-500 opacity-20 animate-bounce" />}
            {currentTheme === AppTheme.SPACE && <Rocket className="absolute bottom-20 left-20 w-20 h-20 text-indigo-500 opacity-20 animate-pulse" />}
            {currentTheme === AppTheme.UNICORN && <Star className="absolute top-1/2 right-1/4 w-12 h-12 text-pink-400 opacity-30 animate-spin" />}
        </>
    );
  };

  // Greeting Logic
  const getGreeting = () => {
    if (isRamadanMode) return `رمضان كريم يا ${settings.childName || (settings.gender === Gender.FEMALE ? 'بطلة' : 'بطل')}! 🌙`;
    const title = settings.gender === Gender.FEMALE ? 'بطلة' : 'بطل';
    const name = settings.childName ? settings.childName : title;
    return `أهلاً بك يا ${name}! 👋`;
  };

  return (
    <div className={`min-h-screen font-sans pb-20 transition-all duration-700 overflow-x-hidden ${getThemeStyles()}`}>
      
      {/* Decorative Background */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        {renderCuteGraphics()}
      </div>

      {/* Header */}
      <header className={`sticky top-0 z-50 border-b shadow-sm transition-colors duration-500 ${isRamadanMode ? 'bg-indigo-950/80 border-white/10 text-white' : 'bg-white/60 border-white/50 text-gray-800'} backdrop-blur-md`}>
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md transform hover:rotate-12 transition-transform ${isRamadanMode ? 'bg-gradient-to-br from-orange-400 to-yellow-600' : 'bg-gradient-to-br from-primary to-secondary'}`}>
                   {isRamadanMode ? <Moon className="w-6 h-6 fill-current" /> : <Heart className="w-6 h-6 fill-current" />}
                </div>
                <div>
                    <h1 className={`text-xl font-black tracking-tight ${isRamadanMode ? 'text-white' : 'text-gray-800'}`}>Noor Kids</h1>
                </div>
            </div>
            
            <nav className={`flex p-1 rounded-2xl backdrop-blur-md shadow-inner ${isRamadanMode ? 'bg-white/10' : 'bg-white/50'}`}>
                <button 
                    onClick={() => setActiveTab(AppTab.TRACKER)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === AppTab.TRACKER ? (isRamadanMode ? 'bg-white/20 text-white shadow-sm' : 'bg-white text-primary shadow-sm') : (isRamadanMode ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-gray-700')}`}
                >
                    <LayoutGrid className="w-4 h-4" />
                    <span className="hidden sm:inline">جدولي</span>
                </button>
                <button 
                    onClick={() => setActiveTab(AppTab.AVATAR)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === AppTab.AVATAR ? (isRamadanMode ? 'bg-white/20 text-yellow-300 shadow-sm' : 'bg-white text-purple-600 shadow-sm') : (isRamadanMode ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-gray-700')}`}
                >
                    <Sparkles className="w-4 h-4" />
                    <span className="hidden sm:inline">صورتي</span>
                </button>
            </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-6 px-4">
        {activeTab === AppTab.TRACKER && (
            <div className="flex flex-col items-center">
                <div className="mb-6 text-center relative z-10">
                    <h2 className={`text-4xl font-black mb-2 tracking-tight ${isRamadanMode ? 'text-white drop-shadow-md' : 'text-gray-800'}`}>
                        {getGreeting()}
                    </h2>
                    <p className={`font-bold text-lg ${isRamadanMode ? 'text-blue-100' : 'text-gray-600 opacity-80'}`}>
                         {isRamadanMode ? 'تقبل الله منا ومنكم الصيام والقيام ✨' : 
                          currentTheme === AppTheme.SPACE ? 'جاهز للانطلاق في رحلة الإيمان؟ 🚀' : 
                          currentTheme === AppTheme.JUNGLE ? 'يا ملك الغابة، حان وقت الصلاة! 🦁' :
                          currentTheme === AppTheme.OCEAN ? 'لنغوص في بحر الحسنات! 🐬' : 
                          'يوم مليء بالإبداع والبركة! ✨'}
                    </p>
                </div>
                <PrayerGrid 
                    days={currentDays} 
                    history={history}
                    onToggle={handleToggle} 
                    // Fasting visibility is controlled strictly by time (isRamadanMode)
                    settings={{...settings, theme: currentTheme, showFasting: isFastingVisible}}
                    onUpdateSettings={setSettings}
                    onWeekChange={handleWeekChange}
                    currentViewDate={currentViewDate}
                />
            </div>
        )}

        {activeTab === AppTab.AVATAR && (
            <div className="flex flex-col items-center">
                 <div className="mb-6 text-center relative z-10">
                    <h2 className={`text-3xl font-black mb-2 ${isRamadanMode ? 'text-white' : 'text-gray-800'}`}>استوديو الإبداع 🎨</h2>
                    <p className={isRamadanMode ? 'text-blue-100' : 'text-gray-600'}>حوّل صورتك إلى شيء رائع باستخدام الذكاء الاصطناعي</p>
                </div>
                <MagicAvatar />
            </div>
        )}
      </main>

    </div>
  );
};

export default App;