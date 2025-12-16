import React, { useState } from 'react';
import { UserSettings, AppTheme, Gender } from '../types';
import { Settings, Save, X, Moon, Palette, Rocket, Trees, Fish, Star, CalendarDays, Lamp, User } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSave: (newSettings: UserSettings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSave }) => {
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);

  if (!isOpen) return null;

  const handleTogglePrayer = (key: keyof typeof settings.enabledPrayers) => {
    setLocalSettings(prev => ({
      ...prev,
      enabledPrayers: {
        ...prev.enabledPrayers,
        [key]: !prev.enabledPrayers[key]
      }
    }));
  };

  const prayersLabels: Record<string, string> = {
    fajr: 'الفجر',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء'
  };

  const themes = [
    { id: AppTheme.SPACE, label: 'فضاء', icon: <Rocket className="w-5 h-5" />, color: 'bg-indigo-500' },
    { id: AppTheme.JUNGLE, label: 'غابة', icon: <Trees className="w-5 h-5" />, color: 'bg-green-500' },
    { id: AppTheme.OCEAN, label: 'محيط', icon: <Fish className="w-5 h-5" />, color: 'bg-sky-500' },
    { id: AppTheme.UNICORN, label: 'ألوان', icon: <Star className="w-5 h-5" />, color: 'bg-pink-500' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in text-gray-800">
      <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden border-4 border-primary max-h-[90vh] overflow-y-auto">
        <div className="bg-primary p-5 flex justify-between items-center text-white sticky top-0 z-10 shadow-md">
          <div className="flex items-center gap-2">
            <Settings className="w-7 h-7" />
            <h2 className="text-xl font-black">إعدادات البطل</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          
          {/* Child Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-gray-700 font-bold border-b border-gray-100 pb-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-500">
                    <User className="w-5 h-5" />
                </div>
                <h3>بياناتي</h3>
             </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-500 mb-2">اسم البطل / البطلة</label>
                    <input 
                        type="text" 
                        value={localSettings.childName}
                        onChange={(e) => setLocalSettings({...localSettings, childName: e.target.value})}
                        placeholder="اكتب اسمك هنا..."
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/20 focus:outline-none transition-all text-lg font-bold"
                    />
                </div>
                
                {/* Gender Selector */}
                <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-500 mb-2">أنا...</label>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => setLocalSettings({...localSettings, gender: Gender.MALE})}
                            className={`p-3 rounded-xl border-2 font-bold flex items-center justify-center gap-2 transition-all ${localSettings.gender === Gender.MALE ? 'border-blue-500 bg-blue-50 text-blue-600 scale-[1.02]' : 'border-gray-100 text-gray-400 hover:bg-gray-50'}`}
                        >
                            <span className="text-2xl">👦</span>
                            <span>ولد (بطل)</span>
                        </button>
                        <button
                            onClick={() => setLocalSettings({...localSettings, gender: Gender.FEMALE})}
                            className={`p-3 rounded-xl border-2 font-bold flex items-center justify-center gap-2 transition-all ${localSettings.gender === Gender.FEMALE ? 'border-pink-500 bg-pink-50 text-pink-600 scale-[1.02]' : 'border-gray-100 text-gray-400 hover:bg-gray-50'}`}
                        >
                            <span className="text-2xl">👧</span>
                            <span>بنت (بطلة)</span>
                        </button>
                    </div>
                </div>

                <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-bold text-gray-500 mb-1">العمر</label>
                    <input 
                        type="number" 
                        value={localSettings.age}
                        onChange={(e) => setLocalSettings({...localSettings, age: parseInt(e.target.value) || 0})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-colors"
                    />
                </div>
                <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-bold text-gray-500 mb-1 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        بداية التتبع
                    </label>
                    <input 
                        type="date" 
                        value={localSettings.startDate}
                        onChange={(e) => setLocalSettings({...localSettings, startDate: e.target.value})}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-colors font-sans"
                    />
                </div>
            </div>
          </div>

          {/* Theme Selection */}
          <div className="space-y-3">
             <div className="flex items-center gap-2 text-gray-700 font-bold border-b border-gray-100 pb-2">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-500">
                    <Palette className="w-5 h-5" />
                </div>
                <h3>الألوان والخلفية</h3>
             </div>
             <p className="text-xs text-gray-400">ملاحظة: شكل رمضان يظهر تلقائياً في الشهر الكريم.</p>
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {themes.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setLocalSettings({...localSettings, theme: t.id})}
                        className={`
                            flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all
                            ${localSettings.theme === t.id ? 'border-primary bg-primary/5 shadow-md scale-105' : 'border-gray-100 bg-gray-50 hover:bg-gray-100'}
                        `}
                    >
                        <div className={`w-8 h-8 rounded-full ${t.color} text-white flex items-center justify-center mb-1 shadow-sm`}>
                            {t.icon}
                        </div>
                        <span className="text-xs font-bold text-gray-600">{t.label}</span>
                    </button>
                ))}
             </div>
          </div>

          {/* Prayers Config */}
          <div>
            <div className="flex items-center gap-2 text-gray-700 font-bold border-b border-gray-100 pb-2 mb-3">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                    <span className="text-lg">🕌</span>
                </div>
                <h3>الصلوات المطلوبة</h3>
             </div>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(prayersLabels).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => handleTogglePrayer(key as any)}
                  className={`
                    p-2 rounded-lg text-sm font-bold border-2 transition-all
                    ${localSettings.enabledPrayers[key as keyof typeof localSettings.enabledPrayers]
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-gray-50 border-gray-200 text-gray-400'}
                  `}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              onSave(localSettings);
              onClose();
            }}
            className="w-full py-4 bg-primary text-white font-bold text-lg rounded-xl shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 sticky bottom-0"
          >
            <Save className="w-5 h-5" />
            <span>حفظ الإعدادات</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;