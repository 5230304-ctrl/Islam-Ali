import React from 'react';
import { HistoryData, PrayerStatus, FastingType } from '../types';
import { Trophy, Star, Crown, Flame, Moon, Medal, Award, Zap, Lock, BookOpen } from 'lucide-react';

interface AchievementBoardProps {
  history: HistoryData;
  showFasting: boolean;
  currentMonth: number;
}

const AchievementBoard: React.FC<AchievementBoardProps> = ({ history, showFasting, currentMonth }) => {
  
  // --- Calculation Logic ---

  // 1. Calculate Total Points & Best Month
  let totalPoints = 0;
  const monthlyPoints: Record<string, number> = {};
  let totalMosquePrayers = 0;
  let totalFullFasting = 0;
  let totalQuranRead = 0;

  const getDayPoints = (day: any) => {
    let pts = 0;
    Object.values(day.prayers).forEach((s: any) => {
      if (s === PrayerStatus.MOSQUE) pts += 3;
      if (s === PrayerStatus.ON_TIME) pts += 2;
      if (s === PrayerStatus.LATE) pts += 1;
    });
    if (day.fasting === FastingType.FULL) pts += 10;
    if (day.fasting === FastingType.SPARROW) pts += 5;
    if (day.quranRead) pts += 5; // 5 points for Quran reading
    return pts;
  };

  Object.entries(history).forEach(([dateStr, data]) => {
    // Points
    const pts = getDayPoints(data);
    totalPoints += pts;
    
    // Monthly aggregation
    const date = new Date(dateStr);
    const monthKey = `${date.getFullYear()}-${date.getMonth()}`; 
    monthlyPoints[monthKey] = (monthlyPoints[monthKey] || 0) + pts;

    // Specific counters
    totalMosquePrayers += Object.values(data.prayers).filter(p => p === PrayerStatus.MOSQUE).length;
    if (data.fasting === FastingType.FULL) totalFullFasting++;
    if (data.quranRead) totalQuranRead++;
  });

  // Find Best Month
  let bestMonthName = "لم يبدأ بعد";
  let bestMonthScore = 0;

  Object.entries(monthlyPoints).forEach(([key, score]) => {
    if (score > bestMonthScore) {
        bestMonthScore = score;
        const [year, month] = key.split('-');
        const date = new Date(parseInt(year), parseInt(month), 1);
        bestMonthName = date.toLocaleDateString('ar-EG', { month: 'long' });
    }
  });

  // 2. Level System
  const levelBase = 100;
  const currentLevel = Math.floor(totalPoints / levelBase) + 1;
  const nextLevelScore = currentLevel * levelBase;
  const currentLevelProgress = totalPoints % levelBase;
  const progressPercent = (currentLevelProgress / levelBase) * 100;

  // 3. Badges System
  const badges = [
    {
        id: 'starter',
        title: 'بداية بطل',
        desc: 'جمع أول 50 نقطة',
        icon: <Star className="w-6 h-6" />,
        unlocked: totalPoints >= 50,
        color: 'from-yellow-400 to-orange-500'
    },
    {
        id: 'mosque_lover',
        title: 'حمامة المسجد',
        desc: '10 صلوات في المسجد',
        icon: <Moon className="w-6 h-6" />,
        unlocked: totalMosquePrayers >= 10,
        color: 'from-indigo-400 to-purple-500'
    },
    {
        id: 'quran_friend',
        title: 'صديق القرآن',
        desc: 'قرأ القرآن 7 مرات',
        icon: <BookOpen className="w-6 h-6" />,
        unlocked: totalQuranRead >= 7,
        color: 'from-emerald-400 to-teal-500'
    },
    {
        id: 'fasting_champ',
        title: 'الصائم الصغير',
        desc: 'صام يوماً كاملاً',
        icon: <Flame className="w-6 h-6" />,
        unlocked: totalFullFasting >= 1,
        color: 'from-red-400 to-rose-500'
    },
    {
        id: 'master',
        title: 'أسطورة النقاط',
        desc: 'وصل إلى 500 نقطة',
        icon: <Trophy className="w-6 h-6" />,
        unlocked: totalPoints >= 500,
        color: 'from-pink-500 to-purple-600'
    }
  ];

  return (
    <div className="mt-10 space-y-8 animate-fade-in pb-10">
        
        {/* Header */}
        <div className="flex items-center justify-center gap-3">
            <Medal className="w-8 h-8 text-yellow-500 drop-shadow-sm" />
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">إنجازاتي (My Achievements)</h2>
            <Medal className="w-8 h-8 text-yellow-500 drop-shadow-sm" />
        </div>

        {/* Level Card */}
        <div className="bg-white rounded-[2rem] p-6 shadow-xl border-4 border-blue-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-right">
                    <h3 className="text-gray-500 font-bold mb-1">المستوى الحالي</h3>
                    <div className="text-5xl font-black text-blue-600 flex items-center justify-center md:justify-start gap-2">
                        <span>Level {currentLevel}</span>
                        <Zap className="w-8 h-8 text-yellow-400 fill-current animate-pulse" />
                    </div>
                    <p className="text-sm text-gray-400 font-bold mt-2">مجموع النقاط: {totalPoints}</p>
                </div>

                <div className="w-full md:w-1/2">
                     <div className="flex justify-between text-xs font-bold text-gray-500 mb-2">
                        <span>التقدم للمستوى {currentLevel + 1}</span>
                        <span>{nextLevelScore - totalPoints} نقطة متبقية</span>
                     </div>
                     <div className="h-6 bg-gray-100 rounded-full overflow-hidden shadow-inner border border-gray-200">
                        <div 
                            className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-1000 ease-out relative"
                            style={{ width: `${progressPercent}%` }}
                        >
                            <div className="absolute top-0 left-0 w-full h-full bg-white/20 animate-shimmer"></div>
                        </div>
                     </div>
                </div>
            </div>
        </div>

        {/* Best Month & Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Best Month */}
            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-[2rem] p-1 shadow-lg text-white transform transition-transform hover:scale-[1.01]">
                <div className="bg-white/10 backdrop-blur-sm rounded-[1.8rem] p-6 h-full flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Crown className="w-6 h-6 text-yellow-200" />
                                <span className="font-bold opacity-90">أفضل شهر</span>
                            </div>
                            <h3 className="text-3xl font-black">{bestMonthScore > 0 ? bestMonthName : '...'}</h3>
                        </div>
                        <div className="text-4xl font-black opacity-20">#1</div>
                    </div>
                    <div className="mt-4">
                         <span className="text-5xl font-black tracking-tighter">{bestMonthScore}</span>
                         <span className="text-sm font-bold opacity-80 mr-2">نقطة</span>
                    </div>
                </div>
            </div>

            {/* Current Month Quick Stat */}
            <div className="bg-white rounded-[2rem] p-6 shadow-lg border-2 border-gray-100 flex flex-col justify-center">
                 <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-green-100 text-green-600 rounded-2xl">
                        <Award className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-700">مجموع الصلوات في المسجد</h3>
                        <p className="text-xs text-gray-400">طوال فترة استخدام التطبيق</p>
                    </div>
                 </div>
                 <div className="text-4xl font-black text-gray-800">{totalMosquePrayers} <span className="text-lg text-gray-400 font-bold">صلاة</span></div>
            </div>
        </div>

        {/* Badges Collection */}
        <div>
            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-purple-500" />
                <span>مجموعة الأوسمة (Badges)</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {badges.map((badge) => (
                    <div 
                        key={badge.id}
                        className={`relative rounded-2xl p-4 flex flex-col items-center text-center transition-all duration-300 ${badge.unlocked ? 'bg-white shadow-md border-2 border-transparent scale-100' : 'bg-gray-50 border-2 border-dashed border-gray-200 opacity-60 grayscale'}`}
                    >
                        {/* Glow effect for unlocked */}
                        {badge.unlocked && (
                            <div className={`absolute inset-0 bg-gradient-to-br ${badge.color} opacity-5 rounded-2xl`}></div>
                        )}
                        
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 shadow-sm text-white bg-gradient-to-br ${badge.unlocked ? badge.color : 'from-gray-300 to-gray-400'}`}>
                            {badge.unlocked ? badge.icon : <Lock className="w-6 h-6" />}
                        </div>
                        
                        <h4 className={`font-black text-sm mb-1 ${badge.unlocked ? 'text-gray-800' : 'text-gray-400'}`}>{badge.title}</h4>
                        <p className="text-[10px] font-bold text-gray-400 leading-tight">{badge.desc}</p>
                        
                        {badge.unlocked && (
                            <div className="absolute top-2 left-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
};

export default AchievementBoard;