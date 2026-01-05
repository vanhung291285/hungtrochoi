
import React, { useState, useRef } from 'react';
import { X, Plus, Sparkles, Trash2, CheckCircle2, Circle, BrainCircuit, Save, Hash, Pencil, Calculator, ShieldCheck } from 'lucide-react';
import { Question } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import { MathText } from './MathText';

interface QuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: Question[];
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
}

const MATH_SYMBOLS = [
  { label: '∠', code: '\\angle ', tooltip: 'Góc' },
  { label: '△', code: '\\triangle ', tooltip: 'Tam giác' },
  { label: '⊥', code: '\\perp ', tooltip: 'Vuông góc' },
  { label: '∥', code: '\\parallel ', tooltip: 'Song song' },
  { label: '°', code: '^\\circ', tooltip: 'Độ' },
  { label: '≅', code: '\\cong ', tooltip: 'Bằng nhau (Hình học)' },
  { label: '∼', code: '\\sim ', tooltip: 'Đồng dạng' },
  { label: 'π', code: '\\pi ', tooltip: 'Pi' },
  { label: '√', code: '\\sqrt{} ', tooltip: 'Căn bậc hai' },
  { label: 'Phân số', code: '\\frac{tu}{mau} ', tooltip: 'Phân số' },
  { label: 'Véc-tơ', code: '\\vec{AB} ', tooltip: 'Véc-tơ' },
  { label: 'Đoạn thẳng', code: '\\overline{AB} ', tooltip: 'Đoạn thẳng' },
  { label: 'x²', code: '^2 ', tooltip: 'Bình phương' },
  { label: 'α', code: '\\alpha ', tooltip: 'Alpha' },
  { label: 'β', code: '\\beta ', tooltip: 'Beta' },
];

