import React, { useState, useRef, useEffect } from 'react';
import { 
  ClipboardList, User, Phone, Mail, GraduationCap, Calendar, Clock, 
  ArrowLeft, CheckCircle, AlertTriangle, Printer, BarChart3, RotateCcw, Tag, HelpCircle
} from 'lucide-react';
import { Questionnaire, ParticipantResult, UserFieldConfig } from '../types';
import { calculateScores } from '../data';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

interface FrontendPreviewProps {
  questionnaires: Questionnaire[];
  onSaveNewResult: (result: ParticipantResult) => void;
}

export default function FrontendPreview({ questionnaires, onSaveNewResult }: FrontendPreviewProps) {
  const publishedQuests = questionnaires.filter(q => q.status === 'publish');
  
  const [selectedQuest, setSelectedQuest] = useState<Questionnaire | null>(null);
  const [stage, setStage] = useState<'list' | 'register' | 'test' | 'results'>('list');

  // User registration fields values
  const [userForm, setUserForm] = useState<Record<string, string>>({
    fullName: '',
    phone: '',
    email: '',
    age: '',
    education: '',
    gender: 'مرد',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Active test answers state (questionId -> score)
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [unansweredList, setUnansweredList] = useState<string[]>([]);
  const [testError, setTestError] = useState<string | null>(null);

  // Computed results state
  const [latestResult, setLatestResult] = useState<ParticipantResult | null>(null);
  const [chartType, setChartType] = useState<'radar' | 'bar'>('radar');

  // Question container elements refs to scroll to unanswered
  const questionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Reset states when starting a new test
  const handleStartTestFlow = (quest: Questionnaire) => {
    setSelectedQuest(quest);
    setUserForm({
      fullName: '',
      phone: '',
      email: '',
      age: '',
      education: '',
      gender: 'مرد',
    });
    setFormErrors({});
    setAnswers({});
    setUnansweredList([]);
    setTestError(null);
    setStage('register');
  };

  // Handle registration submission
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuest) return;

    const errors: Record<string, string> = {};
    selectedQuest.userFields.forEach(field => {
      if (field.enabled && field.required) {
        if (!userForm[field.name]?.trim()) {
          errors[field.name] = `پر کردن فیلد «${field.label}» الزامی است.`;
        }
      }
    });

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setStage('test');
  };

  // Handle radio selection
  const handleSelectAnswer = (qId: string, score: number) => {
    setAnswers(prev => ({ ...prev, [qId]: score }));
    
    // Remove from unanswered list if answered
    if (unansweredList.includes(qId)) {
      setUnansweredList(prev => prev.filter(id => id !== qId));
    }
  };

  // Validate and submit test response (Fixing Bug #5: No data loss, highlights missing, scrolls to first unanswered)
  const handleTestSubmit = () => {
    if (!selectedQuest) return;

    const missingIds: string[] = [];
    selectedQuest.questions.forEach(q => {
      if (answers[q.id] === undefined) {
        missingIds.push(q.id);
      }
    });

    if (missingIds.length > 0) {
      setUnansweredList(missingIds);
      setTestError(`تعداد ${missingIds.length} سوال بدون پاسخ مانده است. لطفاً موارد مشخص شده با کادر قرمز را تکمیل کنید.`);
      
      // Scroll to the first unanswered question smoothly
      const firstMissingId = missingIds[0];
      const targetElement = questionRefs.current[firstMissingId];
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Success! No unanswered. Calculate scores.
    setTestError(null);
    setUnansweredList([]);

    const computedScores = calculateScores(selectedQuest, answers);
    
    const newResult: ParticipantResult = {
      id: `res-${Date.now()}`,
      questionnaireId: selectedQuest.id,
      questionnaireTitle: selectedQuest.title,
      userInfo: { ...userForm },
      answers: { ...answers },
      dimensionScores: computedScores,
      date: new Date().toISOString()
    };

    setLatestResult(newResult);
    onSaveNewResult(newResult); // sync with admin results state
    setStage('results');
  };

  // Find related tests based on shared tags (Req #4)
  const getRelatedTests = () => {
    if (!selectedQuest) return [];
    return publishedQuests.filter(q => 
      q.id !== selectedQuest.id && 
      q.tags.some(t => selectedQuest.tags.includes(t))
    );
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] text-slate-800 font-sans leading-relaxed dir-rtl text-right p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Stage 1: Questionnaires List */}
        {stage === 'list' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80 text-center space-y-3">
              <h1 className="text-xl sm:text-2xl font-black text-slate-800">سامانه آزمون‌های روان‌شناختی کلینیک مدیر</h1>
              <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">در این بخش به عنوان مراجع یا کاربر سایت می‌توانید تست‌های روانشناسی طراحی شده توسط متخصصان کلینیک را بگذرانید و بلافاصله کارنامه‌ی تفصیلی خود را دریافت کنید.</p>
            </div>

            {publishedQuests.length === 0 ? (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center text-amber-800">
                <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                <h3 className="font-bold text-sm">هیچ آزمونی منتشر نشده است</h3>
                <p className="text-xs text-amber-600 mt-1">مدیر سایت باید از پنل مدیریت وردپرس، پرسشنامه‌ها را طراحی کرده و وضعیت آنها را بر روی «منتشر شده» قرار دهد.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {publishedQuests.map((q) => (
                  <div key={q.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 hover:shadow-md hover:border-indigo-300 transition flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start flex-row">
                        <h3 className="font-bold text-slate-800 text-sm sm:text-base">{q.title}</h3>
                        <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono">/{q.postType}/{q.slug || q.id}</span>
                      </div>
                      
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1">
                        {q.tags.map((t, i) => (
                          <span key={i} className="bg-slate-50 text-slate-500 text-[9px] px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                            <Tag className="w-2 h-2" />
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="text-xs text-slate-500 line-clamp-3 prose prose-sm" dangerouslySetInnerHTML={{ __html: q.shortDescription }} />
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                      <div className="text-[10px] text-slate-400 font-bold">
                        تعداد سوال: <span className="font-mono text-slate-600 font-black">{q.questions.length}</span>
                      </div>
                      <button
                        onClick={() => handleStartTestFlow(q)}
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition shadow-sm"
                      >
                        شروع پاسخ‌دهی به آزمون
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Stage 2: User Demographics Registration */}
        {stage === 'register' && selectedQuest && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between flex-row">
              <div className="flex items-center gap-2">
                <button onClick={() => setStage('list')} className="p-1 hover:bg-slate-200 rounded text-slate-600">
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </button>
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">تکمیل اطلاعات اولیه مراجع</h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">{selectedQuest.title}</span>
            </div>

            <form onSubmit={handleRegisterSubmit} className="p-6 space-y-4">
              <p className="text-xs text-slate-500">لطفاً پیش از شروع آزمون، اطلاعات دموگرافیک خود را وارد کنید. موارد ستاره‌دار الزامی هستند:</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {selectedQuest.userFields.filter(f => f.enabled).map((field) => (
                  <div key={field.name} className="space-y-1">
                    <label className="block font-bold text-slate-700">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    
                    {field.name === 'gender' ? (
                      <select
                        value={userForm[field.name]}
                        onChange={(e) => setUserForm({ ...userForm, [field.name]: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                      >
                        <option value="مرد">مرد</option>
                        <option value="زن">زن</option>
                      </select>
                    ) : (
                      <input
                        type={field.name === 'age' ? 'number' : field.name === 'phone' ? 'tel' : field.name === 'email' ? 'email' : 'text'}
                        value={userForm[field.name] || ''}
                        onChange={(e) => setUserForm({ ...userForm, [field.name]: e.target.value })}
                        placeholder={`ورود ${field.label}...`}
                        className={`w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-semibold ${
                          field.name === 'phone' || field.name === 'email' ? 'font-mono text-left' : ''
                        }`}
                        style={field.name === 'phone' || field.name === 'email' ? { direction: 'ltr' } : {}}
                      />
                    )}

                    {formErrors[field.name] && (
                      <p className="text-[10px] text-red-600 font-bold flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {formErrors[field.name]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition shadow-sm"
                >
                  ورود به بخش سوالات آزمون
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Stage 3: The Questionnaire Testing Screen */}
        {stage === 'test' && selectedQuest && (
          <div className="space-y-6">
            
            {/* Header info */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                <h2 className="font-bold text-slate-800 text-sm sm:text-base">{selectedQuest.title}</h2>
                <p className="text-xs text-slate-400 mt-1 font-bold">مراجع: {userForm.fullName || 'مهمان'} | موبایل: {userForm.phone || 'ثبت نشده'}</p>
              </div>
              <div className="text-left">
                <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full font-mono">
                  {Object.keys(answers).length} پاسخ داده شده از {selectedQuest.questions.length} سوال
                </span>
              </div>
            </div>

            {/* Error notifications */}
            {testError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs font-bold text-red-800 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                <p>{testError}</p>
              </div>
            )}

            {/* Questions list */}
            <div className="space-y-4">
              {selectedQuest.questions.map((q) => {
                const isUnanswered = unansweredList.includes(q.id);
                return (
                  <div
                    key={q.id}
                    ref={(el) => { questionRefs.current[q.id] = el; }}
                    className={`bg-white rounded-2xl p-5 shadow-sm border transition-all ${
                      isUnanswered ? 'border-red-400 bg-red-50/20 shadow-md ring-1 ring-red-400/20' : 'border-slate-200/60 hover:border-indigo-200'
                    }`}
                  >
                    <div className="flex gap-2 items-start mb-4">
                      <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center font-mono font-bold text-xs text-slate-500 shrink-0">
                        {q.number}
                      </span>
                      <p className="font-bold text-slate-800 text-xs sm:text-sm pt-0.5">{q.text}</p>
                    </div>

                    {/* Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                      {selectedQuest.answers.map((option) => {
                        const isSelected = answers[q.id] === option.score;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => handleSelectAnswer(q.id, option.score)}
                            className={`p-3 text-right rounded-xl text-xs transition border cursor-pointer select-none ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow'
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 flex-row-reverse justify-end">
                              <span>{option.text}</span>
                              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                                isSelected ? 'bg-white border-white' : 'border-slate-300'
                              }`}>
                                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex justify-between items-center">
              <button
                type="button"
                onClick={() => {
                  if (confirm('آیا از خروج از فرآیند آزمون اطمینان دارید؟ تغییرات ذخیره نخواهند شد.')) {
                    setStage('list');
                  }
                }}
                className="px-4 py-2 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-xs font-bold"
              >
                انصراف و بازگشت
              </button>
              
              <button
                type="button"
                onClick={handleTestSubmit}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition shadow-sm"
              >
                ثبت و محاسبه کارنامه روانی
              </button>
            </div>

          </div>
        )}

        {/* Stage 4: PSYCHOLOGICAL REPORT / INTERPRETED RESULTS */}
        {stage === 'results' && latestResult && selectedQuest && (
          <div className="space-y-6 print:space-y-4">
            
            {/* Header / Success card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80 text-center space-y-3 print:border-none print:shadow-none">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto print:hidden">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h1 className="text-lg sm:text-xl font-black text-slate-800">کارنامه روان‌شناختی شما با موفقیت صادر شد</h1>
              <p className="text-xs text-slate-500">نتایج این ارزیابی بر اساس محاسبات نیمرخ ابعاد و الگوهای بالینی ارائه گردیده است.</p>
              
              <div className="flex gap-2 justify-center pt-2 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold text-slate-700 transition"
                >
                  <Printer className="w-4 h-4 text-slate-500" />
                  چاپ کارنامه
                </button>
                <button
                  onClick={() => setStage('list')}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-xs font-bold text-indigo-700 transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  بازگشت به لیست آزمون‌ها
                </button>
              </div>
            </div>

            {/* Demographic details for print and review */}
            <div className="bg-indigo-50/50 rounded-2xl p-5 border border-indigo-100/70 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">نام مراجع:</span>
                <span className="font-bold text-indigo-900">{latestResult.userInfo.fullName || 'ثبت نشده'}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">شماره موبایل:</span>
                <span className="font-bold text-indigo-900 font-mono">{latestResult.userInfo.phone || 'ثبت نشده'}</span>
              </div>
              {latestResult.userInfo.email && (
                <div>
                  <span className="text-slate-400 block mb-0.5">آدرس ایمیل:</span>
                  <span className="font-bold text-indigo-900 font-mono">{latestResult.userInfo.email}</span>
                </div>
              )}
              {latestResult.userInfo.age && (
                <div>
                  <span className="text-slate-400 block mb-0.5">سن:</span>
                  <span className="font-bold text-indigo-900">{latestResult.userInfo.age} سال</span>
                </div>
              )}
              {latestResult.userInfo.education && (
                <div>
                  <span className="text-slate-400 block mb-0.5">تحصیلات:</span>
                  <span className="font-bold text-indigo-900">{latestResult.userInfo.education}</span>
                </div>
              )}
              <div>
                <span className="text-slate-400 block mb-0.5">تاریخ سنجش:</span>
                <span className="font-bold text-indigo-900">{new Date(latestResult.date).toLocaleDateString('fa-IR')}</span>
              </div>
            </div>

            {/* Profile Chart Representation using Recharts */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 space-y-4 print:border-none print:shadow-none">
              <div className="flex justify-between items-center flex-row">
                <h3 className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <BarChart3 className="w-4.5 h-4.5 text-indigo-600" />
                  نمودار مقایسه‌ای نیمرخ روانی ابعاد (برحسب درصد)
                </h3>
                
                <div className="flex items-center border border-slate-300 rounded bg-white overflow-hidden text-[10px] font-bold print:hidden">
                  <button
                    onClick={() => setChartType('radar')}
                    className={`px-2.5 py-1 transition ${chartType === 'radar' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600'}`}
                  >
                    رادار (عنکبوتی)
                  </button>
                  <button
                    onClick={() => setChartType('bar')}
                    className={`px-2.5 py-1 border-r border-slate-200 transition ${chartType === 'bar' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600'}`}
                  >
                    ستونی (Bar)
                  </button>
                </div>
              </div>

              {/* Chart container */}
              <div className="w-full h-64 font-sans text-xs flex justify-center items-center">
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'radar' && latestResult.dimensionScores.length >= 3 ? (
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={latestResult.dimensionScores}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="dimensionName" tick={{ fill: '#475569', fontSize: 10, fontWeight: 600 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8' }} />
                      <Radar name="درصد نیمرخ" dataKey="percentage" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.4} />
                      <Tooltip />
                    </RadarChart>
                  ) : (
                    // Fallback to beautiful Bar chart if less than 3 dimensions or forced
                    <BarChart data={latestResult.dimensionScores} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                      <XAxis dataKey="dimensionName" tick={{ fill: '#475569', fontSize: 10, fontWeight: 600 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8' }} />
                      <Tooltip />
                      <Bar dataKey="percentage" name="درصد کسب شده" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={40} />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>

            {/* Interpretive descriptions */}
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 text-xs sm:text-sm">تفسیر روان‌شناختی بالینی هر بعد:</h3>
              
              {latestResult.dimensionScores.map((score, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 space-y-3 print:border-none print:shadow-none">
                  <div className="flex justify-between items-center flex-row">
                    <span className="font-bold text-indigo-900 text-xs sm:text-sm">{score.dimensionName}</span>
                    <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-bold font-mono">
                      امتیاز: {score.score} از {score.maxScore} ({score.percentage}%)
                    </span>
                  </div>

                  {/* Dimension description */}
                  {selectedQuest.dimensions.find(d => d.id === score.dimensionId)?.description && (
                    <div 
                      className="text-[11px] sm:text-xs text-slate-500 border-r-2 border-slate-200 pr-3 prose prose-sm prose-slate" 
                      dangerouslySetInnerHTML={{ __html: selectedQuest.dimensions.find(d => d.id === score.dimensionId)!.description }} 
                    />
                  )}

                  <div className="bg-indigo-50/50 rounded-xl p-3 border border-indigo-100 text-xs text-indigo-900">
                    <span className="font-bold block mb-1">تفسیر اختصاصی مراجع:</span>
                    <p className="leading-relaxed">{score.interpretation}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Related posts / similar tests representation (Req #4) */}
            {getRelatedTests().length > 0 && (
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 space-y-4 print:hidden">
                <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <HelpCircle className="w-4 h-4 text-amber-500" />
                  آزمون‌های مرتبط پیشنهادی <span className="text-slate-400 font-normal text-[10px]">(بر اساس برچسب‌های مشترک وردپرس)</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {getRelatedTests().map((related) => (
                    <div key={related.id} className="border border-slate-100 rounded-xl p-3.5 bg-slate-50 hover:bg-white hover:border-indigo-300 transition flex justify-between items-center flex-row gap-3">
                      <div>
                        <h5 className="font-bold text-slate-800 text-xs">{related.title}</h5>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">{related.questions.length} سوال</p>
                      </div>
                      <button
                        onClick={() => handleStartTestFlow(related)}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded transition"
                      >
                        شروع این تست
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Back action */}
            <div className="text-center pt-4 print:hidden">
              <button
                onClick={() => setStage('list')}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition"
              >
                بازگشت به صفحه اصلی تست‌ها
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
