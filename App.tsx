
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PlayerImage, GameState, Question, LeaderboardEntry } from './types';
import { StarBackground } from './components/StarBackground';
import { Sidebar } from './components/Sidebar';
import { GameCanvas } from './components/GameCanvas';
import { Controls } from './components/Controls';
import { QuestionModal } from './components/QuestionModal';
import { GameQuizModal } from './components/GameQuizModal';
import { Leaderboard } from './components/Leaderboard';
import { LoginScreen } from './components/LoginScreen';
import { Menu } from 'lucide-react';
import { useGameAudio } from './hooks/useGameAudio';

/**
 * Main application component that coordinates game state, UI, and audio.
 */
const App: React.FC = () => {
  // --- Auth State ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');

  // --- State ---
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [gameQuizOpen, setGameQuizOpen] = useState(false);
  const [currentQuizQuestion, setCurrentQuizQuestion] = useState<Question | null>(null);

  const [poolImages, setPoolImages] = useState<PlayerImage[]>([]);
  const [activeImages, setActiveImages] = useState<PlayerImage[]>([]); 
  const [questions, setQuestions] = useState<Question[]>([]);
  const [gameState, setGameState] = useState<GameState>(GameState.IDLE);
  const [winnerCount, setWinnerCount] = useState(1);
  const [winners, setWinners] = useState<PlayerImage[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  // --- Audio ---
  const { muted, toggleMute, playBg, startSpin, stopSpin, playWin, playCorrect, playIncorrect, setBgMusic } = useGameAudio();

  // --- Effects ---
  useEffect(() => {
    if (isLoggedIn) {
      playBg();
    }
  }, [isLoggedIn, playBg]);

  // --- Handlers ---
  const handleLogin = (username: string) => {
    setCurrentUser(username);
    setIsLoggedIn(true);
  };

  const handleAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newImages: PlayerImage[] = (Array.from(files) as File[]).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      url: URL.createObjectURL(file)
    }));
    setPoolImages(prev => [...prev, ...newImages]);
  };

  const handleRemoveImage = (id: string) => {
    setPoolImages(prev => prev.filter(img => img.id !== id));
  };

  const handleCreateList = () => {
    if (poolImages.length < 1) {
      alert("Cần ít nhất 1 ảnh để bắt đầu!");
      return;
    }
    setActiveImages([...poolImages]);
    setSidebarOpen(false);
  };

  const handleStart = useCallback(() => {
    const list = activeImages.length > 0 ? activeImages : poolImages;
    if (list.length < 1) return;
    
    setWinners([]);
    setGameState(GameState.SPINNING);
    startSpin();
  }, [activeImages, poolImages, startSpin]);

  const prepareShuffledQuestion = (q: Question): Question => {
    const optionsWithStatus = q.options.map((opt, index) => ({
      text: opt,
      isCorrect: index === q.correctIndex
    }));

    for (let i = optionsWithStatus.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [optionsWithStatus[i], optionsWithStatus[j]] = [optionsWithStatus[j], optionsWithStatus[i]];
    }

    return {
      ...q,
      options: optionsWithStatus.map(o => o.text),
      correctIndex: optionsWithStatus.findIndex(o => o.isCorrect)
    };
  };

  const handleStop = useCallback(() => {
    if (gameState !== GameState.SPINNING) return;
    setGameState(GameState.STOPPING);
    stopSpin();
    
    setTimeout(() => {
      const list = activeImages.length > 0 ? activeImages : poolImages;
      const shuffled = [...list].sort(() => 0.5 - Math.random());
      const selectedWinners = shuffled.slice(0, Math.min(winnerCount, list.length));
      
      setWinners(selectedWinners);
      setGameState(GameState.RESULT);

      if (questions.length > 0) {
        const randomQ = questions[Math.floor(Math.random() * questions.length)];
        const shuffledQ = prepareShuffledQuestion(randomQ);
        setCurrentQuizQuestion(shuffledQ);
        // Delay open quiz for dramatic winner reveal
        setTimeout(() => setGameQuizOpen(true), 1500);
      } else {
        playWin();
        const newEntries: LeaderboardEntry[] = selectedWinners.map(w => ({
          ...w,
          score: 10,
          timestamp: Date.now()
        }));
        setLeaderboard(prev => [...newEntries, ...prev].slice(0, 10));
      }
    }, 2000);
  }, [activeImages, poolImages, gameState, stopSpin, questions, winnerCount, playWin]);

  const handleReset = () => {
    setGameState(GameState.IDLE);
    setWinners([]);
    setActiveImages([...poolImages]);
  };

  const handleQuizClose = (isCorrect: boolean) => {
    setGameQuizOpen(false);
    
    // Create entries for leaderboard based on performance
    const turnScore = isCorrect ? 10 : 0;
    
    if (isCorrect) {
      if (currentQuizQuestion) {
        const questionIdToRemove = currentQuizQuestion.id;
        setQuestions(prevQuestions => prevQuestions.filter(q => q.id !== questionIdToRemove));
      }
      playWin();
    } else {
      // Small delay for playIncorrect to be heard before resetting state
    }

    const newEntries: LeaderboardEntry[] = winners.map(w => ({
      ...w,
      score: turnScore,
      timestamp: Date.now()
    }));
    
    // Only show leaderboard if they got points? 
    // Usually "bị 0 điểm" means we record the attempt but no reward.
    setLeaderboard(prev => [...newEntries, ...prev].slice(0, 10));
    
    setGameState(GameState.IDLE);
    setWinners([]);
    setCurrentQuizQuestion(null);
  };

  const handleUploadMusic = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBgMusic(URL.createObjectURL(file));
    }
  };

  const handleExportData = () => {
    const data = { poolImages, questions };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `game-data-${Date.now()}.json`;
    a.click();
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.poolImages) setPoolImages(data.poolImages);
        if (data.questions) setQuestions(data.questions);
        alert("Dữ liệu đã được nhập thành công!");
      } catch (err) {
        alert("Lỗi khi nhập dữ liệu! Vui lòng kiểm tra định dạng file.");
      }
    };
    reader.readAsText(file);
  };

  const handleExportHTML = () => {
    alert("Tính năng Xuất HTML Offline hiện chưa khả dụng.");
  };

  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none font-sans">
      <StarBackground />
      
      <div className="absolute top-4 left-4 z-30 flex gap-2">
        <button 
          onClick={() => setSidebarOpen(true)}
          className="p-3 bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400 border border-yellow-500/30 rounded-xl shadow-lg transition-all transform hover:scale-105 backdrop-blur-md"
          title="Mở cài đặt"
        >
          <Menu size={24} />
        </button>
      </div>

      <Sidebar 
        isOpen={sidebarOpen}
        images={poolImages}
        onAddImages={handleAddImages}
        onRemoveImage={handleRemoveImage}
        onCreateList={handleCreateList}
        toggleSidebar={() => setSidebarOpen(false)}
        onOpenQuestions={() => setQuestionModalOpen(true)}
        onUploadMusic={handleUploadMusic}
        onExportData={handleExportData}
        onImportData={handleImportData}
        onExportHTML={handleExportHTML}
      />

      <Leaderboard entries={leaderboard} />

      <main className="absolute inset-0 z-10">
        <GameCanvas 
          images={activeImages.length > 0 ? activeImages : poolImages} 
          gameState={gameState} 
          winners={winners} 
        />
      </main>

      <Controls 
        gameState={gameState}
        winnerCount={winnerCount}
        maxWinners={activeImages.length || poolImages.length}
        setWinnerCount={setWinnerCount}
        onStart={handleStart}
        onStop={handleStop}
        onReset={handleReset}
        muted={muted}
        toggleMute={toggleMute}
      />

      <QuestionModal 
        isOpen={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
        questions={questions}
        setQuestions={setQuestions}
      />

      <GameQuizModal 
        isOpen={gameQuizOpen}
        question={currentQuizQuestion}
        onClose={handleQuizClose}
        playCorrect={playCorrect}
        playIncorrect={playIncorrect}
      />
      
      <div className="fixed bottom-4 left-4 z-30 text-white/30 text-[10px] pointer-events-none">
        GV: {currentUser} | {poolImages.length} HS | {questions.length} Câu hỏi
      </div>
    </div>
  );
};

export default App;
