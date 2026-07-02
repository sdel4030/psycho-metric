import React, { useState, useEffect } from 'react';
import { LayoutGrid, Globe, ShieldCheck, Database, RefreshCw, Layers } from 'lucide-react';
import { Questionnaire, ParticipantResult, PluginSettings } from './types';
import { INITIAL_QUESTIONNAIRES, INITIAL_RESULTS, INITIAL_SETTINGS } from './data';
import AdminPanel from './components/AdminPanel';
import FrontendPreview from './components/FrontendPreview';
import { motion } from 'motion/react';

export default function App() {
  const [viewMode, setViewMode] = useState<'admin' | 'frontend'>('admin');
  
  // 1. Core Persistent States using LocalStorage
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([]);
  const [results, setResults] = useState<ParticipantResult[]>([]);
  const [settings, setSettings] = useState<PluginSettings>(INITIAL_SETTINGS);
  const [loading, setLoading] = useState(true);

  // Load from localstorage on mount safely
  useEffect(() => {
    try {
      const savedQuests = localStorage.getItem('psycho_quiz_questionnaires');
      if (savedQuests) {
        setQuestionnaires(JSON.parse(savedQuests));
      } else {
        setQuestionnaires(INITIAL_QUESTIONNAIRES);
      }

      const savedResults = localStorage.getItem('psycho_quiz_results');
      if (savedResults) {
        setResults(JSON.parse(savedResults));
      } else {
        setResults(INITIAL_RESULTS);
      }

      const savedSettings = localStorage.getItem('psycho_quiz_settings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      } else {
        setSettings(INITIAL_SETTINGS);
      }
    } catch (e) {
      console.error('Error loading data from localStorage', e);
      // Fallback
      setQuestionnaires(INITIAL_QUESTIONNAIRES);
      setResults(INITIAL_RESULTS);
      setSettings(INITIAL_SETTINGS);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save changes back to localStorage
  useEffect(() => {
    if (loading) return;
    try {
      localStorage.setItem('psycho_quiz_questionnaires', JSON.stringify(questionnaires));
    } catch (e) {
      console.error('Error saving questionnaires to localStorage', e);
    }
  }, [questionnaires, loading]);

  useEffect(() => {
    if (loading) return;
    try {
      localStorage.setItem('psycho_quiz_results', JSON.stringify(results));
    } catch (e) {
      console.error('Error saving results to localStorage', e);
    }
  }, [results, loading]);

  useEffect(() => {
    if (loading) return;
    try {
      localStorage.setItem('psycho_quiz_settings', JSON.stringify(settings));
    } catch (e) {
      console.error('Error saving settings to localStorage', e);
    }
  }, [settings, loading]);

  // Handler to switch view to a specific test preview in frontend
  const handlePreviewTestInFrontend = (id: string) => {
    setViewMode('frontend');
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveNewResult = (newResult: ParticipantResult) => {
    setResults(prev => [newResult, ...prev]);
  };

  // Reset entire simulation data to defaults
  const handleResetData = () => {
    if (confirm('آیا از بازنشانی شبیه‌ساز به داده‌های پیش‌فرض اطمینان دارید؟ تمام داده‌های سفارشی شما پاک خواهند شد.')) {
      setQuestionnaires(INITIAL_QUESTIONNAIRES);
      setResults(INITIAL_RESULTS);
      setSettings(INITIAL_SETTINGS);
      localStorage.removeItem('psycho_quiz_questionnaires');
      localStorage.removeItem('psycho_quiz_results');
      localStorage.removeItem('psycho_quiz_settings');
      alert('تمامی اطلاعات با موفقیت به حالت اولیه بازنشانی شدند.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1e1e2d] flex items-center justify-center text-slate-100 font-sans text-right dir-rtl p-8">
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold tracking-widest text-slate-400">در حال راه‌اندازی شبیه‌ساز افزونه وردپرس...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f2f5] flex flex-col relative font-sans">
      
      {/* Simulation Master Switching Control Bar */}
      <div className="bg-[#1b1b28] border-b border-white/10 text-slate-200 px-4 py-3 sticky top-0 z-[1000] flex flex-col md:flex-row items-center justify-between gap-3 text-xs dir-rtl text-right select-none shadow-md">
        <div className="flex items-center gap-2.5 flex-row">
          <div className="p-1.5 bg-indigo-600 rounded text-white shrink-0 shadow-md">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="font-black text-slate-100 text-xs sm:text-sm">کارگاه تعاملی PsychoQuiz Pro</span>
            <p className="text-[10px] text-indigo-300 font-medium">شبیه‌ساز و تولیدکننده کدهای ایمن افزونه تست روانشناسی</p>
          </div>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center border border-white/10 bg-[#151521] rounded-lg p-0.5 max-w-full overflow-hidden">
          <button
            onClick={() => setViewMode('admin')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded text-xs transition cursor-pointer font-bold ${
              viewMode === 'admin' ? 'bg-indigo-600 text-white font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            پنل مدیریت وردپرس (سایت مدیر)
          </button>
          <button
            onClick={() => setViewMode('frontend')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded text-xs transition cursor-pointer font-bold border-r border-white/5 ${
              viewMode === 'frontend' ? 'bg-indigo-600 text-white font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            نمایش فرانت‌اند (مراجعین)
          </button>
        </div>

        {/* Diagnostic and Reset tools */}
        <div className="flex items-center gap-2.5 flex-row-reverse">
          <button
            onClick={handleResetData}
            className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-red-400 font-bold transition border border-white/10 hover:border-red-500/30 px-2.5 py-1.5 rounded bg-slate-950/40 cursor-pointer"
            title="بازنشانی پایگاه‌داده شبیه‌ساز به مقادیر اولیه"
          >
            <RefreshCw className="w-3 h-3" />
            ریست داده‌ها
          </button>
          
          <div className="hidden lg:flex items-center gap-1.5 text-slate-400 text-[10px] bg-slate-950/50 border border-white/10 px-2.5 py-1.5 rounded">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span className="font-semibold text-emerald-400">تضمین امنیت با متدهای وردپرس</span>
          </div>
        </div>
      </div>

      {/* Main content viewport */}
      <div className="flex-1 flex flex-col">
        {viewMode === 'admin' ? (
          <AdminPanel
            questionnaires={questionnaires}
            setQuestionnaires={setQuestionnaires}
            results={results}
            setResults={setResults}
            settings={settings}
            setSettings={setSettings}
            onPreviewTest={handlePreviewTestInFrontend}
          />
        ) : (
          <FrontendPreview
            questionnaires={questionnaires}
            onSaveNewResult={handleSaveNewResult}
          />
        )}
      </div>

    </div>
  );
}
