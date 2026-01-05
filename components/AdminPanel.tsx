
import React, { useState, useEffect } from 'react';
import { ClassData } from '../types';
import { Plus, Save, LogOut, FileCode, Home, Trash2, Download } from 'lucide-react';

interface AdminPanelProps {
  classes: ClassData[];
  activeClassId: string | null;
  onSetActiveClass: (id: string) => void;
  onUpdateClasses: (classes: ClassData[]) => void;
  onGoToGame: () => void;
  onLogout: () => void;
  onGoBack: () => void;
  username?: string;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  classes, 
  activeClassId, 
  onSetActiveClass, 
  onUpdateClasses, 
  onGoToGame,
  onLogout,
  onGoBack,
  username
}) => {
  const activeClass = classes.find(c => c.id === activeClassId);
  const [localClass, setLocalClass] = useState<ClassData | null>(activeClass || null);
  const [isSaved, setIsSaved] = useState(true);

  useEffect(() => {
    if (activeClass) {
      setLocalClass(activeClass);
      setIsSaved(true);
    }
  }, [activeClassId, classes]);

  const handleUpdate = (field: keyof ClassData, value: string) => {
    if (!localClass) return;
    setLocalClass({ ...localClass, [field]: value });
    setIsSaved(false);
  };

  const saveCurrent = () => {
    if (!localClass) return;
    const updated = classes.map(c => c.id === localClass.id ? localClass : c);
    onUpdateClasses(updated);
    setIsSaved(true);
  };

  const addNewClass = () => {
    const newId = `class-${Date.now()}`;
    const newCls: ClassData = {
      id: newId,
      name: "Lớp học mới",
      studentsRaw: "",
      questionsRaw: "",
      answersRaw: ""
    };
    onUpdateClasses([...classes, newCls]);
    onSetActiveClass(newId);
  };

  const deleteClass = (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa lớp này?")) {
      const filtered = classes.filter(c => c.id !== id);
      onUpdateClasses(filtered);
      if (activeClassId === id && filtered.length > 0) {
        onSetActiveClass(filtered[0].id);
      }
    }
  };

  const downloadOfflineGame = () => {
    if (!localClass) return;
    
    const studentsArr = localClass.studentsRaw.split('\n').map(s => s.trim()).filter(s => s.length > 0);
    const answersArr = localClass.answersRaw.split('\n').map(a => a.trim().toUpperCase()).filter(a => a.length > 0);
    const questionBlocks = localClass.questionsRaw.split(/\n\s*\n/).filter(b => b.trim().length > 0);
    
    const questionsArr = questionBlocks.map((block, idx) => {
      const lines = block.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      const text = lines[0] || `Câu hỏi ${idx + 1}`;
      const options = lines.slice(1, 5).map(o => o.replace(/^[A-D]\.\s*/, "").trim());
      const ansChar = (answersArr[idx] || "A").toUpperCase();
      return {
        id: `q-${idx}`,
        text: text,
        options: options,
        correct: ansChar.charCodeAt(0) - 65
      };
    });

    const htmlContent = `
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${localClass.name} - Vòng Quay Offline</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; background: linear-gradient(135deg, #ffedd5 0%, #fef3c7 100%); min-height: 100vh; margin: 0; overflow-x: hidden; }
        .wheel-shadow { filter: drop-shadow(0 25px 50px rgba(0,0,0,0.25)); }
        #wheel-container { position: relative; width: 520px; height: 520px; }
        canvas { width: 100%; height: 100%; transition: filter 0.3s; }
        .spinning canvas { filter: blur(1px); }
        .pointer { position: absolute; top: -10px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 20px solid transparent; border-right: 20px solid transparent; border-top: 40px solid #ef4444; z-index: 50; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3)); }
        
        /* Modal - Tối ưu chống nhảy */
        .modal { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.95); display: none; align-items: center; justify-content: center; z-index: 100; backdrop-filter: blur(12px); padding: 20px; }
        .modal-content { 
          background: white; 
          width: 100%; 
          max-w: 700px; 
          border-radius: 3rem; 
          overflow: hidden; 
          transform: scale(0.95); 
          opacity: 0; 
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease;
          will-change: transform, opacity;
          box-shadow: 0 40px 100px -20px rgba(0,0,0,0.5);
        }
        .modal.active .modal-content { transform: scale(1); opacity: 1; }
        
        .option-btn { width: 100%; text-align: left; padding: 1.5rem; margin-bottom: 1rem; border: 3px solid #f1f5f9; border-radius: 1.5rem; font-weight: 800; transition: background 0.2s, border-color 0.2s, transform 0.2s; display: flex; align-items: center; gap: 1.25rem; font-size: 1.1rem; }
        .option-btn:hover:not(:disabled) { border-color: #6366f1; background: #f5f7ff; transform: scale(1.01); }
        .option-btn.correct { background: #dcfce7 !important; border-color: #22c55e !important; color: #15803d; box-shadow: 0 10px 30px rgba(34, 197, 94, 0.2); }
        .option-btn.wrong { background: #fee2e2 !important; border-color: #ef4444 !important; color: #991b1b; }
        
        #winner-banner { position: fixed; top: 10%; left: 50%; transform: translateX(-50%) translateY(-150%); transition: 0.8s cubic-bezier(0.68, -0.6, 0.32, 1.6); z-index: 60; }
        #winner-banner.show { transform: translateX(-50%) translateY(0); }
        
        @keyframes glow { 0% { box-shadow: 0 0 5px #fbbf24; } 50% { box-shadow: 0 0 30px #fbbf24; } 100% { box-shadow: 0 0 5px #fbbf24; } }
        .winner-glow { animation: glow 2s infinite; }
        
        .btn-fancy { transition: all 0.2s; box-shadow: 0 10px 0 #15803d; }
        .btn-fancy:active { transform: translateY(6px); box-shadow: 0 4px 0 #15803d; }

        /* Khung câu hỏi cố định */
        #q-text-container { min-height: 80px; display: flex; align-items: center; }
    </style>
</head>
<body>
    <nav class="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-lg sticky top-0 z-50">
        <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl rotate-3">V</div>
            <div>
                <h1 class="text-xs font-black text-slate-400 uppercase tracking-widest leading-none mb-1">TRƯỜNG PTDTBT TH VÀ THCS SUỐI LƯ</h1>
                <h2 class="text-xl font-black text-slate-800 leading-none">${localClass.name}</h2>
            </div>
        </div>
        <div class="flex items-center gap-4">
            <button id="music-toggle" class="bg-slate-100 hover:bg-slate-200 p-3 rounded-xl transition-all">
                <span id="music-icon">🔇</span>
            </button>
        </div>
    </nav>

    <div class="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] relative py-12">
        <div id="winner-banner" class="bg-white px-16 py-8 rounded-[3rem] shadow-2xl border-4 border-yellow-400 flex flex-col items-center opacity-0 winner-glow">
            <span class="text-yellow-600 font-black uppercase tracking-[0.3em] text-sm mb-2">✨ CHÚC MỪNG ✨</span>
            <h2 id="winner-name" class="text-6xl font-black text-slate-800 tracking-tighter">HỌC SINH</h2>
        </div>

        <div id="wheel-container" class="wheel-shadow mt-16 scale-90 md:scale-100">
            <div class="pointer"></div>
            <canvas id="wheelCanvas" width="1000" height="1000"></canvas>
        </div>

        <div class="flex gap-6 mt-16">
            <button id="btn-spin" class="btn-fancy bg-[#22c55e] hover:bg-[#16a34a] text-white px-20 py-5 rounded-full text-3xl font-black uppercase tracking-widest disabled:opacity-50">QUAY</button>
            <button onclick="location.reload()" class="bg-white border-4 border-slate-200 text-slate-400 hover:text-slate-600 hover:border-slate-300 px-10 py-5 rounded-full font-black text-lg transition-all">LÀM MỚI</button>
        </div>
    </div>

    <!-- Modal Câu hỏi -->
    <div id="q-modal" class="modal">
        <div class="modal-content">
            <div id="q-header" class="bg-indigo-600 p-12 text-center text-white relative">
                <div class="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 20px 20px;"></div>
                <h2 class="text-sm font-bold uppercase tracking-[0.4em] opacity-80 mb-2">CÂU HỎI DÀNH CHO</h2>
                <p id="modal-student-name" class="text-5xl font-black tracking-tighter drop-shadow-lg">HỌC SINH</p>
            </div>
            <div class="p-12">
                <div class="mb-10">
                    <span class="inline-block bg-indigo-50 text-indigo-600 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4 border border-indigo-100">Thử thách trí tuệ</span>
                    <div id="q-text-container">
                        <h3 id="q-text" class="text-3xl font-bold text-slate-800 leading-tight">Nội dung câu hỏi?</h3>
                    </div>
                </div>
                <div id="options-container"></div>
                <div id="q-footer" class="mt-12 text-center hidden">
                    <button onclick="closeModal()" class="bg-slate-900 text-white px-12 py-5 rounded-full font-black text-xl hover:bg-black hover:scale-105 transition-all shadow-2xl flex items-center gap-3 mx-auto">
                        TIẾP TỤC ➔
                    </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        const students = ${JSON.stringify(studentsArr)};
        const questions = ${JSON.stringify(questionsArr)};
        const colors = ['#93c5fd', '#86efac', '#fde047', '#f9a8d4', '#c084fc', '#fca5a5', '#fdba74', '#67e8f9', '#a5f3fc', '#bef264'];
        
        const bgMusic = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
        const spinSfx = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3');
        const tickSfx = new Audio('https://assets.mixkit.co/active_storage/sfx/2005/2005-preview.mp3');
        const winSfx = new Audio('https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3');
        const correctSfx = new Audio('https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3');
        const wrongSfx = new Audio('https://assets.mixkit.co/active_storage/sfx/253/253-preview.mp3');

        bgMusic.loop = true;
        bgMusic.volume = 0.2;
        spinSfx.volume = 0.5;

        let musicOn = false;
        const musicToggle = document.getElementById('music-toggle');
        const musicIcon = document.getElementById('music-icon');

        musicToggle.onclick = () => {
            musicOn = !musicOn;
            if (musicOn) {
                bgMusic.play();
                musicIcon.innerText = '🔊';
            } else {
                bgMusic.pause();
                musicIcon.innerText = '🔇';
            }
        };

        const canvas = document.getElementById('wheelCanvas');
        const ctx = canvas.getContext('2d');
        let currentRotation = 0;
        let isSpinning = false;
        let usedQuestionIds = new Set();
        let currentWinner = "";
        let currentQIndex = -1;

        function drawWheel() {
            const arc = (Math.PI * 2) / students.length;
            ctx.clearRect(0, 0, 1000, 1000);
            students.forEach((name, i) => {
                const angle = currentRotation + i * arc - Math.PI / 2;
                ctx.beginPath();
                ctx.fillStyle = colors[i % colors.length];
                ctx.moveTo(500, 500);
                ctx.arc(500, 500, 480, angle, angle + arc);
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.5)';
                ctx.lineWidth = 2;
                ctx.stroke();

                ctx.save();
                ctx.translate(500, 500);
                ctx.rotate(angle + arc / 2);
                ctx.textAlign = 'right';
                ctx.fillStyle = 'white';
                ctx.font = 'bold 32px Inter';
                ctx.shadowColor = 'rgba(0,0,0,0.3)';
                ctx.shadowBlur = 4;
                ctx.fillText(name.length > 15 ? name.substring(0, 12) + '..' : name, 460, 12);
                ctx.restore();
            });
            ctx.beginPath(); ctx.arc(500, 500, 40, 0, Math.PI * 2); ctx.fillStyle = 'white'; ctx.fill();
            ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 10; ctx.stroke();
        }

        function spin() {
            if (isSpinning || students.length === 0) return;
            isSpinning = true;
            document.body.classList.add('spinning');
            document.getElementById('btn-spin').disabled = true;
            document.getElementById('winner-banner').classList.remove('show');
            document.getElementById('winner-banner').style.opacity = '0';

            if (musicOn) {
                bgMusic.volume = 0.05;
                spinSfx.currentTime = 0;
                spinSfx.play();
            }

            const duration = 12000;
            const start = Date.now();
            const startRot = currentRotation;
            const extraRot = (20 + Math.random() * 10) * Math.PI * 2;
            let lastSeg = -1;

            function animate() {
                const elapsed = Date.now() - start;
                const p = Math.min(elapsed / duration, 1);
                const easeOut = (t) => 1 - Math.pow(1 - t, 5);
                currentRotation = startRot + extraRot * easeOut(p);
                
                const arc = (Math.PI * 2) / students.length;
                const netRot = currentRotation % (Math.PI * 2);
                const currentSeg = Math.floor(((Math.PI * 2 - netRot) % (Math.PI * 2)) / arc);
                
                if (currentSeg !== lastSeg) {
                    tickSfx.currentTime = 0;
                    tickSfx.play().catch(()=>{});
                    lastSeg = currentSeg;
                }

                drawWheel();
                if (p < 1) requestAnimationFrame(animate);
                else {
                    isSpinning = false;
                    document.body.classList.remove('spinning');
                    document.getElementById('btn-spin').disabled = false;
                    if (musicOn) {
                        spinSfx.pause();
                        bgMusic.volume = 0.2;
                    }
                    winSfx.play().catch(()=>{});
                    const winner = students[currentSeg];
                    showWinner(winner);
                }
            }
            requestAnimationFrame(animate);
        }

        function showWinner(name) {
            currentWinner = name;
            const banner = document.getElementById('winner-banner');
            document.getElementById('winner-name').innerText = name;
            banner.classList.add('show');
            banner.style.opacity = '1';

            const available = questions.filter(q => !usedQuestionIds.has(q.id));
            if (available.length > 0) {
                setTimeout(() => openQuestion(available[Math.floor(Math.random() * available.length)]), 2500);
            }
        }

        function openQuestion(q) {
            currentQIndex = questions.indexOf(q);
            document.getElementById('modal-student-name').innerText = currentWinner;
            document.getElementById('q-text').innerText = q.text;
            
            const container = document.getElementById('options-container');
            container.innerHTML = q.options.map((opt, i) => \`
                <button onclick="checkAnswer(\${i})" class="option-btn" id="opt-\${i}">
                    <span class="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-slate-500">\${String.fromCharCode(65+i)}</span>
                    \${opt}
                </button>
            \`).join('');

            const modal = document.getElementById('q-modal');
            modal.style.display = 'flex';
            document.getElementById('q-header').className = "bg-indigo-600 p-12 text-center text-white relative transition-colors duration-500";
            document.getElementById('q-footer').classList.add('hidden');
            
            setTimeout(() => modal.classList.add('active'), 10);
        }

        function checkAnswer(idx) {
            const q = questions[currentQIndex];
            const isCorrect = idx === q.correct;
            const header = document.getElementById('q-header');
            
            const btns = document.querySelectorAll('.option-btn');
            btns.forEach((b, i) => {
                b.disabled = true;
                if (i === q.correct) b.classList.add('correct');
                else if (i === idx) b.classList.add('wrong');
                else b.style.opacity = "0.3";
            });

            if (isCorrect) {
                header.className = "bg-green-600 p-12 text-center text-white relative transition-colors duration-700";
                correctSfx.play().catch(()=>{});
            } else {
                header.className = "bg-red-600 p-12 text-center text-white relative transition-colors duration-700";
                wrongSfx.play().catch(()=>{});
            }
            
            usedQuestionIds.add(q.id);
            document.getElementById('q-footer').classList.remove('hidden');
        }

        function closeModal() {
            const modal = document.getElementById('q-modal');
            modal.classList.remove('active');
            setTimeout(() => {
                modal.style.display = 'none';
                document.getElementById('winner-banner').classList.remove('show');
                document.getElementById('winner-banner').style.opacity = '0';
            }, 400);
        }

        document.getElementById('btn-spin').addEventListener('click', spin);
        drawWheel();
    </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VongQuay_${localClass.name.replace(/\s+/g, '_')}_Offline.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-screen bg-[#f3f4f6]">
      <header className="bg-[#e65100] h-14 flex items-center justify-between px-4 shadow-md z-10">
        <div className="flex items-center gap-3">
          <button onClick={onGoBack} className="text-white hover:bg-white/10 p-2 rounded-lg transition-colors" title="Về trang chọn lớp">
            <Home size={20} />
          </button>
          <h1 className="text-white font-bold text-lg">Quản Lý Nội Dung</h1>
          <div className="bg-white/20 rounded-full px-3 py-1 flex items-center gap-2 text-xs text-white">
            <span className="opacity-70">{username || 'Quản trị viên'}</span>
          </div>
        </div>
        <button onClick={onLogout} className="text-white/80 hover:text-white text-xs font-semibold flex items-center gap-2">
          Đăng xuất <LogOut size={14} />
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col p-4 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-gray-700 uppercase text-xs tracking-widest">Danh sách Lớp</h2>
            <button onClick={addNewClass} className="text-white bg-[#4caf50] hover:bg-[#43a047] rounded-lg p-1 shadow-sm transition-colors">
              <Plus size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1">
            {classes.map((c) => (
              <div key={c.id} className="group relative">
                <button
                  onClick={() => onSetActiveClass(c.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold transition-all ${
                    activeClassId === c.id ? 'bg-[#fff3e0] border-l-4 border-orange-500 text-orange-800 shadow-sm' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {c.name}
                </button>
                <button onClick={(e) => { e.stopPropagation(); deleteClass(c.id); }} className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-red-300 hover:text-red-500 transition-opacity p-1">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </aside>

        <main className="flex-1 flex flex-col p-6 overflow-hidden">
          {localClass ? (
            <>
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex-1 min-w-[300px] flex items-center bg-[#212121] rounded-lg overflow-hidden border border-gray-700 shadow-sm">
                  <span className="bg-gray-200 px-4 py-3 text-xs font-black text-gray-600 whitespace-nowrap border-r border-gray-300 uppercase tracking-tighter">Tên Lớp</span>
                  <input type="text" value={localClass.name} onChange={(e) => handleUpdate('name', e.target.value)} className="flex-1 bg-transparent text-white px-4 py-3 outline-none text-sm font-bold" />
                </div>
                <div className="flex items-center gap-2">
                  <button disabled={isSaved} onClick={saveCurrent} className={`px-5 py-3 rounded-lg text-sm font-black flex items-center gap-2 transition-all shadow-sm ${isSaved ? 'bg-gray-200 text-gray-400' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                    <Save size={16} /> {isSaved ? 'ĐÃ LƯU' : 'LƯU LẠI'}
                  </button>
                  <button onClick={downloadOfflineGame} className="bg-[#5c6bc0] hover:bg-[#3f51b5] text-white px-5 py-3 rounded-lg text-sm font-black flex items-center gap-2 shadow-sm transition-colors" title="Tải tệp HTML để chơi khi không có internet">
                    <Download size={16} /> BẢN OFFLINE
                  </button>
                  <button onClick={() => { saveCurrent(); onGoToGame(); }} className="bg-[#f44336] hover:bg-[#d32f2f] text-white px-8 py-3 rounded-lg text-sm font-black shadow-md hover:scale-105 active:scale-95 transition-all">
                    VÀO CHƠI
                  </button>
                </div>
              </div>

              <div className="flex-1 flex gap-4 min-h-0">
                <div className="w-1/4 flex flex-col shadow-sm">
                  <div className="bg-[#283593] text-white px-4 py-2 text-xs font-black flex items-center gap-2 rounded-t-xl uppercase tracking-widest">🪪 Danh sách HS</div>
                  <textarea value={localClass.studentsRaw} onChange={(e) => handleUpdate('studentsRaw', e.target.value)} className="flex-1 bg-[#333333] text-white p-5 outline-none resize-none font-mono text-sm leading-relaxed rounded-b-xl border border-gray-700 scrollbar-thin" placeholder="Mỗi tên 1 dòng..." />
                </div>
                <div className="flex-1 flex flex-col relative shadow-sm">
                  <div className="bg-[#c62828] text-white px-4 py-2 text-xs font-black flex items-center gap-2 rounded-t-xl justify-between uppercase tracking-widest">❓ Câu hỏi & 4 Đáp án</div>
                  <textarea value={localClass.questionsRaw} onChange={(e) => handleUpdate('questionsRaw', e.target.value)} className="flex-1 bg-[#333333] text-white p-6 outline-none resize-none font-mono text-sm leading-relaxed rounded-b-xl border border-gray-700 scrollbar-thin" placeholder="Câu hỏi?\nA. Đáp án 1\nB. Đáp án 2\nC. Đáp án 3\nD. Đáp án 4\n\n(Cách nhau 1 dòng trống)" />
                </div>
                <div className="w-24 flex flex-col shadow-sm">
                  <div className="bg-[#2e7d32] text-white px-4 py-2 text-xs font-black text-center rounded-t-xl uppercase tracking-widest">Đ.ÁN</div>
                  <textarea value={localClass.answersRaw} onChange={(e) => handleUpdate('answersRaw', e.target.value)} className="flex-1 bg-[#333333] text-[#4caf50] p-4 outline-none resize-none font-mono text-lg leading-[2.1rem] text-center rounded-b-xl border border-gray-700 font-black uppercase overflow-hidden" placeholder="A\nB..." />
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-white rounded-2xl border-2 border-dashed border-gray-200">
              <Plus size={48} className="mb-4 opacity-20" />
              <p className="text-lg font-bold">Hãy chọn hoặc tạo một lớp học để bắt đầu</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
