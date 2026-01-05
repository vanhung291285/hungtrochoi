
import React, { useState, useEffect } from 'react';
import { Question } from '../types';
import { CheckCircle2, XCircle } from 'lucide-react';
import { MathText } from './MathText';

interface GameQuizModalProps {
  isOpen: boolean;
  question: Question | null;
  onClose: (isCorrect: boolean) => void;
  playCorrect: () => void;
  playIncorrect: () => void;
}

const QUIZ_DURATION = 30;

const CircularTimer = ({ timeLeft, maxTime }: { timeLeft: number, maxTime: number }) => {
    const radius = 35;
    const stroke = 5;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (timeLeft / maxTime) * circumference;

    let color = '#22c55e';
    if (timeLeft <= 10) color = '#eab308';
    if (timeLeft <= 5) color = '#ef4444';

    return (
        <div className="relative flex items-center justify-center select-none">
             {timeLeft <= 5 && (
                 <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-30"></div>
             )}
             
             <svg
                height={radius * 2}
                width={radius * 2}
                className="-rotate-90 transform drop-shadow-2xl"
            >
                <circle
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth={stroke}
                    fill="rgba(0,0,0,0.6)"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
                <circle
                    stroke={color}
                    fill="transparent"
                    strokeWidth={stroke}
                    strokeDasharray={circumference + ' ' + circumference}
                    style={{ strokeDashoffset, transition: 'stroke-dashoffset 1s linear, stroke 0.5s' }}
                    strokeLinecap="round"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
            </svg>
            <div className={`absolute text-white font-black text-2xl drop-shadow-md tabular-nums ${timeLeft <= 5 ? 'scale-110 text-red-100' : ''} transition-all`}>
                 {timeLeft}
            </div>
        </div>
    );
};

