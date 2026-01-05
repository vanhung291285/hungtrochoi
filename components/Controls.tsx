import React, { useState, useEffect } from 'react';
import { Play, Square, RefreshCw, Users, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';
import { GameState } from '../types';

interface ControlsProps {
  gameState: GameState;
  winnerCount: number;
  maxWinners: number;
  setWinnerCount: (n: number) => void;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  muted: boolean;
  toggleMute: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  gameState,
  winnerCount,
  maxWinners,
  setWinnerCount,
  onStart,
  onStop,
  onReset,
  muted,
  toggleMute
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Lắng nghe sự kiện thay đổi trạng thái fullscreen (để cập nhật icon khi bấm ESC)
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Lỗi fullscreen:", err);
    }
  };

  // Determine if Start button should be active (Idle or showing Result)
  const canStart = gameState === GameState.IDLE || gameState === GameState.RESULT;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-30 bg-black/60 backdrop-blur-lg border border-yellow-500/30 rounded-full px-8 py-4 shadow-2xl flex items-center gap-6">
      
      {/* Start Button */}
      <button
        onClick={onStart}
        disabled={!canStart}
        className={`
            px-6 py-2 rounded-full font-bold text-black shadow-lg transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2
            ${canStart
                ? 'bg-yellow-400 hover:bg-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.5)]' 
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'}
        `}
      >
        <Play size={18} fill="currentColor" />
        {gameState === GameState.RESULT ? 'Quay tiếp' : 'Bắt đầu'}
      </button>

      {/* Stop Button */}
      <button
        onClick={onStop}
        disabled={gameState !== GameState.SPINNING}
        className={`
            px-6 py-2 rounded-full font-bold text-black shadow-lg transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2
            ${gameState === GameState.SPINNING 
                ? 'bg-yellow-600 hover:bg-yellow-500 text-white shadow-[0_0_15px_rgba(202,138,4,0.5)]' 
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'}
        `}
      >
        <Square size={18} fill="currentColor" />
        Dừng lại
      </button>

      {/* Count Slider */}
      <div className="flex flex-col items-center w-40">
        <label className="text-yellow-400 text-xs font-bold mb-1 flex items-center gap-1">
            <Users size={12} />
            Chọn số: <span className="text-white text-base">{winnerCount}</span>
        </label>
        <input 
            type="range" 
            min="1" 
            max={Math.max(1, maxWinners)} 
            value={winnerCount}
            onChange={(e) => setWinnerCount(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
            disabled={gameState !== GameState.IDLE && gameState !== GameState.RESULT}
        />
      </div>

      {/* Reset Button */}
      <button
        onClick={onReset}
        className="px-4 py-2 rounded-full font-bold text-black bg-white hover:bg-gray-200 shadow-lg transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
        title="Làm mới vòng quay"
      >
        <RefreshCw size={18} />
      </button>

      {/* Fullscreen Button */}
      <button
        onClick={toggleFullscreen}
        className="px-4 py-2 rounded-full font-bold text-black bg-blue-100 hover:bg-blue-200 shadow-lg transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
        title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
      >
        {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
      </button>

      {/* Mute Button */}
      <button
        onClick={toggleMute}
        className={`
            p-3 rounded-full font-bold shadow-lg transition-all transform hover:scale-105 active:scale-95
            ${muted ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}
        `}
        title={muted ? "Bật âm thanh" : "Tắt âm thanh"}
      >
        {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>

    </div>
  );
};