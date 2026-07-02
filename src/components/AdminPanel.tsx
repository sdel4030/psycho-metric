import React, { useState } from 'react';
import { 
  ClipboardList, Settings, Users, ShieldAlert, Languages, Plus, Trash2, 
  Edit, Eye, Save, Sparkles, CheckCircle2, ChevronRight, AlertCircle, FileSpreadsheet, Tag, HelpCircle, RefreshCw, Layers
} from 'lucide-react';
import { Questionnaire, ParticipantResult, PluginSettings, Dimension, Question, AnswerOption, UserFieldConfig } from '../types';
import ClassicEditor from './ClassicEditor';
import PhpCodeViewer from './PhpCodeViewer';
import { motion, AnimatePresence } from 'motion/react';

interface AdminPanelProps {
  questionnaires: Questionnaire[];
  setQuestionnaires: React.Dispatch<React.SetStateAction<Questionnaire[]>>;
  results: ParticipantResult[];
  setResults: React.Dispatch<React.SetStateAction<ParticipantResult[]>>;
  settings: PluginSettings;
  setSettings: React.Dispatch<React.SetStateAction<PluginSettings>>;
  onPreviewTest: (id: string) => void;
}

export default function AdminPanel({
  questionnaires,
  setQuestionnaires,
  results,
  setResults,
  settings,
  setSettings,
  onPreviewTest,
}: AdminPanelProps) {
  const [currentSection, setCurrentSection] = useState<'dashboard' | 'questionnaires' | 'editor' | 'results' | 'settings' | 'code-viewer'>('dashboard');
  const [editingQuestionnaire, setEditingQuestionnaire] = useState<Questionnaire | null>(null);
  
  // Bulk selection states
  const [selectedResults, setSelectedResults] = useState<string[]>([]);
  const [selectedQuestionnaires, setSelectedQuestionnaires] = useState<string[]>([]);

  // Search states
  const [searchResultQuery, setSearchResultQuery] = useState('');
  const [searchQuestQuery, setSearchQuestQuery] = useState('');

  // Bulk import text areas
  const [bulkQuestionsText, setBulkQuestionsText] = useState('');
  const [bulkAnswersText, setBulkAnswersText] = useState('');

  // Toast / alert state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  // View result modal
  const [viewingResult, setViewingResult] = useState<ParticipantResult | null>(null);

  // Dimension edit sub-state
  const [tempDimensions, setTempDimensions] = useState<Dimension[]>([]);
  const [newDimName, setNewDimName] = useState('');
  const [newDimDesc, setNewDimDesc] = useState('');

  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleCreateNewQuestionnaire = () => {
    const newId = `quest-${Date.now()}`;
    const newQuest: Questionnaire = {
      id: newId,
      title: 'پرسشنامه جدید روانشناسی',
      slug: 'new-psychological-test',
      shortDescription: '<p>توضیحات کوتاه در مورد هدف و ساختار این آزمون...</p>',
      status: 'draft',
      tags: [],
      postType: settings.customPostTypeSlug,
      userFields: [
        { name: 'fullName', label: 'نام و نام خانوادگی', enabled: true, required: true },
        { name: 'phone', label: 'شماره موبایل', enabled: true, required: true },
        { name: 'email', label: 'آدرس ایمیل', enabled: true, required: false },
        { name: 'age', label: 'سن', enabled: true, required: false },
        { name: 'education', label: 'مدرک تحصیلی', enabled: false, required: false },
        { name: 'gender', label: 'جنسیت', enabled: false, required: false },
      ],
      dimensions: [],
      questions: [],
      answers: [
        { id: 'ans-1', text: 'اصلا', score: 0 },
        { id: 'ans-2', text: 'خفیف', score: 1 },
        { id: 'ans-3', text: 'متوسط', score: 2 },
        { id: 'ans-4', text: 'شدید', score: 3 },
      ],
      createdAt: new Date().toISOString(),
    };
    setEditingQuestionnaire(newQuest);
    setTempDimensions([]);
    setBulkQuestionsText('');
    setBulkAnswersText('');
    setCurrentSection('editor');
  };

  const handleEditQuestionnaire = (quest: Questionnaire) => {
    setEditingQuestionnaire({ ...quest });
    setTempDimensions([...quest.dimensions]);
    
    // Fill bulk imports textareas for convenience
    setBulkQuestionsText(quest.questions.map(q => q.text).join('\n'));
    setBulkAnswersText(quest.answers.map(a => `${a.text}|${a.score}`).join('\n'));
    setCurrentSection('editor');
  };

  const handleSaveQuestionnaire = () => {
    if (!editingQuestionnaire) return;
    if (!editingQuestionnaire.title.trim()) {
      showToast('عنوان پرسشنامه نمی‌تواند خالی باشد.', 'error');
      return;
    }

    const updatedQuest: Questionnaire = {
      ...editingQuestionnaire,
      dimensions: tempDimensions,
    };

    setQuestionnaires(prev => {
      const exists = prev.some(q => q.id === updatedQuest.id);
      if (exists) {
        return prev.map(q => q.id === updatedQuest.id ? updatedQuest : q);
      } else {
        return [updatedQuest, ...prev];
      }
    });

    showToast(`پرسشنامه «${updatedQuest.title}» با موفقیت ذخیره شد.`, 'success');
    setCurrentSection('questionnaires');
    setEditingQuestionnaire(null);
  };

  // Bulk Import Questions
  const handleBulkImportQuestions = () => {
    if (!editingQuestionnaire || !bulkQuestionsText.trim()) {
      showToast('لطفاً چند سوال وارد کنید (هر سوال در یک سطر)', 'warning');
      return;
    }

    const lines = bulkQuestionsText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const newQuestions: Question[] = lines.map((line, index) => ({
      id: `q-${Date.now()}-${index}`,
      number: index + 1,
      text: line,
    }));

    setEditingQuestionnaire({
      ...editingQuestionnaire,
      questions: newQuestions
    });

    showToast(`${newQuestions.length} سوال با موفقیت به پرسشنامه افزوده شد.`, 'success');
  };

  // Bulk Import Answers (Format: text|score)
  const handleBulkImportAnswers = () => {
    if (!editingQuestionnaire || !bulkAnswersText.trim()) {
      showToast('لطفاً قالب پاسخ‌ها را وارد کنید (هر پاسخ در یک سطر، با علامت |)', 'warning');
      return;
    }

    const lines = bulkAnswersText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const newAnswers: AnswerOption[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const parts = lines[i].split('|');
      const text = parts[0]?.trim();
      const score = parts[1] ? parseInt(parts[1].trim(), 10) : i;
      
      if (text) {
        newAnswers.push({
          id: `ans-${Date.now()}-${i}`,
          text,
          score: isNaN(score) ? 0 : score
        });
      }
    }

    setEditingQuestionnaire({
      ...editingQuestionnaire,
      answers: newAnswers
    });

    showToast(`${newAnswers.length} گزینه پاسخ (طیف لیکرت) با موفقیت درون‌ریزی شد.`, 'success');
  };

  // Dimensions Management
  const handleAddDimension = () => {
    if (!newDimName.trim()) {
      showToast('نام خرده‌مقیاس/بعد جدید را وارد کنید.', 'warning');
      return;
    }

    const newDim: Dimension = {
      id: `dim-${Date.now()}`,
      name: newDimName.trim(),
      description: newDimDesc.trim() || `<p>توضیحات و تفاسیر نمراتی خرده مقیاس ${newDimName.trim()}</p>`,
      questionNumbers: [],
    };

    setTempDimensions([...tempDimensions, newDim]);
    setNewDimName('');
    setNewDimDesc('');
    showToast(`خرده مقیاس «${newDim.name}» اضافه شد.`, 'success');
  };

  const handleRemoveDimension = (id: string) => {
    setTempDimensions(tempDimensions.filter(d => d.id !== id));
    showToast('خرده‌مقیاس با موفقیت حذف شد.', 'success');
  };

  const handleUpdateDimMapping = (dimId: string, value: string) => {
    // Parse comma-separated numbers safely
    const numbers = value.split(',')
      .map(n => parseInt(n.trim(), 10))
      .filter(n => !isNaN(n) && n > 0);
    
    setTempDimensions(tempDimensions.map(d => {
      if (d.id === dimId) {
        return { ...d, questionNumbers: numbers };
      }
      return d;
    }));
  };

  // Bulk Actions
  const handleBulkDeleteResults = () => {
    if (selectedResults.length === 0) {
      showToast('هیچ نتیجه‌ای انتخاب نشده است.', 'warning');
      return;
    }
    if (confirm('آیا از حذف گروهی نتایج انتخاب شده اطمینان دارید؟')) {
      setResults(prev => prev.filter(r => !selectedResults.includes(r.id)));
      setSelectedResults([]);
      showToast('نتایج انتخاب شده با موفقیت حذف شدند.', 'success');
    }
  };

  const handleBulkDeleteQuestionnaires = () => {
    if (selectedQuestionnaires.length === 0) {
      showToast('هیچ پرسشنامه‌ای انتخاب نشده است.', 'warning');
      return;
    }
    if (confirm('آیا از حذف گروهی پرسشنامه‌های انتخاب شده اطمینان دارید؟')) {
      setQuestionnaires(prev => prev.filter(q => !selectedQuestionnaires.includes(q.id)));
      setSelectedQuestionnaires([]);
      showToast('پرسشنامه‌های انتخاب شده با موفقیت حذف شدند.', 'success');
    }
  };

  const handleBulkChangeStatus = (status: 'publish' | 'draft') => {
    if (selectedQuestionnaires.length === 0) {
      showToast('هیچ پرسشنامه‌ای انتخاب نشده است.', 'warning');
      return;
    }
    setQuestionnaires(prev => prev.map(q => {
      if (selectedQuestionnaires.includes(q.id)) {
        return { ...q, status };
      }
      return q;
    }));
    setSelectedQuestionnaires([]);
    showToast(`وضعیت پرسشنامه‌های انتخاب شده به «${status === 'publish' ? 'منتشر شده' : 'پیش‌نویس'}» تغییر یافت.`, 'success');
  };

  // Toggle single selection
  const toggleResultSelect = (id: string) => {
    setSelectedResults(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleAllResults = () => {
    const filteredIds = results
      .filter(r => r.questionnaireTitle.includes(searchResultQuery) || r.userInfo.fullName?.includes(searchResultQuery))
      .map(r => r.id);
    
    if (selectedResults.length === filteredIds.length) {
      setSelectedResults([]);
    } else {
      setSelectedResults(filteredIds);
    }
  };

  const toggleQuestSelect = (id: string) => {
    setSelectedQuestionnaires(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleAllQuests = () => {
    const filteredIds = questionnaires
      .filter(q => q.title.includes(searchQuestQuery))
      .map(q => q.id);
    
    if (selectedQuestionnaires.length === filteredIds.length) {
      setSelectedQuestionnaires([]);
    } else {
      setSelectedQuestionnaires(filteredIds);
    }
  };

  const handleFlushPermalinks = () => {
    setSettings(prev => ({ ...prev, permalinksFlushed: true }));
    showToast('پیوندهای یکتا با موفقیت بازسازی شدند. خطای ۴۰۴ برطرف گردید.', 'success');
  };

  // Filtered lists
  const filteredResults = results.filter(r => {
    const query = searchResultQuery.toLowerCase();
    return (
      r.questionnaireTitle.toLowerCase().includes(query) ||
      (r.userInfo.fullName || '').toLowerCase().includes(query) ||
      (r.userInfo.phone || '').toLowerCase().includes(query)
    );
  });

  const filteredQuests = questionnaires.filter(q => {
    const query = searchQuestQuery.toLowerCase();
    return q.title.toLowerCase().includes(query) || q.tags.some(t => t.toLowerCase().includes(query));
  });

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#f0f2f5] text-slate-800 font-sans leading-relaxed dir-rtl text-right">
      
      {/* WordPress Admin Sidebar - High Density Dark Indigo Theme */}
      <aside className="w-full md:w-64 bg-[#1e1e2d] text-slate-300 select-none flex flex-col shrink-0 shadow-xl border-l border-white/5">
        <div className="p-5 bg-[#1b1b28] flex items-center gap-3 border-b border-white/10 flex-row">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-md shadow-indigo-600/30">Ψ</div>
          <div>
            <h1 className="font-black text-sm text-slate-100 leading-tight">PsychoQuiz Pro</h1>
            <span className="text-[10px] text-indigo-300 uppercase tracking-widest font-semibold">مدیریت تست روانشناسی</span>
          </div>
        </div>

        <nav className="flex-1 py-3 px-2 text-xs space-y-1">
          {/* Main Dashboard */}
          <button
            onClick={() => setCurrentSection('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-right cursor-pointer ${
              currentSection === 'dashboard' ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-600/20' : 'text-white/60 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>پیشخوان آزمون‌ساز</span>
          </button>

          {/* Unified Questionnaires Post Type CPT */}
          <div className="border-t border-white/5 my-2 pt-2">
            <div className="px-4 pb-1.5 text-[9px] uppercase text-white/30 font-bold tracking-wider">پست تایپ سفارشی ({settings.customPostTypeSlug})</div>
            <button
              onClick={() => setCurrentSection('questionnaires')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-right cursor-pointer ${
                currentSection === 'questionnaires' || currentSection === 'editor' ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-600/20' : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <ClipboardList className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>مدیریت پرسشنامه‌ها</span>
              <span className="mr-auto text-[10px] bg-[#151521] text-indigo-300 px-2 py-0.5 rounded-full font-mono font-bold">
                {questionnaires.length}
              </span>
            </button>
          </div>

          {/* Participant Results */}
          <button
            onClick={() => setCurrentSection('results')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-right cursor-pointer ${
              currentSection === 'results' ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-600/20' : 'text-white/60 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>نتایج شرکت‌کنندگان</span>
            <span className="mr-auto text-[10px] bg-[#151521] text-indigo-300 px-2 py-0.5 rounded-full font-mono font-bold">
              {results.length}
            </span>
          </button>

          {/* Core Plugin Settings */}
          <button
            onClick={() => setCurrentSection('settings')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-right cursor-pointer ${
              currentSection === 'settings' ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-600/20' : 'text-white/60 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>تنظیمات افزونه</span>
          </button>

          {/* Secure PHP Code and Audit */}
          <div className="border-t border-white/5 my-2 pt-2">
            <div className="px-4 pb-1.5 text-[9px] uppercase text-white/30 font-bold tracking-wider">امنیت و توسعه</div>
            <button
              onClick={() => setCurrentSection('code-viewer')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-right cursor-pointer ${
                currentSection === 'code-viewer' ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-600/20' : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-emerald-300 font-medium">امنیت و کدهای افزونه</span>
            </button>
          </div>
        </nav>

        {/* CPT Indicator Info */}
        <div className="p-4 bg-[#151521] text-[10px] text-white/40 border-t border-white/10">
          <p>نامک پست تایپ: <code className="bg-[#1b1b28] px-1.5 py-0.5 rounded text-indigo-400 font-mono">{settings.customPostTypeSlug}</code></p>
          <p className="mt-1.5 flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${settings.permalinksFlushed ? 'bg-green-500 shadow-sm shadow-green-500/50' : 'bg-red-500 shadow-sm shadow-red-500/50'}`}></span>
            <span>{settings.permalinksFlushed ? 'پیوندها بازسازی شده' : 'نیازمند بازسازی پیوند یکتا'}</span>
          </p>
        </div>
      </aside>

      {/* Main Admin Content Container */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Header Block */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm shrink-0">
          <div className="flex items-center gap-3 flex-row">
            <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 shadow-sm">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-base text-slate-800 underline decoration-indigo-500 decoration-4 underline-offset-8">افزونه جامع آزمون‌ساز روانشناسی (مخصوص سایت مدیر)</h2>
              <p className="text-xs text-slate-500 mt-0.5">طراحی، درون‌ریزی گروهی، تفکیک خرده‌مقیاس‌ها و تولید نیمرخ روانی</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleCreateNewQuestionnaire}
              className="flex items-center gap-1.5 px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-md shadow-indigo-600/10 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              افزودن پرسشنامه جدید
            </button>
          </div>
        </header>

        {/* Simulated WP Notifications Banner / Flash Toasts */}
        <div className="px-6 pt-4">
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`flex items-center gap-3 p-4 rounded-lg shadow-sm border text-xs font-semibold ${
                  toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                  toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
                  'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />}
                <p>{toast.message}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {!settings.permalinksFlushed && (
            <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="flex items-center gap-2 text-amber-800 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>توجه: پس از فعال‌سازی یا تغییر نامک پست تایپ، برای جلوگیری از بروز خطای ۴۰۴ در سایت حتماً باید پیوندهای یکتا را بازسازی کنید.</span>
              </div>
              <button
                onClick={handleFlushPermalinks}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded text-[11px] transition whitespace-nowrap"
              >
                بازسازی فوری پیوندهای یکتا
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Section Renderer */}
        <div className="p-6 flex-1">
          
          {/* 1. DASHBOARD */}
          {currentSection === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200/60 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-bold">کل پرسشنامه‌ها</p>
                    <h3 className="text-2xl font-black text-slate-800 mt-1">{questionnaires.length} عدد</h3>
                    <p className="text-[10px] text-emerald-600 font-medium mt-1">
                      {questionnaires.filter(q => q.status === 'publish').length} منتشر شده | {questionnaires.filter(q => q.status === 'draft').length} پیش‌نویس
                    </p>
                  </div>
                  <div className="p-3.5 bg-indigo-50 rounded-xl text-indigo-600 shadow-sm">
                    <ClipboardList className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200/60 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-bold">آزمون‌های پاسخ‌داده‌شده</p>
                    <h3 className="text-2xl font-black text-slate-800 mt-1">{results.length} مرتبه</h3>
                    <p className="text-[10px] text-slate-400 mt-1">آرشیو کامل نتایج مراجعین در پایگاه‌داده</p>
                  </div>
                  <div className="p-3.5 bg-teal-50 rounded-xl text-teal-600 shadow-sm">
                    <Users className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200/60 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-bold">امنیت افزونه (Nonces & WPDB)</p>
                    <h3 className="text-xs font-black text-emerald-600 mt-1 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block animate-pulse"></span>
                      پروتکل امن فعال است
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-1">متدهای اعتبارسنجی غیرمستقیم و آماده خروجی</p>
                  </div>
                  <div className="p-3.5 bg-emerald-50 rounded-xl text-emerald-600 shadow-sm">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Quick Start Card */}
              <div className="bg-gradient-to-r from-[#1e1e2d] to-[#1b1b28] text-white rounded-xl p-6 shadow-lg border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-48 h-48 bg-indigo-600/10 rounded-full blur-3xl -translate-x-12 -translate-y-12"></div>
                <div className="relative z-10">
                  <h3 className="font-bold text-base mb-1">خوش آمدید! موتور تست‌سازی سایت مدیر آماده بکار است</h3>
                  <p className="text-xs text-indigo-200 mb-4 max-w-2xl">شما می‌توانید به راحتی انواع آزمون‌های روانشناسی را ایجاد کنید. با بهره‌گیری از سیستم درون‌ریزی گروهی، ده‌ها سوال را در کمتر از ۱۰ ثانیه بارگذاری کرده و نتایج مراجعین را در نمودارهای رادار/ستونی تحلیل نمایید.</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleCreateNewQuestionnaire}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-md transition cursor-pointer"
                    >
                      شروع ساخت پرسشنامه جدید
                    </button>
                    <button
                      onClick={() => setCurrentSection('results')}
                      className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold rounded-lg shadow transition cursor-pointer"
                    >
                      مشاهده نتایج مراجعین
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Activity lists */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Active Questionnaires List */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 p-5">
                  <div className="flex justify-between items-center mb-4 flex-row">
                    <h4 className="font-bold text-slate-800 text-sm">آخرین پرسشنامه‌ها</h4>
                    <button onClick={() => setCurrentSection('questionnaires')} className="text-xs text-indigo-600 hover:underline cursor-pointer">همه</button>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    {questionnaires.slice(0, 3).map(q => (
                      <div key={q.id} className="py-3 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-700">{q.title}</span>
                          <div className="flex gap-1.5 mt-1">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] ${q.status === 'publish' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                              {q.status === 'publish' ? 'انتشار یافته' : 'پیش‌نویس'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">/{settings.customPostTypeSlug}/{q.slug || q.id}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleEditQuestionnaire(q)} className="p-1 hover:bg-slate-100 text-slate-500 rounded cursor-pointer" title="ویرایش">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => onPreviewTest(q.id)} className="p-1 hover:bg-slate-100 text-indigo-600 rounded cursor-pointer" title="پیش‌نمایش فرانت‌اند">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Submissions */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 p-5">
                  <div className="flex justify-between items-center mb-4 flex-row">
                    <h4 className="font-bold text-slate-800 text-sm">پاسخ‌های ثبت شده جدید</h4>
                    <button onClick={() => setCurrentSection('results')} className="text-xs text-indigo-600 hover:underline cursor-pointer">همه</button>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    {results.slice(0, 3).map(r => (
                      <div key={r.id} className="py-3 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-700">{r.userInfo.fullName || 'کاربر مهمان'}</span>
                          <span className="text-slate-400 text-[10px] mr-2">موبایل: {r.userInfo.phone || 'ثبت نشده'}</span>
                          <p className="text-[10px] text-slate-500 mt-1">پاسخ به: {r.questionnaireTitle}</p>
                        </div>
                        <div className="text-left font-semibold text-slate-600 text-[11px] font-mono">
                          {new Date(r.date).toLocaleDateString('fa-IR')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 2. QUESTIONNAIRES LIST (CPT Menu) */}
          {currentSection === 'questionnaires' && (
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                
                {/* Search & Bulk Tools */}
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    placeholder="جستجو در پرسشنامه‌ها..."
                    value={searchQuestQuery}
                    onChange={(e) => setSearchQuestQuery(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded outline-none focus:ring-1 focus:ring-blue-500 w-full sm:w-48"
                  />
                  {selectedQuestionnaires.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleBulkChangeStatus('publish')}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 rounded text-[11px] font-bold"
                      >
                        منتشر کردن گروهی
                      </button>
                      <button
                        onClick={() => handleBulkChangeStatus('draft')}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 rounded text-[11px] font-bold"
                      >
                        پیش‌نویس گروهی
                      </button>
                      <button
                        onClick={handleBulkDeleteQuestionnaires}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded text-[11px] font-bold"
                      >
                        <Trash2 className="w-3 h-3" />
                        حذف گروهی
                      </button>
                    </div>
                  )}
                </div>

                <div className="text-xs text-slate-400 font-medium">
                  {selectedQuestionnaires.length} مورد انتخاب شده از {filteredQuests.length} کل نتایج جستجو
                </div>
              </div>

              {/* Questionnaire Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                      <th className="p-4 w-10">
                        <input
                          type="checkbox"
                          checked={selectedQuestionnaires.length === filteredQuests.length && filteredQuests.length > 0}
                          onChange={toggleAllQuests}
                        />
                      </th>
                      <th className="p-4">عنوان پرسشنامه روانشناسی</th>
                      <th className="p-4">نامک انگلیسی سئو</th>
                      <th className="p-4">تگ‌ها (برچسب‌ها)</th>
                      <th className="p-4">تعداد سوالات</th>
                      <th className="p-4">خرده‌مقیاس‌ها</th>
                      <th className="p-4">وضعیت</th>
                      <th className="p-4 text-left">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredQuests.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400">
                          پرسشنامه‌ای با این مشخصات یافت نشد. می‌توانید با دکمه بالا یک پرسشنامه جدید بسازید!
                        </td>
                      </tr>
                    ) : (
                      filteredQuests.map((q) => (
                        <tr key={q.id} className="hover:bg-slate-50/70 transition">
                          <td className="p-4">
                            <input
                              type="checkbox"
                              checked={selectedQuestionnaires.includes(q.id)}
                              onChange={() => toggleQuestSelect(q.id)}
                            />
                          </td>
                          <td className="p-4 font-bold text-slate-800">
                            {q.title}
                          </td>
                          <td className="p-4 font-mono text-slate-500 select-all">
                            {q.slug || <span className="text-slate-300 italic text-[10px]">تنظیم نشده</span>}
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1">
                              {q.tags.length === 0 ? (
                                <span className="text-slate-300 text-[10px]">-</span>
                              ) : (
                                q.tags.map((t, idx) => (
                                  <span key={idx} className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-0.5">
                                    <Tag className="w-2.5 h-2.5 text-slate-400" />
                                    {t}
                                  </span>
                                ))
                              )}
                            </div>
                          </td>
                          <td className="p-4 font-bold font-mono text-slate-600">{q.questions.length}</td>
                          <td className="p-4 font-bold font-mono text-indigo-600">{q.dimensions.length} بعد</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              q.status === 'publish' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                            }`}>
                              {q.status === 'publish' ? 'منتشر شده' : 'پیش‌نویس'}
                            </span>
                          </td>
                          <td className="p-4 text-left">
                            <div className="inline-flex gap-1">
                              <button
                                onClick={() => handleEditQuestionnaire(q)}
                                className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-200 transition"
                              >
                                <Edit className="w-3 h-3" />
                                ویرایش
                              </button>
                              <button
                                onClick={() => onPreviewTest(q.id)}
                                className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded border border-blue-100 transition"
                              >
                                <Eye className="w-3 h-3" />
                                پیش‌نمایش و پاسخ
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. QUESTIONNAIRE EDITOR (Rich Editor UI) */}
          {currentSection === 'editor' && editingQuestionnaire && (
            <div className="space-y-6">
              
              {/* Top editor breadcrumb & Actions */}
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                  <button onClick={() => setCurrentSection('questionnaires')} className="text-slate-400 hover:text-slate-600">مدیریت پرسشنامه‌ها</button>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                  <span className="font-bold text-slate-800 text-sm">ویرایش و طراحی: {editingQuestionnaire.title}</span>
                </div>
                
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <select
                    value={editingQuestionnaire.status}
                    onChange={(e) => setEditingQuestionnaire({ ...editingQuestionnaire, status: e.target.value as 'publish' | 'draft' })}
                    className="bg-white border border-slate-300 rounded text-xs py-1.5 px-3 text-slate-700"
                  >
                    <option value="draft">پیش‌نویس (مسدود در فرانت)</option>
                    <option value="publish">منتشر شده (نمایش عمومی)</option>
                  </select>
                  
                  <button
                    onClick={handleSaveQuestionnaire}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded shadow transition"
                  >
                    <Save className="w-4 h-4" />
                    ذخیره نهایی کل تغییرات
                  </button>
                </div>
              </div>

              {/* Main edit blocks */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 2 Cols Left: Core contents */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* General Config section */}
                  <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 space-y-4">
                    <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5 text-sm">
                      <Sparkles className="w-4.5 h-4.5 text-blue-500" />
                      بخش اول: اطلاعات کلی پرسشنامه
                    </h3>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">عنوان فارسی پرسشنامه <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        value={editingQuestionnaire.title}
                        onChange={(e) => setEditingQuestionnaire({ ...editingQuestionnaire, title: e.target.value })}
                        placeholder="مانند: پرسشنامه طرحواره‌های یانگ (YSQ)"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">نامک انگلیسی سئو (SEO Slug) - بدون اجبار</label>
                        <input
                          type="text"
                          value={editingQuestionnaire.slug}
                          onChange={(e) => setEditingQuestionnaire({ ...editingQuestionnaire, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                          placeholder="مثلاً: young-schema-short"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded outline-none focus:ring-1 focus:ring-blue-500 font-mono text-left"
                          style={{ direction: 'ltr' }}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">تگ‌ها (برچسب‌ها) - با کاما جدا کنید</label>
                        <input
                          type="text"
                          value={editingQuestionnaire.tags.join(', ')}
                          onChange={(e) => setEditingQuestionnaire({ 
                            ...editingQuestionnaire, 
                            tags: e.target.value.split(',').map(t => t.trim()).filter(t => t.length > 0) 
                          })}
                          placeholder="مثلاً: یانگ, طرحواره, شخصیت"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* Short Description Classic Editor */}
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">توضیح کوتاه پرسشنامه (با ویرایشگر کلاسیک وردپرس) <span className="text-slate-400 font-normal">(Req #2)</span></label>
                      <ClassicEditor
                        value={editingQuestionnaire.shortDescription}
                        onChange={(val) => setEditingQuestionnaire({ ...editingQuestionnaire, shortDescription: val })}
                        placeholder="اهداف آزمون، تعداد سوالات و توضیحات معرفی را اینجا به شکل استایل‌دار بنویسید..."
                      />
                    </div>
                  </div>

                  {/* Dimensions Manager & Comma Mapping */}
                  <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 space-y-4">
                    <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5 text-sm">
                      <Layers className="w-4.5 h-4.5 text-indigo-500" />
                      بخش دوم: تعریف خرده‌مقیاس‌ها و ابعاد روانی
                    </h3>

                    {/* Add new dimension */}
                    <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-3">
                      <p className="text-[11px] text-slate-500 font-semibold">افزودن بعد / خرده‌مقیاس جدید به پرسشنامه:</p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1">نام خرده‌مقیاس</label>
                          <input
                            type="text"
                            value={newDimName}
                            onChange={(e) => setNewDimName(e.target.value)}
                            placeholder="مانند: اضطراب بدنی، طرحواره رهاشدگی"
                            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 leading-normal mt-5">
                            پس از اضافه کردن، می‌توانید توضیحات اختصاصی نتایج را با ویرایشگر کلاسیک برای آن تنظیم کنید.
                          </p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">توضیح / تفسیر اختصاصی بعد (ویرایشگر کلاسیک) <span className="text-slate-400 font-normal">(Req #5)</span></label>
                        <ClassicEditor
                          value={newDimDesc}
                          onChange={(val) => setNewDimDesc(val)}
                          placeholder="توضیحات روان‌شناختی این خرده‌مقیاس و تفاسیر متناسب با امتیازها را بنویسید..."
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleAddDimension}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded transition"
                      >
                        + درج خرده مقیاس در لیست پایین
                      </button>
                    </div>

                    {/* Dimensions List & Quick comma-separated mapping */}
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs font-bold text-slate-700">لیست خرده‌مقیاس‌های فعلی و نگاشت شماره سوالات:</h4>
                      {tempDimensions.length === 0 ? (
                        <p className="text-slate-400 text-xs italic">خرده مقیاسی ثبت نشده است. برای محاسبات چند بعدی حداقل یک بعد تعریف کنید.</p>
                      ) : (
                        <div className="space-y-3">
                          {tempDimensions.map((dim) => (
                            <div key={dim.id} className="border border-slate-200 rounded p-3.5 bg-white space-y-3">
                              <div className="flex justify-between items-center flex-row">
                                <span className="font-bold text-indigo-800 text-xs">{dim.name}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDimension(dim.id)}
                                  className="text-red-600 hover:text-red-800"
                                  title="حذف خرده مقیاس"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Quick Comma mapping input */}
                              <div className="bg-indigo-50/50 p-2.5 rounded border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                <div className="flex-1">
                                  <label className="block text-[10px] font-bold text-slate-600 mb-1">
                                    تخصیص فوری شماره سوالات (با کاما از هم جدا کنید) <span className="text-emerald-700 font-semibold">(مثلاً: 5, 6, 7, 15)</span>
                                  </label>
                                  <input
                                    type="text"
                                    value={dim.questionNumbers.join(', ')}
                                    onChange={(e) => handleUpdateDimMapping(dim.id, e.target.value)}
                                    placeholder="5, 6, 7, 15"
                                    className="w-full px-3 py-1 bg-white border border-slate-300 rounded outline-none font-mono text-left"
                                    style={{ direction: 'ltr' }}
                                  />
                                </div>
                                <div className="text-[10px] text-slate-500 font-bold bg-indigo-50 px-2 py-1.5 rounded text-center whitespace-nowrap min-w-[100px]">
                                  {dim.questionNumbers.length} سوال تخصیص‌یافته
                                </div>
                              </div>

                              <div className="text-[11px] text-slate-500 line-clamp-2 prose prose-sm" dangerouslySetInnerHTML={{ __html: dim.description }} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bulk Import Questions & Answers */}
                  <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 space-y-4">
                    <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5 text-sm">
                      <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-500" />
                      بخش سوم: مدیریت و درون‌ریزی گروهی سوالات و پاسخ‌ها <span className="text-emerald-700 font-bold text-xs">(سرعت کار بالا!)</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Bulk Questions Import (Req #6) */}
                      <div className="border border-slate-200 rounded-lg p-4 space-y-2">
                        <label className="block text-xs font-bold text-slate-700">
                          ۱. درون‌ریزی گروهی سوالات پرسشنامه <span className="text-slate-400 font-normal">(هر سوال در یک سطر جدید)</span>
                        </label>
                        <textarea
                          rows={6}
                          value={bulkQuestionsText}
                          onChange={(e) => setBulkQuestionsText(e.target.value)}
                          placeholder="لرزش کل بدن یا تزلزل در قدم زدن&#10;سرخی و برافروختگی چهره&#10;عصبانیت و بی‌قراری مداوم"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded font-mono text-right"
                          style={{ direction: 'rtl' }}
                        />
                        <button
                          type="button"
                          onClick={handleBulkImportQuestions}
                          className="w-full px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded transition"
                        >
                          بروزرسانی سوالات پرسشنامه به این موارد
                        </button>
                        <p className="text-[9px] text-slate-400 leading-relaxed pt-1">
                          * کلیک روی این دکمه، لیست سوالات پرسشنامه را با محتوای این باکس بازنویسی کرده و به ترتیب شماره‌گذاری می‌کند. (در حال حاضر: {editingQuestionnaire.questions.length} سوال)
                        </p>
                      </div>

                      {/* Bulk Answers Import (Req #3) */}
                      <div className="border border-slate-200 rounded-lg p-4 space-y-2">
                        <label className="block text-xs font-bold text-slate-700">
                          ۲. درون‌ریزی گروهی گزینه‌های پاسخ <span className="text-slate-400 font-normal">(قالب: متن پاسخ|امتیاز در هر سطر)</span>
                        </label>
                        <textarea
                          rows={6}
                          value={bulkAnswersText}
                          onChange={(e) => setBulkAnswersText(e.target.value)}
                          placeholder="اصلاً|0&#10;خفیف (زیاد ناراحتم نکرده است)|1&#10;متوسط (خیلی ناخوشایند بود اما تحمل کردم)|2&#10;شدید (نمی توانستم آن را تحمل کنم)|3"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded font-mono text-right"
                          style={{ direction: 'rtl' }}
                        />
                        <button
                          type="button"
                          onClick={handleBulkImportAnswers}
                          className="w-full px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded transition"
                        >
                          بروزرسانی گزینه‌های پاسخ (طیف لیکرت)
                        </button>
                        <p className="text-[9px] text-slate-400 leading-relaxed pt-1">
                          * امتیازها پس از علامت پایپ | خوانده می‌شوند. دیگر نیازی به مشخص کردن دستی لیکرت ۵ یا ۷ تایی نیست! (در حال حاضر: {editingQuestionnaire.answers.length} پاسخ)
                        </p>
                      </div>

                    </div>
                  </div>

                </div>

                {/* 1 Col Right: Sidebars (User info field toggles, status, help) */}
                <div className="space-y-6">
                  
                  {/* User field selections (Req #7) */}
                  <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 space-y-3">
                    <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5 text-xs">
                      <Users className="w-4 h-4 text-orange-500" />
                      فیلدهای اطلاعاتی مورد نیاز از کاربر
                    </h3>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      مدیر سایت مشخص کند مراجع قبل از شروع آزمون چه فیلدهای اطلاعاتی را وارد کند و کدام فیلدها اجباری باشند:
                    </p>

                    <div className="space-y-2 pt-2">
                      {editingQuestionnaire.userFields.map((field, idx) => (
                        <div key={field.name} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded border border-slate-100">
                          <label className="flex items-center gap-2 text-xs select-none">
                            <input
                              type="checkbox"
                              checked={field.enabled}
                              onChange={(e) => {
                                const updated = [...editingQuestionnaire.userFields];
                                updated[idx].enabled = e.target.checked;
                                setEditingQuestionnaire({ ...editingQuestionnaire, userFields: updated });
                              }}
                              className="rounded"
                            />
                            <span className="font-bold text-slate-700">{field.label}</span>
                          </label>

                          {field.enabled && (
                            <label className="flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-bold cursor-pointer">
                              <input
                                type="checkbox"
                                checked={field.required}
                                onChange={(e) => {
                                  const updated = [...editingQuestionnaire.userFields];
                                  updated[idx].required = e.target.checked;
                                  setEditingQuestionnaire({ ...editingQuestionnaire, userFields: updated });
                                }}
                                className="rounded text-amber-600"
                              />
                              <span>اجباری</span>
                            </label>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Help card */}
                  <div className="bg-slate-800 text-slate-200 rounded-lg p-5 space-y-3">
                    <h4 className="font-bold text-white text-xs flex items-center gap-1">
                      <HelpCircle className="w-4 h-4 text-blue-400" />
                      راهنمای طراحی آزمون چندبعدی
                    </h4>
                    <p className="text-[11px] leading-relaxed text-slate-300">
                      برای آزمون‌های تک‌بعدی (مانند بک)، یک بعد ایجاد کرده و در بخش نگاشت شماره همه‌ی سوالات را بنویسید (مثلاً: <code className="bg-slate-900 px-1 rounded text-pink-400">1,2,3...21</code>).
                    </p>
                    <p className="text-[11px] leading-relaxed text-slate-300">
                      برای آزمون‌های چندبعدی (مانند نئو یا یانگ)، ابعاد را تک‌تک بسازید و سوالات دلخواه هر بعد را به آن منتسب کنید. سیستم به طور خودکار نمودار مقایسه‌ای ابعاد را محاسبه می‌کند.
                    </p>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* 4. PARTICIPANT RESULTS */}
          {currentSection === 'results' && (
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                
                {/* Search & Bulk Tools */}
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    placeholder="جستجو در مراجعین یا آزمون‌ها..."
                    value={searchResultQuery}
                    onChange={(e) => setSearchResultQuery(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded outline-none focus:ring-1 focus:ring-blue-500 w-full sm:w-48"
                  />
                  {selectedResults.length > 0 && (
                    <button
                      onClick={handleBulkDeleteResults}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded text-[11px] font-bold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      حذف گروهی ({selectedResults.length} مورد)
                    </button>
                  )}
                </div>

                <div className="text-xs text-slate-400 font-medium">
                  {results.length} کارنامه ثبت شده در پایگاه‌داده
                </div>
              </div>

              {/* Table of submissions */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                      <th className="p-4 w-10">
                        <input
                          type="checkbox"
                          checked={selectedResults.length === filteredResults.length && filteredResults.length > 0}
                          onChange={toggleAllResults}
                        />
                      </th>
                      <th className="p-4">نام مراجع / شرکت‌کننده</th>
                      <th className="p-4">اطلاعات تماس و دموگرافیک</th>
                      <th className="p-4">آزمون پاسخ‌داده‌شده</th>
                      <th className="p-4">تاریخ ثبت</th>
                      <th className="p-4">خلاصه امتیازها</th>
                      <th className="p-4 text-left">کارنامه تفصیلی</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredResults.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-400">
                          هیچ کارنامه‌ای یافت نشد.
                        </td>
                      </tr>
                    ) : (
                      filteredResults.map((res) => (
                        <tr key={res.id} className="hover:bg-slate-50/70 transition">
                          <td className="p-4">
                            <input
                              type="checkbox"
                              checked={selectedResults.includes(res.id)}
                              onChange={() => toggleResultSelect(res.id)}
                            />
                          </td>
                          <td className="p-4 font-bold text-slate-800">
                            {res.userInfo.fullName || 'کاربر مهمان'}
                          </td>
                          <td className="p-4 space-y-1">
                            <div className="text-[11px] text-slate-600 font-semibold font-mono">{res.userInfo.phone || 'فاقد موبایل'}</div>
                            <div className="text-[10px] text-slate-400">
                              {res.userInfo.gender && `جنسیت: ${res.userInfo.gender}`}
                              {res.userInfo.age && ` | سن: ${res.userInfo.age}`}
                              {res.userInfo.education && ` | تحصیلات: ${res.userInfo.education}`}
                            </div>
                          </td>
                          <td className="p-4 font-semibold text-indigo-700">
                            {res.questionnaireTitle}
                          </td>
                          <td className="p-4 text-slate-500 font-mono text-[11px]">
                            {new Date(res.date).toLocaleDateString('fa-IR')} - {new Date(res.date).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="p-4">
                            <div className="space-y-0.5">
                              {res.dimensionScores.map((dim, idx) => (
                                <div key={idx} className="flex items-center gap-1.5">
                                  <span className="text-[10px] text-slate-500">{dim.dimensionName}:</span>
                                  <span className="font-bold text-slate-700 font-mono">{dim.score} از {dim.maxScore}</span>
                                  <span className="text-[9px] bg-indigo-50 text-indigo-700 px-1 rounded font-bold font-mono">{dim.percentage}%</span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="p-4 text-left">
                            <button
                              onClick={() => setViewingResult(res)}
                              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-100 rounded font-bold transition flex items-center gap-1 inline-flex"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              مشاهده کارنامه
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. PLUGIN CONFIGURATION & SETTINGS (Req #1, #9) */}
          {currentSection === 'settings' && (
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 max-w-3xl space-y-6">
              <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2 text-base">
                <Settings className="w-5 h-5 text-blue-600" />
                تنظیمات پیشرفته افزونه PsychoQuiz Pro
              </h3>

              <div className="space-y-5 text-xs">
                
                {/* Custom post type slug */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  <div>
                    <label className="block font-bold text-slate-700">نامک پست تایپ سفارشی (Custom Post Type Slug)</label>
                    <p className="text-[10px] text-slate-400 mt-1">
                      وردپرس از این نام برای آدرس‌دهی کل پرسشنامه‌ها استفاده خواهد کرد.
                    </p>
                  </div>
                  <div className="md:col-span-2">
                    <div className="flex gap-2">
                      <span className="bg-slate-100 px-3 py-2 text-slate-500 rounded border border-slate-200 select-none font-mono">domain.com/</span>
                      <input
                        type="text"
                        value={settings.customPostTypeSlug}
                        onChange={(e) => {
                          const sanitized = e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '');
                          setSettings({ ...settings, customPostTypeSlug: sanitized, permalinksFlushed: false });
                        }}
                        placeholder="questionnaire"
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded outline-none focus:ring-1 focus:ring-blue-500 font-mono font-semibold"
                      />
                    </div>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* Classic Editor Toggles */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  <div>
                    <label className="block font-bold text-slate-700">استفاده پیش‌فرض از ویرایشگر کلاسیک</label>
                    <p className="text-[10px] text-slate-400 mt-1">جلوگیری از بارگذاری ویرایشگر گوتنبرگ در صفحات ویرایش تست</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.classicEditorByDefault}
                        onChange={(e) => setSettings({ ...settings, classicEditorByDefault: e.target.checked })}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-semibold text-slate-600">بله، گوتنبرگ غیرفعال شود (توصیه شده)</span>
                    </label>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* Enable tags */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  <div>
                    <label className="block font-bold text-slate-700">پشتیبانی از برچسب‌ها (Taxonomy Tags)</label>
                    <p className="text-[10px] text-slate-400 mt-1">فعال‌سازی تگ برای افزایش سئو و ارائه‌ی تست‌های مرتبط</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.enableTags}
                        onChange={(e) => setSettings({ ...settings, enableTags: e.target.checked })}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-semibold text-slate-600">بله، برچسب‌های وردپرس برای پرسشنامه‌ها فعال شوند.</span>
                    </label>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* Permalinks Flush warning button */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-3">
                  <div className="flex gap-2 items-start text-amber-800">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <div>
                      <span className="font-bold text-xs block mb-1">رفع خطای ۴۰۴ در وردپرس:</span>
                      <p className="text-[11px] leading-relaxed text-amber-700">
                        در وردپرس، پس از تغییر دادن ساختار پست تایپ سفارشی، حتماً باید یک بار پیوندهای یکتا بازنشانی شوند. این کار در وردپرس واقعی با رفتن به منوی <code className="bg-amber-100 font-mono px-1 rounded">تنظیمات &gt;&gt; پیوندهای یکتا</code> و کلیک روی ذخیره انجام می‌شود.
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleFlushPermalinks}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded transition text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      بازسازی پیوندهای یکتا (شبیه‌ساز Flush Permalinks)
                    </button>
                  </div>
                </div>

                {/* Submit Configuration */}
                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setQuestionnaires(prev => prev.map(q => ({ ...q, postType: settings.customPostTypeSlug })));
                      showToast('تنظیمات عمومی افزونه با موفقیت به روز گردید.', 'success');
                    }}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded shadow transition text-xs"
                  >
                    ذخیره نهایی تنظیمات افزونه
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* 6. PHP CODE VIEWER (Audit tab, Req #8, #10) */}
          {currentSection === 'code-viewer' && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg p-5 shadow-sm border border-slate-200 text-xs">
                <h3 className="font-bold text-slate-800 mb-1">کدهای منبع افزونه وردپرس (آماده انتقال به هاست واقعی)</h3>
                <p className="text-slate-500 leading-relaxed">
                  ما کدهای افزونه را با بالاترین استانداردهای امنیتی طراحی کرده‌ایم. با کلیک روی فایل‌های زیر می‌توانید کل ساختار کدهای افزونه را به صورت طبقه‌بندی شده مشاهده و برای استفاده در وب‌سایت اصلی خود دانلود یا کپی کنید.
                </p>
              </div>
              <PhpCodeViewer />
            </div>
          )}

        </div>
      </main>

      {/* Result detail modal */}
      {viewingResult && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            
            {/* Modal Header */}
            <div className="p-5 bg-slate-50 border-b border-slate-100 flex justify-between items-center flex-row">
              <div>
                <h3 className="font-black text-slate-800 text-base">کارنامه روان‌شناختی مراجع</h3>
                <p className="text-xs text-slate-400 font-medium">پاسخ به آزمون: {viewingResult.questionnaireTitle}</p>
              </div>
              <button
                onClick={() => setViewingResult(null)}
                className="text-slate-400 hover:text-slate-800 text-2xl font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              
              {/* Demographics Card */}
              <div className="bg-indigo-50/50 rounded-xl p-4 border border-indigo-100 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block mb-0.5">نام مراجع:</span>
                  <span className="font-bold text-indigo-900">{viewingResult.userInfo.fullName || 'ثبت نشده'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">شماره موبایل:</span>
                  <span className="font-bold text-indigo-900 font-mono">{viewingResult.userInfo.phone || 'ثبت نشده'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">آدرس ایمیل:</span>
                  <span className="font-bold text-indigo-900 font-mono">{viewingResult.userInfo.email || 'ثبت نشده'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">سن:</span>
                  <span className="font-bold text-indigo-900">{viewingResult.userInfo.age ? `${viewingResult.userInfo.age} سال` : 'ثبت نشده'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">تحصیلات:</span>
                  <span className="font-bold text-indigo-900">{viewingResult.userInfo.education || 'ثبت نشده'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">تاریخ تکمیل:</span>
                  <span className="font-bold text-indigo-900">{new Date(viewingResult.date).toLocaleDateString('fa-IR')}</span>
                </div>
              </div>

              {/* Dimension scores overview */}
              <div className="space-y-4">
                <h4 className="font-bold text-slate-800 text-xs">نتایج خرده مقیاس‌ها:</h4>
                <div className="grid grid-cols-1 gap-4">
                  {viewingResult.dimensionScores.map((score, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-lg p-4 space-y-2 bg-white">
                      <div className="flex justify-between items-center text-xs flex-row">
                        <span className="font-bold text-indigo-800">{score.dimensionName}</span>
                        <span className="font-bold text-slate-600">امتیاز: {score.score} از {score.maxScore} ({score.percentage}%)</span>
                      </div>
                      
                      {/* Progress bar */}
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${score.percentage}%` }} />
                      </div>

                      <div className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-100">
                        <span className="font-bold text-slate-700 block mb-0.5">تفسیر روان‌شناختی نمره:</span>
                        {score.interpretation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setViewingResult(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs rounded font-semibold"
              >
                بستن کارنامه
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
