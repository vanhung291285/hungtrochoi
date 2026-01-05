import React, { useState } from 'react';
import { Lock, User, Key, LogIn, Sparkles } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (username: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim()) {
      setError('Vui lòng nhập tên đăng nhập');
      return;
    }
    
    setIsLoading(true);

    // Simulate network delay for effect
    setTimeout(() => {
        if (password === 'Hung1234567890@') {
            onLogin(username);
        } else {
            setError('Mật khẩu không chính xác (Gợi ý: Key mặc định)');
            setIsLoading(false);
        }
    }, 800);
  };

  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center p-4">
      <div className="relative w-full max-w-md">
        {/* Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-yellow-600 to-purple-600 rounded-2xl blur opacity-30 animate-pulse"></div>
        
        <div className="relative bg-[#0f0f13] border border-gray-800 rounded-2xl p-8 shadow-2xl overflow-hidden">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-yellow-500/20 to-purple-500/20 border border-yellow-500/30 mb-4 shadow-[0_0_20px_rgba(234,179,8,0.2)]">
                <Lock className="text-yellow-400 drop-shadow-lg" size={32} />
            </div>
            <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-600 tracking-wider uppercase mb-2">
                Hệ Thống
            </h1>
            <p className="text-gray-400 text-sm flex items-center justify-center gap-2">
                <Sparkles size={14} className="text-yellow-500" />
                Đăng nhập để tiếp tục
                <Sparkles size={14} className="text-yellow-500" />
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Tên đăng nhập</label>
                <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-yellow-400 transition-colors">
                        <User size={20} />
                    </div>
                    <input 
                        type="text" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-black/40 border border-gray-700 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-gray-600 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all font-medium"
                        placeholder="Nhập tên giáo viên..."
                        autoFocus
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Mật khẩu bảo mật</label>
                <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-yellow-400 transition-colors">
                        <Key size={20} />
                    </div>
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-black/40 border border-gray-700 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-gray-600 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all font-medium"
                        placeholder="••••••••••••"
                    />
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-200 text-sm py-3 px-4 rounded-lg text-center animate-in fade-in slide-in-from-top-2 flex items-center justify-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
                    {error}
                </div>
            )}

            <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-black font-black py-4 rounded-xl shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
                {isLoading ? (
                    <>
                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                        <span>Đang xác thực...</span>
                    </>
                ) : (
                    <>
                        <LogIn size={20} />
                        <span>TRUY CẬP NGAY</span>
                    </>
                )}
            </button>
          </form>

        </div>
        <div className="text-center mt-8 text-gray-500 text-[10px] space-y-1">
            <p>Game được phát triển Mr: Vũ Văn Hùng</p>
            <p>SĐT: 0984246993 • Đơn vị: Trường PTDTBT TH va THCS Suối Lư</p>
        </div>
      </div>
    </div>
  );
};