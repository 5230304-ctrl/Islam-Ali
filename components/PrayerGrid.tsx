import React, { useState } from 'react';
import { DayRecord, PrayerStatus, FastingType, UserSettings, HistoryData, Gender } from '../types';
import { Check, Star, Moon, Sun, Crown, Frown, X, Settings, Calendar, ChevronLeft, ChevronRight, CalendarDays, BookOpen } from 'lucide-react';
import SettingsModal from './SettingsModal';
import MonthlyReport from './MonthlyReport';
import AchievementBoard from './AchievementBoard';

interface PrayerGridProps {
  days: DayRecord[];
  history: HistoryData;
  onToggle: (dayId: string, type: string, key?: string) => void;
  settings: UserSettings;
  onUpdateSettings: (s: UserSettings) => void;
  onWeekChange: (direction: 'next' | 'prev') => void;
  currentViewDate: Date;
}

const PrayerGrid: React.FC<PrayerGridProps> = ({ 
  days, 
  history, 
  onToggle, 
  settings, 
  onUpdateSettings, 
  onWeekChange,
  currentViewDate 
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const prayersInfo = [
    { key: 'fajr', label: 'الفجر', icon: <Sun className="w-4 h-4 text-orange-400" /> },
    { key: 'dhuhr', label: 'الظهر', icon: <Sun className="w-4 h-4 text-yellow-500" /> },
    { key: 'asr', label: 'العصر', icon: <Sun className="w-4 h-4 text-orange-500" /> },
    { key: 'maghrib', label: 'المغرب', icon: <Moon className="w-4 h-4 text-indigo-400" /> },
    { key: 'isha', label: 'العشاء', icon: <Moon className="w-4 h-4 text-indigo-600" /> },
  ].filter(p => settings.enabledPrayers[p.key as keyof typeof settings.enabledPrayers]);

  const getStatusConfig = (status: PrayerStatus) => {
    switch (status) {
      case PrayerStatus.MOSQUE:
        return { bg: 'bg-yellow-400', shadow: 'shadow-yellow-200', icon: <Crown className="w-5 h-5 text-white" strokeWidth={3} />, border: 'border-yellow-200' };
      case PrayerStatus.ON_TIME:
        return { bg: 'bg-green-500', shadow: 'shadow-green-200', icon: <Check className="w-5 h-5 text-white" strokeWidth={3} />, border: 'border-green-200' };
      case PrayerStatus.LATE:
        return { bg: 'bg-orange-400', shadow: 'shadow-orange-200', icon: <Frown className="w-5 h-5 text-white" strokeWidth={3} />, border: 'border-orange-200' };
      case PrayerStatus.MISSED:
        return { bg: 'bg-red-400', shadow: 'shadow-red-200', icon: <X className="w-5 h-5 text-white" strokeWidth={3} />, border: 'border-red-200' };
      default:
        return { bg: 'bg-white hover:bg-gray-50', shadow: 'shadow-sm', icon: null, border: 'border-gray-200 border-dashed' };
    }
  };

  const getFastingConfig = (type: FastingType) => {
    switch (type) {
        case FastingType.FULL:
             return { bg: 'bg-gradient-to-br from-purple-500 to-indigo-600', shadow: 'shadow-indigo-200', icon: <Star className="w-6 h-6 text-yellow-300 fill-current animate-pulse" />, border: 'border-indigo-200' };
        case FastingType.SPARROW:
             return { 
               bg: 'bg-sky-200', 
               shadow: 'shadow-sky-200', 
               icon: <span className="text-2xl filter drop-shadow-sm">🐦</span>, 
               border: 'border-sky-300' 
             };
        default:
             return { bg: 'bg-white hover:bg-gray-50', shadow: 'shadow-sm', icon: null, border: 'border-gray-200 border-dashed' };
    }
  };

  // Format header date range
  const weekStart = days[0].dateObj.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  const weekEnd = days[6].dateObj.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' });
  const currentMonthName = days[0].monthName;
  
  // Dynamic Title logic
  const title = settings.childName 
    ? `جدول ${settings.childName}` 
    : (settings.gender === Gender.FEMALE ? 'جدول البطلة' : 'جدول البطل');

  return (
    <>
      <div className="w-full max-w-5xl mx-auto p-4 animate-fade-in relative z-10">
        
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 px-2">
             <button 
                onClick={() => setShowSettings(true)}
                className="flex items-center gap-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-2xl shadow-sm border border-white text-gray-700 hover:bg-white transition-all transform hover:scale-105"
             >
                <Settings className="w-5 h-5" />
                <span className="text-sm font-bold">إعدادات</span>
             </button>

             {/* Week Navigation */}
             <div className="flex items-center gap-2 bg-white/50 backdrop-blur-md p-1 rounded-full shadow-sm border border-white/50">
                <button onClick={() => onWeekChange('prev')} className="p-2 hover:bg-white rounded-full transition-colors">
                    <ChevronRight className="w-5 h-5 text-gray-700" />
                </button>
                <div className="flex flex-col items-center px-4 min-w-[140px]">
                    <span className="text-xs font-bold text-gray-500 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" /> {currentMonthName}
                    </span>
                    <span className="text-sm font-black text-gray-800 dir-ltr">
                        {weekStart} - {weekEnd}
                    </span>
                </div>
                <button onClick={() => onWeekChange('next')} className="p-2 hover:bg-white rounded-full transition-colors">
                    <ChevronLeft className="w-5 h-5 text-gray-700" />
                </button>
             </div>
             
             <button 
                onClick={() => setShowReport(true)}
                className="flex items-center gap-2 bg-emerald-500 px-5 py-2.5 rounded-2xl shadow-lg shadow-emerald-200 text-white hover:bg-emerald-600 transition-all transform hover:scale-105 border-2 border-emerald-400"
             >
                <Calendar className="w-5 h-5" />
                <span className="text-sm font-bold">تقرير {currentMonthName}</span>
             </button>
        </div>

        <div className="bg-white/90 backdrop-blur-md rounded-[2.5rem] shadow-2xl overflow-hidden border-8 border-white ring-1 ring-black/5">
          <div className="bg-gradient-to-r from-primary to-secondary p-6 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-white/10 opacity-30 pattern-dots"></div>
            <h2 className="text-3xl font-black relative z-10 drop-shadow-sm">{title}</h2>
          </div>
          
          <div className="bg-gray-50 p-3 flex flex-wrap justify-center gap-4 text-[10px] sm:text-xs text-gray-500 font-bold border-b border-gray-100">
             <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-sm"><Crown className="w-3 h-3 text-yellow-500" /> +3</div>
             <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-sm"><Check className="w-3 h-3 text-green-500" /> +2</div>
             <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-sm"><BookOpen className="w-3 h-3 text-emerald-500" /> +5</div>
             {settings.showFasting && <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-sm">🐦 صوم عصفورة</div>}
          </div>

          <div className="overflow-x-auto p-2 sm:p-6">
            <table className="w-full min-w-[600px] border-separate border-spacing-y-3">
              <thead>
                <tr className="text-gray-500">
                  <th className="px-4 py-2 text-right text-sm">اليوم والتاريخ</th>
                  {prayersInfo.map((p) => (
                    <th key={p.key} className="px-2 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className="p-1.5 bg-gray-100 rounded-lg">{p.icon}</div>
                        <span className="text-xs font-bold">{p.label}</span>
                      </div>
                    </th>
                  ))}
                  <th className="px-2 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className="p-1.5 bg-emerald-100 rounded-lg"><BookOpen className="w-4 h-4 text-emerald-600" /></div>
                        <span className="text-xs font-bold text-emerald-600">القرآن</span>
                      </div>
                  </th>
                  {settings.showFasting && (
                    <th className="px-2 text-center">
                        <div className="flex flex-col items-center gap-1">
                        <div className="p-1.5 bg-indigo-100 rounded-lg"><Star className="w-4 h-4 text-indigo-500" /></div>
                        <span className="text-xs font-bold text-indigo-500">الصوم</span>
                        </div>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr key={day.id} className="group">
                    <td className="px-4 py-2">
                        <div className="flex items-center gap-3">
                            <div className="flex flex-col items-center justify-center w-12 h-12 bg-indigo-50 rounded-xl border border-indigo-100 text-indigo-700">
                                <span className="text-xl font-black leading-none">{day.dayNumber}</span>
                                <span className="text-[9px] font-bold">{day.dateObj.getMonth() + 1}</span>
                            </div>
                            <div>
                                <div className="font-black text-gray-700 text-lg leading-none">{day.nameAr}</div>
                                <div className="text-[10px] text-gray-400 font-bold tracking-wider mt-1">{day.nameEn.toUpperCase()}</div>
                            </div>
                        </div>
                    </td>
                    
                    {/* Prayers */}
                    {prayersInfo.map((prayer) => {
                      const status = day.prayers[prayer.key as keyof typeof day.prayers];
                      const config = getStatusConfig(status);
                      
                      return (
                          <td key={prayer.key} className="px-1 text-center">
                          <button
                              onClick={() => onToggle(day.id, 'prayer', prayer.key)}
                              className={`
                              w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-110 border-b-4 active:border-b-0 active:translate-y-1 mx-auto
                              ${config.bg} ${config.shadow} ${config.border}
                              `}
                          >
                              {config.icon}
                          </button>
                          </td>
                      );
                    })}

                    {/* Quran Reading */}
                    <td className="px-1 text-center">
                        <button
                            onClick={() => onToggle(day.id, 'quran')}
                            className={`
                            w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-110 border-b-4 active:border-b-0 active:translate-y-1 mx-auto
                            ${day.quranRead 
                                ? 'bg-emerald-500 shadow-emerald-200 border-emerald-200' 
                                : 'bg-white hover:bg-gray-50 shadow-sm border-gray-200 border-dashed'}
                            `}
                        >
                            {day.quranRead && <BookOpen className="w-6 h-6 text-white" strokeWidth={3} />}
                        </button>
                    </td>

                    {/* Fasting - STRICTLY VISIBLE ONLY IF showFasting (controlled by Ramadan logic) is true */}
                    {settings.showFasting && (
                        <td className="px-1 text-center border-l-2 border-dashed border-gray-100 pl-4">
                        <button
                            onClick={() => onToggle(day.id, 'fasting')}
                            className={`
                            w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-110 border-b-4 active:border-b-0 active:translate-y-1 mx-auto
                            ${getFastingConfig(day.fasting).bg} ${getFastingConfig(day.fasting).shadow} ${getFastingConfig(day.fasting).border}
                            `}
                        >
                            {getFastingConfig(day.fasting).icon}
                        </button>
                        </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Achievement Board Component */}
        <AchievementBoard history={history} showFasting={settings.showFasting} currentMonth={days[0].dateObj.getMonth()} />

      </div>

      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        settings={settings} 
        onSave={onUpdateSettings} 
      />
      
      <MonthlyReport 
        isOpen={showReport} 
        onClose={() => setShowReport(false)} 
        history={history}
        currentMonth={days[0].dateObj.getMonth()}
        childName={settings.childName}
      />
    </>
  );
};

export default PrayerGrid;