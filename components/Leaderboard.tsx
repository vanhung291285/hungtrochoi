import React from 'react';
import { Trophy, Medal } from 'lucide-react';
import { LeaderboardEntry } from '../types';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ entries }) => {
  if (entries.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-20 w-64 bg-black/60 backdrop-blur-md border border-yellow-500/30 rounded-2xl overflow-hidden shadow-[0_0_20px_rgba(234,179,8,0.2)] animate-in slide-in-from-right duration-500">
      
      {/* Header */}
      <div className="bg-yellow-600/20 p-3 border-b border-yellow-500/30 flex items-center gap-2">
        <Trophy className="text-yellow-400" size={20} />
        <h3 className="font-bold text-yellow-100 text-sm uppercase tracking-wider">Bảng Vinh Danh</h3>
      </div>

      {/* List */}
      <div className="p-2 space-y-2">
        {entries.map((entry, index) => (
          <div 
            key={`${entry.id}-${entry.timestamp}`}
            className="flex items-center gap-3 bg-gray-900/80 p-2 rounded-xl border border-gray-700 relative overflow-hidden group"
          >
            {/* Rank Number */}
            <div className="absolute -left-1 -top-1 w-6 h-6 bg-gray-800 text-gray-500 rounded-br-lg flex items-center justify-center text-[10px] font-bold z-10">
                #{index + 1}
            </div>

            {/* Avatar */}
            <div className="relative w-10 h-10 rounded-full border border-yellow-500/50 p-0.5 ml-2">
                <img 
                    src={entry.url} 
                    alt="Winner" 
                    className="w-full h-full rounded-full object-cover"
                />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-medium truncate">Người chơi {entry.id.slice(0,4)}</p>
                <div className="flex items-center gap-1 text-yellow-400 text-xs font-bold">
                    <Medal size={12} />
                    <span>+{entry.score} điểm</span>
                </div>
            </div>

            {/* Shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer pointer-events-none"></div>
          </div>
        ))}
      </div>
    </div>
  );
};