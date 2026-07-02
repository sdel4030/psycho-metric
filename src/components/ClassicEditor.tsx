import React, { useState, useRef, useEffect } from 'react';
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Link, Image, Code, Eye } from 'lucide-react';

interface ClassicEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
}

export default function ClassicEditor({ value, onChange, placeholder = 'اینجا بنویسید...', id }: ClassicEditorProps) {
  const [activeTab, setActiveTab] = useState<'visual' | 'text'>('visual');
  const [showMediaModal, setShowMediaModal] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  // When activeTab changes to visual, sync contentEditable div
  useEffect(() => {
    if (activeTab === 'visual' && editorRef.current) {
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || `<p><br></p>`;
      }
    }
  }, [activeTab]);

  // Keep visual editor in sync with changes from outside if any
  useEffect(() => {
    if (activeTab === 'visual' && editorRef.current) {
      if (editorRef.current.innerHTML !== value && document.activeElement !== editorRef.current) {
        editorRef.current.innerHTML = value || `<p><br></p>`;
      }
    }
  }, [value, activeTab]);

  const handleVisualInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      onChange(html === '<p><br></p>' || html === '<br>' ? '' : html);
    }
  };

  const handleTextInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const execCommand = (command: string, value: string = '') => {
    if (activeTab !== 'visual') return;
    document.execCommand(command, false, value);
    handleVisualInput();
    if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  const insertLink = () => {
    const url = prompt('آدرس لینک (URL) را وارد کنید:', 'https://');
    if (url) {
      execCommand('createLink', url);
    }
  };

  const handleAddMedia = () => {
    setShowMediaModal(true);
  };

  const selectMediaImage = (imgUrl: string, title: string) => {
    const imgHtml = `<img src="${imgUrl}" alt="${title}" className="max-w-full h-auto rounded my-2" referrerPolicy="no-referrer" />`;
    if (activeTab === 'visual') {
      execCommand('insertHTML', imgHtml);
    } else {
      onChange(value + '\n' + imgHtml);
    }
    setShowMediaModal(false);
  };

  const mediaImages = [
    { title: 'مغز و روان‌شناختی', url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=400&auto=format&fit=crop' },
    { title: 'نمودار پروفایل', url: 'https://images.unsplash.com/photo-1543286386-713bcd26a9e8?w=400&auto=format&fit=crop' },
    { title: 'مشاوره حضوری', url: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&auto=format&fit=crop' },
  ];

  return (
    <div id={id} className="border border-slate-300 rounded bg-white shadow-sm font-sans text-right dir-rtl">
      {/* WP Editor Top bar with Add Media and tabs */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2 select-none">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddMedia}
            className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded text-xs font-semibold text-slate-700 transition"
          >
            <Image className="w-3.5 h-3.5 text-blue-500" />
            افزودن پرونده چندرسانه‌ای
          </button>
        </div>

        {/* Tab switchers: Visual / Text */}
        <div className="flex items-center border border-slate-300 rounded bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setActiveTab('visual')}
            className={`flex items-center gap-1 px-3 py-1 text-xs font-semibold transition ${
              activeTab === 'visual' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3 h-3" />
            دیداری
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`flex items-center gap-1 px-3 py-1 text-xs font-semibold border-r border-slate-200 transition ${
              activeTab === 'text' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Code className="w-3 h-3" />
            متن (HTML)
          </button>
        </div>
      </div>

      {/* Format Toolbar (Only enabled/useful in Visual tab) */}
      <div className={`flex flex-wrap items-center gap-1 bg-slate-100 border-b border-slate-200 px-2.5 py-1.5 ${
        activeTab !== 'visual' ? 'opacity-50 pointer-events-none' : ''
      }`}>
        <select
          title="قالب متن"
          onChange={(e) => execCommand('formatBlock', e.target.value)}
          className="bg-white border border-slate-300 rounded text-xs py-1 px-2 text-slate-700"
          defaultValue="p"
        >
          <option value="p">بند (Paragraph)</option>
          <option value="h1">تیتر ۱ (Heading 1)</option>
          <option value="h2">تیتر ۲ (Heading 2)</option>
          <option value="h3">تیتر ۳ (Heading 3)</option>
          <option value="blockquote">نقل قول (Blockquote)</option>
        </select>

        <div className="w-px h-5 bg-slate-300 mx-1"></div>

        <button
          type="button"
          onClick={() => execCommand('bold')}
          className="p-1 hover:bg-slate-200 rounded border border-transparent hover:border-slate-300 text-slate-700"
          title="ضخیم (Bold)"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => execCommand('italic')}
          className="p-1 hover:bg-slate-200 rounded border border-transparent hover:border-slate-300 text-slate-700"
          title="مورب (Italic)"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => execCommand('underline')}
          className="p-1 hover:bg-slate-200 rounded border border-transparent hover:border-slate-300 text-slate-700"
          title="زیرخط دار (Underline)"
        >
          <Underline className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-5 bg-slate-300 mx-1"></div>

        <button
          type="button"
          onClick={() => execCommand('insertUnorderedList')}
          className="p-1 hover:bg-slate-200 rounded border border-transparent hover:border-slate-300 text-slate-700"
          title="فهرست نشانه‌دار (Unordered List)"
        >
          <List className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => execCommand('insertOrderedList')}
          className="p-1 hover:bg-slate-200 rounded border border-transparent hover:border-slate-300 text-slate-700"
          title="فهرست شماره‌دار (Ordered List)"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-5 bg-slate-300 mx-1"></div>

        <button
          type="button"
          onClick={() => execCommand('justifyLeft')}
          className="p-1 hover:bg-slate-200 rounded border border-transparent hover:border-slate-300 text-slate-700"
          title="چپ‌چین"
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => execCommand('justifyCenter')}
          className="p-1 hover:bg-slate-200 rounded border border-transparent hover:border-slate-300 text-slate-700"
          title="وسط‌چین"
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => execCommand('justifyRight')}
          className="p-1 hover:bg-slate-200 rounded border border-transparent hover:border-slate-300 text-slate-700"
          title="راست‌چین"
        >
          <AlignRight className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-5 bg-slate-300 mx-1"></div>

        <button
          type="button"
          onClick={insertLink}
          className="p-1 hover:bg-slate-200 rounded border border-transparent hover:border-slate-300 text-slate-700"
          title="افزودن پیوند (Link)"
        >
          <Link className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Editor Main Content Area */}
      <div className="relative">
        {activeTab === 'visual' ? (
          <div
            ref={editorRef}
            contentEditable
            onInput={handleVisualInput}
            onBlur={handleVisualInput}
            className="min-h-[160px] p-4 text-sm text-slate-800 leading-relaxed outline-none focus:ring-1 focus:ring-blue-500 rounded-b bg-white overflow-y-auto max-h-[400px] prose prose-sm prose-slate max-w-none text-right"
            style={{ minHeight: '160px', direction: 'rtl' }}
            placeholder={placeholder}
          />
        ) : (
          <textarea
            value={value}
            onChange={handleTextInput}
            className="w-full min-h-[160px] p-4 text-xs font-mono text-slate-800 leading-relaxed outline-none focus:ring-1 focus:ring-blue-500 rounded-b bg-slate-900 text-left text-slate-100 max-h-[400px]"
            style={{ direction: 'ltr' }}
            placeholder="<p>کدهای HTML خود را اینجا بنویسید...</p>"
          />
        )}
      </div>

      {/* Media Library Modal Simulation */}
      {showMediaModal && (
        <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full overflow-hidden text-right">
            <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center flex-row-reverse">
              <h3 className="font-bold text-slate-800 text-sm">کتابخانه پرونده‌های چندرسانه‌ای وردپرس</h3>
              <button
                type="button"
                onClick={() => setShowMediaModal(false)}
                className="text-slate-500 hover:text-slate-800 text-lg font-bold"
              >
                &times;
              </button>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 mb-4">تصویری را برای درج در ویرایشگر انتخاب کنید:</p>
              <div className="grid grid-cols-3 gap-3">
                {mediaImages.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => selectMediaImage(img.url, img.title)}
                    className="border border-slate-200 hover:border-blue-500 rounded overflow-hidden group focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <img src={img.url} alt={img.title} className="w-full h-24 object-cover group-hover:scale-105 transition" referrerPolicy="no-referrer" />
                    <div className="p-1.5 text-[10px] text-center text-slate-700 bg-slate-50 group-hover:bg-blue-50 font-semibold truncate">
                      {img.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowMediaModal(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs rounded font-semibold"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