const Fireworks = () => {
  const particles = Array.from({ length: 50 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    color: ['#ef4444', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'][Math.floor(Math.random() * 6)],
    delay: Math.random() * 0.5 + 's',
    duration: Math.random() * 1 + 1 + 's',
    scale: Math.random() * 0.5 + 0.5,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
        <style>{`
            @keyframes firework-drop {
                0% { transform: translateY(-10vh) scale(0); opacity: 0; }
                10% { opacity: 1; transform: translateY(0) scale(1); }
                100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
            }
        `}</style>
        {particles.map(p => (
            <div 
                key={p.id}
                className="absolute w-3 h-3 rounded-full"
                style={{
                    left: p.left,
                    top: '-20px',
                    backgroundColor: p.color,
                    boxShadow: `0 0 10px ${p.color}, 0 0 20px ${p.color}`,
                    animation: `firework-drop ${p.duration} ease-out forwards`,
                    animationDelay: p.delay,
                    transform: `scale(${p.scale})`
                }}
            />
        ))}
    </div>
  );
};

const SadFace = ({ isTimeout }: { isTimeout?: boolean }) => {
    return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50 animate-in fade-in zoom-in duration-300">
             <style>{`
                @keyframes sad-shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-10px) rotate(-5deg); }
                    75% { transform: translateX(10px) rotate(5deg); }
                }
            `}</style>
            <div 
                className="text-[150px] md:text-[200px] leading-none drop-shadow-2xl grayscale opacity-80"
                style={{ animation: 'sad-shake 0.5s ease-in-out infinite' }}
            >
                {isTimeout ? '⏰' : '😢'}
            </div>
            <div className="absolute top-2/3 text-white font-bold text-3xl md:text-5xl uppercase drop-shadow-md animate-pulse">
                {isTimeout ? 'Hết giờ rồi!' : 'Sai mất rồi!'}
            </div>
        </div>
    );
};

export const GameQuizModal: React.FC<GameQuizModalProps> = ({
  isOpen,
  question,
  onClose,
  playCorrect,
  playIncorrect
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION); 
  const [isTimeout, setIsTimeout] = useState(false);

  useEffect(() => {
    if (isOpen) {
        setSelectedIdx(null);
        setIsCorrect(null);
        setTimeLeft(QUIZ_DURATION);
        setIsTimeout(false);
    }
  }, [isOpen, question]);

  useEffect(() => {
    if (!isOpen || selectedIdx !== null) return;
    if (timeLeft <= 0) {
        handleTimeout();
        return;
    }
    const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, timeLeft, selectedIdx]);

  if (!isOpen || !question) return null;

  const handleTimeout = () => {
      setSelectedIdx(-1);
      setIsCorrect(false);
      setIsTimeout(true);
      playIncorrect();
  };

  const handleAnswer = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    const correct = idx === question.correctIndex;
    setIsCorrect(correct);
    if (correct) playCorrect();
    else playIncorrect();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black font-sans flex flex-col overflow-hidden animate-in fade-in duration-300">
      
      {isCorrect === true && <Fireworks />}
      {isCorrect === false && <SadFace isTimeout={isTimeout} />}

      <div className="relative h-[35vh] w-full bg-[#0a0a12] border-b-4 border-yellow-600 box-border flex flex-col items-center justify-center p-4 shadow-2xl z-10">
        
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black pointer-events-none"></div>
        <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent opacity-50"></div>
        
        {selectedIdx === null && (
            <div className="absolute top-4 right-4 z-50">
                <CircularTimer timeLeft={timeLeft} maxTime={QUIZ_DURATION} />
            </div>
        )}

        <div className="relative z-10 mb-2 flex items-center gap-3">
             <div className="bg-yellow-600 text-black font-black px-4 py-1 rounded text-xs md:text-sm uppercase tracking-widest shadow-[0_0_15px_rgba(202,138,4,0.6)]">
                 Câu hỏi
             </div>
        </div>

        {/* Cố định layout câu hỏi để không nhảy khi render */}
        <div className="relative z-10 w-full max-w-6xl text-center px-16 min-h-[120px] flex items-center justify-center overflow-hidden">
            <div className="text-white font-bold leading-snug drop-shadow-lg" style={{ textShadow: "0 4px 8px rgba(0,0,0,0.8)" }}>
                <div className={`${question.text.length > 100 ? 'text-xl md:text-2xl' : 'text-2xl md:text-4xl lg:text-5xl'}`}>
                    <MathText text={question.text} />
                </div>
            </div>
        </div>
      </div>

      <div className="relative h-[65vh] w-full bg-[#11111a] p-2 md:p-6 flex flex-col">
        <div className="flex-1 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-16">
            {question.options.map((option, idx) => {
                let containerClass = "bg-[#1f1f2e] border-l-4 border-gray-600 text-gray-300 hover:bg-[#2a2a3d] hover:border-yellow-400";
                let letterClass = "bg-gray-700 text-gray-400";
                
                if (selectedIdx !== null) {
                    if (idx === question.correctIndex) {
                        containerClass = "bg-green-900/90 border-l-8 border-green-400 text-white shadow-[0_0_25px_rgba(34,197,94,0.4)] scale-[1.01] z-10";
                        letterClass = "bg-green-600 text-white";
                    } else if (idx === selectedIdx && !isCorrect) {
                        containerClass = "bg-red-900/60 border-l-4 border-red-500 text-gray-300 opacity-80";
                        letterClass = "bg-red-800 text-red-200";
                    } else {
                        containerClass = "bg-[#111] border-l-2 border-gray-800 text-gray-600 opacity-30 grayscale";
                        letterClass = "bg-gray-800 text-gray-600";
                    }
                }

                return (
                    <button
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        disabled={selectedIdx !== null}
                        className={`
                            group relative w-full h-full rounded-r-xl transition-all duration-200
                            flex items-center gap-3 p-3 md:p-5 text-left shadow-lg
                            ${containerClass}
                        `}
                    >
                        <div className={`
                            w-10 h-10 md:w-14 md:h-14 shrink-0 rounded-lg flex items-center justify-center font-black text-lg md:text-2xl shadow-inner transition-colors
                            ${letterClass}
                        `}>
                            {String.fromCharCode(65 + idx)}
                        </div>

                        <div className="flex-1 text-base md:text-xl lg:text-2xl font-medium max-h-full overflow-y-auto custom-scrollbar pr-1">
                            <MathText text={option} />
                        </div>

                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {selectedIdx !== null && idx === question.correctIndex && (
                                <CheckCircle2 className="text-green-400 drop-shadow-[0_0_10px_rgba(34,197,94,0.8)] animate-in zoom-in duration-300" size={32} />
                            )}
                            {selectedIdx !== null && idx === selectedIdx && !isCorrect && (
                                <XCircle className="text-red-500 animate-in zoom-in duration-300" size={32} />
                            )}
                        </div>
                    </button>
                );
            })}
        </div>

        <div className="absolute bottom-6 left-0 w-full flex justify-center pointer-events-none z-20">
            {selectedIdx !== null && (
                <button 
                    onClick={() => onClose(isCorrect === true)}
                    className={`
                        pointer-events-auto font-black py-4 px-12 rounded-full text-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] 
                        animate-in zoom-in duration-300 hover:scale-105 transition-transform flex items-center gap-2
                        ${isCorrect 
                            ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white border-2 border-green-300'
                            : 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white border-2 border-gray-400'
                        }
                    `}
                >
                    {isCorrect ? 'TIẾP TỤC ➔' : 'ĐÓNG CỬA SỔ'}
                </button>
            )}
        </div>

      </div>
    </div>
  );
};
