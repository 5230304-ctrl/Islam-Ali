import React from 'react';
import { HistoryData, PrayerStatus, FastingType } from '../types';
import { Calendar, Share2, Award } from 'lucide-react';

interface MonthlyReportProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryData;
  currentMonth: number; // 0-11
  childName: string;
}

const MonthlyReport: React.FC<MonthlyReportProps> = ({ isOpen, onClose, history, currentMonth, childName }) => {
  if (!isOpen) return null;

  // Filter history for selected month
  const monthData = Object.keys(history)
    .filter(dateStr => {
        const date = new Date(dateStr);
        return date.getMonth() === currentMonth;
    })
    .map(key => history[key]);

  // Check if any fasting data exists for this month to determine if we show the stats
  const hasFastingData = monthData.some(d => d.fasting !== FastingType.NONE);

  // Calculate Stats
  const totalPrayers = monthData.reduce((acc, day) => {
    return acc + Object.values(day.prayers).filter(s => s === PrayerStatus.MOSQUE || s === PrayerStatus.ON_TIME).length;
  }, 0);
  
  const totalFastingFull = monthData.filter(d => d.fasting === FastingType.FULL).length;
  const totalFastingSparrow = monthData.filter(d => d.fasting === FastingType.SPARROW).length;
  const totalQuran = monthData.filter(d => d.quranRead).length;
  
  const totalPoints = monthData.reduce((acc, day) => {
     let dayPoints = 0;
     // Prayers
     Object.values(day.prayers).forEach(s => {
       if (s === PrayerStatus.MOSQUE) dayPoints += 3;
       if (s === PrayerStatus.ON_TIME) dayPoints += 2;
       if (s === PrayerStatus.LATE) dayPoints += 1;
     });
     // Fasting
     if (day.fasting === FastingType.FULL) dayPoints += 2;
     if (day.fasting === FastingType.SPARROW) dayPoints += 1;
     // Quran
     if (day.quranRead) dayPoints += 5;

     return acc + dayPoints;
  }, 0);

  const monthNames = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  const handleShare = () => {
    let text = `
🌟 تقرير البطل: ${childName} 🌟
📅 شهر: ${monthNames[currentMonth]}
📊 ملخص الأداء:

🕌 الصلوات الممتازة: ${totalPrayers}
📖 أيام قراءة القرآن: ${totalQuran}`;

    if (hasFastingData) {
        text += `
🦅 صوم العصفورة: ${totalFastingSparrow} أيام
⭐ صوم كامل: ${totalFastingFull} أيام`;
    }

    text += `
🏆 مجموع النقاط: ${totalPoints}

تطبيق Noor Kids - لمتابعة الصلوات
    `.trim();

    navigator.clipboard.writeText(text);
    alert('تم نسخ التقرير! يمكنك مشاركته الآن.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border-4 border-green-500">
        
        <div className="bg-green-500 p-4 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
                <Calendar className="w-6 h-6" />
                <h2 className="text-xl font-bold">تقرير شهر {monthNames[currentMonth]}</h2>
            </div>
            <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full">✕</button>
        </div>

        <div className="p-6">
            <div className="text-center mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2 border-4 border-green-200">
                    <Award className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-black text-gray-800">{childName || 'البطل'}</h3>
                <p className="text-gray-500 text-sm">نتائج شهر {monthNames[currentMonth]}</p>
            </div>

            <div className={`grid ${hasFastingData ? 'grid-cols-2' : 'grid-cols-1'} gap-4 mb-6`}>
                <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-center">
                    <div className="text-2xl font-bold text-blue-600">{totalPrayers}</div>
                    <div className="text-xs text-gray-500">صلوات في الوقت</div>
                </div>
                
                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-center">
                    <div className="text-2xl font-bold text-emerald-600">{totalQuran}</div>
                    <div className="text-xs text-gray-500">قراءة القرآن</div>
                </div>

                {hasFastingData && (
                    <div className="bg-yellow-50 p-3 rounded-xl border border-yellow-100 text-center col-span-2">
                        <div className="text-2xl font-bold text-yellow-600">{totalFastingSparrow + totalFastingFull}</div>
                        <div className="text-xs text-gray-500">أيام صيام</div>
                    </div>
                )}
                
                <div className={`bg-purple-50 p-3 rounded-xl border border-purple-100 text-center ${hasFastingData ? 'col-span-2' : 'col-span-1'}`}>
                    <div className="text-4xl font-black text-purple-600">{totalPoints}</div>
                    <div className="text-sm text-gray-500">مجموع النقاط الكلي</div>
                </div>
            </div>

            <button 
                onClick={handleShare}
                className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-lg"
            >
                <Share2 className="w-5 h-5" />
                <span>نسخ التقرير (Share)</span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default MonthlyReport;