export const QuestionModal: React.FC<QuestionModalProps> = ({ 
  isOpen, 
  onClose, 
  questions, 
  setQuestions 
}) => {
  const [activeTab, setActiveTab] = useState<'manual' | 'ai'>('manual');
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newQText, setNewQText] = useState('');
  const [newOptions, setNewOptions] = useState<string[]>(['', '', '', '']);
  const [correctIdx, setCorrectIdx] = useState(0);
  
  const questionInputRef = useRef<HTMLTextAreaElement>(null);

  const [aiTopic, setAiTopic] = useState('');
  const [aiCount, setAiCount] = useState<number>(5); 
  const [isGenerating, setIsGenerating] = useState(false);

  const handleOptionChange = (idx: number, val: string) => {
    const next = [...newOptions];
    next[idx] = val;
    setNewOptions(next);
  };

  const handleInsertSymbol = (code: string) => {
    if (questionInputRef.current) {
        const textarea = questionInputRef.current;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = newQText;
        
        const newText = text.substring(0, start) + `$${code}$` + text.substring(end, text.length);
        setNewQText(newText);

        setTimeout(() => {
            textarea.focus();
            const newCursorPos = start + code.length + 2;
            textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 0);
    } else {
        setNewQText(prev => prev + `$${code}$`);
    }
  };

  const handleSaveQuestion = () => {
    if (!newQText.trim() || newOptions.some(o => !o.trim())) {
        alert("Vui lòng nhập đầy đủ câu hỏi và 4 đáp án.");
        return;
    }

    if (editingId) {
        setQuestions(prev => prev.map(q => q.id === editingId ? {
            ...q,
            text: newQText,
            options: [...newOptions],
            correctIndex: correctIdx
        } : q));
        setEditingId(null);
    } else {
        const newQ: Question = {
            id: Math.random().toString(36).substr(2, 9),
            text: newQText,
            options: [...newOptions],
            correctIndex: correctIdx
        };
        setQuestions(prev => [...prev, newQ]);
    }

    setNewQText('');
    setNewOptions(['', '', '', '']);
    setCorrectIdx(0);
  };

  const handleEditClick = (q: Question) => {
      setNewQText(q.text);
      setNewOptions([...q.options]);
      setCorrectIdx(q.correctIndex);
      setEditingId(q.id);
      setActiveTab('manual');
  };

  const handleCancelEdit = () => {
      setEditingId(null);
      setNewQText('');
      setNewOptions(['', '', '', '']);
      setCorrectIdx(0);
  };

  const removeQuestion = (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
    if (editingId === id) {
        handleCancelEdit();
    }
  };

  const handleAiGenerate = async () => {
    if (!aiTopic.trim()) {
        alert("Vui lòng nhập chủ đề.");
        return;
    }
    if (aiCount < 1) {
        alert("Số lượng câu hỏi phải lớn hơn 0.");
        return;
    }

    setIsGenerating(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview', // Sử dụng model Pro để đảm bảo tính chính xác và lý luận tốt nhất
            contents: `Bạn là một giáo viên chuyên nghiệp. Hãy tạo ${aiCount} câu hỏi trắc nghiệm tiếng Việt cực kỳ chính xác về chủ đề: "${aiTopic}".
            
            YÊU CẦU BẮT BUỘC:
            1. Kiến thức phải chuẩn xác 100%, không có sai sót về số liệu hoặc lý thuyết.
            2. Đáp án đúng (correctIndex) phải thực sự là đáp án duy nhất đúng.
            3. Nếu là Toán/Hình học, dùng LaTeX chuẩn trong cặp dấu $ cho mọi ký hiệu (ví dụ: $\\triangle ABC$, $\\angle A$, $\\sqrt{x}$).
            4. Tránh các câu hỏi gây tranh cãi hoặc có nhiều cách hiểu.
            5. Hãy tự kiểm tra lại từng câu hỏi và đáp án trước khi trả về kết quả.`,
            config: {
                thinkingConfig: { thinkingBudget: 4000 }, // Kích hoạt khả năng suy nghĩ để kiểm tra tính đúng đắn của đáp án
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            text: { type: Type.STRING },
                            options: { type: Type.ARRAY, items: { type: Type.STRING } },
                            correctIndex: { type: Type.INTEGER, description: "Index of the strictly correct answer (0-3)" }
                        },
                        required: ["text", "options", "correctIndex"]
                    }
                }
            }
        });

        const generatedData = JSON.parse(response.text || "[]");
        
        const newQuestions: Question[] = generatedData.map((item: any) => ({
            id: Math.random().toString(36).substr(2, 9),
            text: item.text,
            options: item.options,
            correctIndex: item.correctIndex
        }));

        setQuestions(prev => [...prev, ...newQuestions]);
        alert(`Đã tạo thành công ${newQuestions.length} câu hỏi với độ chính xác cao!`);

    } catch (error) {
        console.error("AI Error:", error);
        alert("Có lỗi khi tạo câu hỏi. Vui lòng thử lại với chủ đề rõ ràng hơn.");
    } finally {
        setIsGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-6xl bg-[#0f0f13] border border-gray-800 rounded-[2rem] shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col h-[90vh] overflow-hidden">
        
        <div className="flex items-center justify-between px-8 py-6 border-b border-gray-800 bg-[#16161d]">
          <h2 className="text-2xl font-black text-white flex items-center gap-4">
            <div className="bg-yellow-500 p-3 rounded-2xl text-black shadow-[0_0_20px_rgba(250,204,21,0.4)]">
                <BrainCircuit size={24} />
            </div>
            <span className="tracking-tight">NGÂN HÀNG CÂU HỎI CHUẨN HÓA</span>
          </h2>
          <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition-all text-gray-400 hover:text-white">
            <X size={28} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          
          <div className="w-[42%] flex flex-col border-r border-gray-800 bg-[#121216]">
            
            <div className="flex p-3 gap-3 border-b border-gray-800 bg-black/20">
                <button 
                    onClick={() => setActiveTab('manual')}
                    className={`flex-1 py-4 rounded-2xl text-sm font-black transition-all ${activeTab === 'manual' ? 'bg-white text-black shadow-lg scale-105' : 'text-gray-500 hover:bg-white/5'}`}
                >
                    {editingId ? 'ĐANG CHỈNH SỬA' : 'TỰ SOẠN THẢO'}
                </button>
                <button 
                    onClick={() => setActiveTab('ai')}
                    className={`flex-1 py-4 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'ai' ? 'bg-purple-600 text-white shadow-[0_0_20px_rgba(147,51,234,0.4)] scale-105' : 'text-gray-500 hover:bg-white/5'}`}
                >
                    <Sparkles size={18} /> TRÍ TUỆ NHÂN TẠO
                </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                {activeTab === 'manual' && (
                    <div className="space-y-6">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex justify-between items-center ml-1">
                                <span>Nội dung câu hỏi trắc nghiệm</span>
                                {editingId && <span className="text-yellow-500 animate-pulse">CHẾ ĐỘ CHỈNH SỬA</span>}
                            </label>
                            
                            <div className="flex flex-wrap gap-1.5 bg-gray-900/80 p-3 rounded-t-2xl border border-gray-700 border-b-0">
                                {MATH_SYMBOLS.map((sym, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleInsertSymbol(sym.code)}
                                        className="px-3 py-1.5 bg-black/40 hover:bg-yellow-500 hover:text-black text-gray-400 rounded-lg text-xs font-bold border border-gray-700/50 transition-all hover:scale-110"
                                        title={sym.tooltip}
                                    >
                                        {sym.label}
                                    </button>
                                ))}
                            </div>

                            <textarea 
                                ref={questionInputRef}
                                value={newQText}
                                onChange={(e) => setNewQText(e.target.value)}
                                placeholder="Nhập câu hỏi tại đây... Sử dụng LaTeX cho công thức toán học."
                                className="w-full bg-black/50 border-2 border-gray-700 rounded-b-2xl p-5 text-lg text-white focus:border-yellow-500 outline-none resize-none h-44 transition-all shadow-inner font-medium"
                            />
                        </div>

                        <div className="space-y-4">
                             <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">Các phương án trả lời</label>
                             {newOptions.map((opt, idx) => (
                                 <div key={idx} className="flex items-center gap-4 group">
                                    <button 
                                        onClick={() => setCorrectIdx(idx)}
                                        className={`shrink-0 transition-all ${correctIdx === idx ? 'text-green-500 scale-125' : 'text-gray-700 group-hover:text-gray-500'}`}
                                    >
                                        {correctIdx === idx ? <CheckCircle2 size={32} /> : <Circle size={32} />}
                                    </button>
                                    <div className="flex-1 relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 font-black text-lg pointer-events-none">
                                            {String.fromCharCode(65 + idx)}
                                        </span>
                                        <input 
                                            type="text"
                                            value={opt}
                                            onChange={(e) => handleOptionChange(idx, e.target.value)}
                                            className={`w-full bg-black/30 border-2 rounded-2xl py-4 pl-12 pr-4 text-white outline-none transition-all ${correctIdx === idx ? 'border-green-500/50 bg-green-500/5' : 'border-gray-800 focus:border-yellow-500'}`}
                                        />
                                    </div>
                                 </div>
                             ))}
                        </div>
                        
                        <div className="flex gap-3 pt-4">
                            {editingId && (
                                <button 
                                    onClick={handleCancelEdit}
                                    className="px-8 bg-gray-800 hover:bg-gray-700 text-white font-black py-4 rounded-2xl shadow-xl transition-all"
                                >
                                    HỦY
                                </button>
                            )}
                            <button 
                                onClick={handleSaveQuestion}
                                className={`flex-1 bg-gradient-to-r ${editingId ? 'from-green-600 to-green-400' : 'from-yellow-600 to-yellow-400'} text-black font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(250,204,21,0.2)] transition-all hover:scale-[1.02] active:scale-95`}
                            >
                                {editingId ? (
                                    <> <Save size={22} /> CẬP NHẬT CÂU HỎI </>
                                ) : (
                                    <> <Plus size={22} /> LƯU VÀO DANH SÁCH </>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'ai' && (
                    <div className="h-full flex flex-col justify-center space-y-8 animate-in slide-in-from-left duration-500">
                        <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 border-2 border-purple-500/30 p-8 rounded-[2.5rem] flex flex-col gap-6 relative overflow-hidden group">
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                            
                            <h3 className="text-purple-300 font-black text-xl flex items-center gap-3">
                                <Sparkles size={24} className="animate-pulse" /> TRỢ LÝ GIÁO VIÊN AI
                            </h3>
                            
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-purple-400/70 uppercase tracking-widest ml-1">Chủ đề cần tạo</label>
                                    <textarea 
                                        value={aiTopic}
                                        onChange={(e) => setAiTopic(e.target.value)}
                                        placeholder="Ví dụ: Định lý Thales, Lịch sử triều đại nhà Trần, Cấu tạo nguyên tử..."
                                        className="w-full bg-black/60 border-2 border-purple-500/20 rounded-2xl p-5 text-white focus:border-purple-500 outline-none resize-none h-36 transition-all"
                                    />
                                </div>
                                <div className="flex items-center gap-4 bg-black/40 p-4 rounded-2xl border border-purple-500/10">
                                     <div className="flex-1 text-sm text-gray-400 font-medium">Số lượng câu hỏi (tối đa 10):</div>
                                     <input 
                                        type="number" 
                                        min="1" 
                                        max="10" 
                                        value={aiCount}
                                        onChange={(e) => setAiCount(Math.min(10, parseInt(e.target.value) || 0))}
                                        className="w-20 bg-purple-500/10 border-2 border-purple-500/30 rounded-xl py-2 text-center text-xl font-black text-white focus:border-purple-500 outline-none"
                                     />
                                </div>
                            </div>
                            
                            <div className="flex items-start gap-3 bg-white/5 p-4 rounded-2xl">
                                <ShieldCheck size={20} className="text-green-400 shrink-0 mt-0.5" />
                                <p className="text-[11px] text-gray-400 leading-relaxed italic">
                                    Hệ thống sử dụng mô hình Gemini Pro với bước suy luận chuyên sâu để đảm bảo nội dung câu hỏi và đáp án luôn chính xác nhất.
                                </p>
                            </div>
                        </div>

                        <button 
                            onClick={handleAiGenerate}
                            disabled={isGenerating}
                            className={`w-full h-20 bg-white text-black hover:bg-yellow-400 font-black text-xl rounded-[2rem] flex items-center justify-center gap-4 shadow-2xl transition-all ${isGenerating ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-95'}`}
                        >
                            {isGenerating ? (
                                <>
                                    <div className="w-6 h-6 border-4 border-black/20 border-t-black rounded-full animate-spin" />
                                    AI ĐANG KIỂM TRA DỮ LIỆU...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={24} /> BẮT ĐẦU TẠO NGAY
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
          </div>

          <div className="w-[58%] bg-[#08080a] flex flex-col">
            <div className="px-8 py-6 border-b border-gray-800 flex justify-between items-center bg-[#0f0f13]">
                 <span className="text-gray-500 text-xs font-black uppercase tracking-[0.3em]">Kho lưu trữ câu hỏi</span>
                 <span className="bg-yellow-500/10 text-yellow-400 px-5 py-2 rounded-2xl text-sm font-black border border-yellow-500/20">{questions.length} CÂU HỎI SẴN SÀNG</span>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-5">
                {questions.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-700 opacity-20">
                        <BrainCircuit size={120} strokeWidth={1} />
                        <p className="mt-8 font-black text-2xl uppercase tracking-widest">Danh sách trống</p>
                    </div>
                ) : (
                    questions.map((q, i) => (
                        <div key={q.id} className={`relative group bg-[#16161d] border-2 rounded-[2rem] p-7 transition-all ${editingId === q.id ? 'border-yellow-500 shadow-[0_0_30px_rgba(250,204,21,0.2)]' : 'border-gray-800 hover:border-gray-700'}`}>
                            <div className="flex gap-6">
                                <div className="text-gray-700 font-black text-2xl select-none pt-1">
                                    {String(i + 1).padStart(2, '0')}
                                </div>
                                <div className="flex-1">
                                    <div className="text-white font-bold text-xl mb-5 leading-relaxed pr-20">
                                        <MathText text={q.text} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-x-10 gap-y-3">
                                        {q.options.map((opt, optIdx) => (
                                            <div key={optIdx} className={`text-base flex gap-3 ${optIdx === q.correctIndex ? 'text-green-400 font-black' : 'text-gray-500'}`}>
                                                <span className="opacity-50">{String.fromCharCode(65 + optIdx)}.</span>
                                                <span className="truncate"><MathText text={opt} /></span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="absolute top-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100">
                                    <button 
                                        onClick={() => handleEditClick(q)}
                                        className="w-12 h-12 flex items-center justify-center text-blue-400 hover:bg-blue-500 hover:text-white rounded-2xl transition-all bg-black/60 border border-gray-700 shadow-xl"
                                        title="Chỉnh sửa câu hỏi"
                                    >
                                        <Pencil size={20} />
                                    </button>
                                    <button 
                                        onClick={() => removeQuestion(q.id)}
                                        className="w-12 h-12 flex items-center justify-center text-red-400 hover:bg-red-500 hover:text-white rounded-2xl transition-all bg-black/60 border border-gray-700 shadow-xl"
                                        title="Xóa câu hỏi"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            <div className="p-8 border-t border-gray-800 bg-[#0f0f13] flex justify-end">
                 <button 
                    onClick={onClose}
                    className="flex items-center gap-4 bg-yellow-500 hover:bg-yellow-400 text-black font-black py-5 px-12 rounded-[2rem] shadow-[0_10px_40px_rgba(250,204,21,0.3)] transition-all hover:scale-105 active:scale-95"
                >
                    <Save size={24} /> HOÀN TẤT & LƯU
                </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
