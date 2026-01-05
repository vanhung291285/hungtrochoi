
import React, { useEffect, useState, useRef } from 'react';
import { PlayerImage, GameState } from '../types';

interface GameCanvasProps {
  images: PlayerImage[];
  gameState: GameState;
  winners: PlayerImage[];
}

interface SphereItem {
  id: string;
  url: string;
  phi: number;       // Góc phi (kinh độ)
  theta: number;     // Góc theta (vĩ độ)
  radius: number;    // Bán kính cầu
}

const FireworksDisplay = () => {
  const particles = Array.from({ length: 50 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    color: ['#ff0000', '#ffd700', '#00ff00', '#00fbff', '#ff00ff', '#ffffff'][Math.floor(Math.random() * 6)],
    delay: Math.random() * 2 + 's',
    duration: Math.random() * 2 + 1 + 's',
  }));

  return (
    <div className="absolute inset-0 pointer-events-none z-[60] overflow-hidden">
        <style>{`
            @keyframes firework-burst {
                0% { transform: scale(0); opacity: 0; }
                50% { opacity: 1; }
                100% { transform: scale(4); opacity: 0; }
            }
        `}</style>
        {particles.map(p => (
            <div 
                key={p.id}
                className="absolute w-4 h-4 rounded-full blur-[1px]"
                style={{
                    left: p.left,
                    top: p.top,
                    backgroundColor: p.color,
                    boxShadow: `0 0 20px 5px ${p.color}, 0 0 40px 10px ${p.color}`,
                    animation: `firework-burst ${p.duration} ease-out infinite`,
                    animationDelay: p.delay,
                }}
            />
        ))}
    </div>
  );
};

const SunflowerFrame = ({ 
  url, 
  isWinner = false, 
  isSpinning = false,
  dimmed = false,
  depthScale = 1 
}: { 
  url: string, 
  isWinner?: boolean, 
  isSpinning?: boolean,
  dimmed?: boolean,
  depthScale?: number
}) => {
  // GIỮ ẢNH RÕ NÉT 100% - CHỈ THÊM GLOW VÀNG KHI QUAY
  const spinEffect = isSpinning 
    ? 'border-yellow-400 shadow-[0_0_35px_rgba(250,204,21,0.9)] scale-110 z-40' 
    : 'border-white/90 shadow-2xl';

  return (
    <div className={`
      relative flex items-center justify-center 
      w-28 h-28 md:w-36 md:h-36 lg:w-44 lg:h-44
      bg-gradient-to-br from-[#fff0f3] via-[#FFD1DC] to-[#fff0f3]
      rounded-[2.5rem] p-2.5 md:p-3.5
      border-[5px]
      ${spinEffect}
      ${isWinner ? 'scale-150 z-[100] border-yellow-400 shadow-[0_0_100px_#ffd700] ring-[8px] ring-yellow-400/20' : ''}
      ${dimmed ? 'opacity-5 scale-75 grayscale' : 'opacity-100'}
      transition-all duration-[1000ms] cubic-bezier(0.34, 1.56, 0.64, 1)
    `}
    style={{ transform: `scale(${isWinner ? 1.7 : depthScale})` }}
    >
      
      {/* Trang trí lá cây đẹp mắt */}
      {!dimmed && (
        <>
            {/* Lá trên trái */}
            <div className="absolute -top-6 -left-6 z-20 w-14 h-14 rotate-[-30deg] drop-shadow-lg">
                <svg viewBox="0 0 100 100" fill="#15803d">
                    <path d="M50,100 Q10,70 50,0 Q90,70 50,100" />
                    <path d="M50,100 L50,0" stroke="#14532d" strokeWidth="2" />
                </svg>
            </div>
            {/* Lá dưới phải */}
            <div className="absolute -bottom-6 -right-6 z-20 w-12 h-12 rotate-[150deg] drop-shadow-lg">
                <svg viewBox="0 0 100 100" fill="#22c55e">
                    <path d="M50,100 Q10,70 50,0 Q90,70 50,100" />
                    <path d="M50,100 L50,0" stroke="#166534" strokeWidth="2" />
                </svg>
            </div>
        </>
      )}

      {/* Hoa hướng dương rực rỡ */}
      {!dimmed && (
        <div className="absolute -top-5 -right-5 z-30 w-16 h-16 md:w-20 md:h-20 drop-shadow-[0_8px_20px_rgba(0,0,0,0.4)] transition-transform duration-1000">
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={isSpinning ? 'animate-spin' : ''} style={{ animationDuration: '4s' }}>
                {Array.from({ length: 16 }).map((_, i) => (
                    <path 
                        key={i}
                        d="M50,50 Q60,0 70,50 Q60,100 50,50" 
                        fill="#fbbf24" 
                        stroke="#b45309"
                        strokeWidth="1"
                        transform={`rotate(${i * 22.5}, 50, 50)`}
                    />
                ))}
                <circle cx="50" cy="50" r="18" fill="#451a03" />
                <circle cx="50" cy="50" r="14" fill="#713f12" />
                <circle cx="47" cy="47" r="4" fill="#ffffff" opacity="0.3" />
            </svg>
        </div>
      )}

      {/* Ảnh học sinh - GIỮ NGUYÊN ĐỘ RÕ NÉT */}
      <div className="w-full h-full rounded-full overflow-hidden border-[6px] border-white bg-white shadow-[inset_0_4px_10px_rgba(0,0,0,0.2)] flex items-center justify-center relative">
        <img 
          src={url} 
          alt="Student" 
          className={`w-full h-full object-cover transition-all ${isSpinning ? 'brightness-110 saturate-150' : ''}`}
        />
        {isSpinning && (
            <div className="absolute inset-0 bg-yellow-400/10 mix-blend-screen animate-pulse"></div>
        )}
      </div>

      {/* Tia sáng phát ra từ trung tâm khi là người thắng */}
      {isWinner && (
        <div className="absolute inset-[-50%] z-[-1] animate-[spin_10s_linear_infinite] opacity-50">
             {Array.from({ length: 8 }).map((_, i) => (
                 <div key={i} className="absolute top-1/2 left-1/2 w-full h-1 bg-gradient-to-r from-transparent via-yellow-300 to-transparent -translate-y-1/2 -translate-x-1/2" style={{ transform: `translate(-50%, -50%) rotate(${i * 45}deg)` }}></div>
             ))}
        </div>
      )}
    </div>
  );
};

export const GameCanvas: React.FC<GameCanvasProps> = ({ images, gameState, winners }) => {
  const [sphereItems, setSphereItems] = useState<SphereItem[]>([]);
  const rotationRef = useRef({ x: 0, y: 0 });
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (images.length === 0) return;
    
    const count = images.length;
    const items: SphereItem[] = [];
    const phi = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const theta = phi * i;

      items.push({
        id: images[i].id,
        url: images[i].url,
        phi: Math.acos(y),
        theta: theta,
        radius: 42 
      });
    }
    setSphereItems(items);
  }, [images.length]);

  const updateAnimation = (time: number) => {
    if (startTimeRef.current === 0) startTimeRef.current = time;
    
    // Tốc độ xoay mượt mà nhưng nhanh, không gây mờ ảnh
    const speed = gameState === GameState.SPINNING ? 0.12 : 0.004;
    rotationRef.current.y += speed;
    rotationRef.current.x += speed * 0.25;

    setSphereItems(prev => [...prev]); 
    requestRef.current = requestAnimationFrame(updateAnimation);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(updateAnimation);
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState]);

  const isResult = gameState === GameState.RESULT;
  const isWinner = (id: string) => winners.some(w => w.id === id);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black select-none perspective-[1600px]">
      
      {isResult && <FireworksDisplay />}

      {/* Tiêu đề vàng ánh kim */}
      <div className={`absolute top-14 left-0 right-0 z-[110] text-center pointer-events-none px-4 transition-all duration-1000 ${isResult ? 'translate-y-[-20px] opacity-40 scale-90' : ''}`}>
        <h1 className="text-5xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-400 to-yellow-600 drop-shadow-[0_0_40px_rgba(250,204,21,0.8)] uppercase tracking-[0.05em] italic">
          AI LÀ NGƯỜI ĐƯỢC CHỌN?
        </h1>
        <div className="w-[50%] h-2 bg-gradient-to-r from-transparent via-yellow-400 to-transparent mx-auto mt-8 rounded-full shadow-[0_0_30px_#facc15]"></div>
      </div>

      {/* Vùng hiển thị cầu 3D */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {sphereItems.map((item) => {
          const winnerStatus = isWinner(item.id);
          const isSpinning = gameState === GameState.SPINNING || gameState === GameState.STOPPING;

          const angleY = rotationRef.current.y + item.theta;
          const angleX = rotationRef.current.x + item.phi;

          let x3d = item.radius * Math.sin(item.phi) * Math.cos(angleY);
          let y3d = item.radius * Math.cos(item.phi);
          let z3d = item.radius * Math.sin(item.phi) * Math.sin(angleY);

          const cosX = Math.cos(rotationRef.current.x);
          const sinX = Math.sin(rotationRef.current.x);
          const yTemp = y3d;
          const zTemp = z3d;
          y3d = yTemp * cosX - zTemp * sinX;
          z3d = yTemp * sinX + zTemp * cosX;

          const depthScale = 1 + (z3d / item.radius) * 0.55;
          const opacity = 0.25 + ((z3d + item.radius) / (2 * item.radius)) * 0.75;

          let finalX = 50 + x3d;
          let finalY = 55 + y3d;
          let finalOpacity = opacity;
          let finalZIndex = Math.floor(z3d + 500);

          if (isResult) {
            if (winnerStatus) {
              finalX = 50;
              finalY = 55;
              finalOpacity = 1;
              finalZIndex = 2000;
            } else {
              finalOpacity = 0.03;
              finalZIndex = 1;
            }
          }

          return (
            <div
              key={item.id}
              className={`absolute transition-all ${isResult ? 'duration-[1500ms]' : 'duration-0'} ease-out pointer-events-auto`}
              style={{
                left: `${finalX}%`,
                top: `${finalY}%`,
                transform: `translate(-50%, -50%)`,
                zIndex: finalZIndex,
                opacity: finalOpacity
              }}
            >
              <SunflowerFrame 
                url={item.url} 
                isSpinning={isSpinning}
                isWinner={winnerStatus && isResult}
                dimmed={isResult && !winnerStatus}
                depthScale={isResult && winnerStatus ? 1.8 : depthScale}
              />
              
              {isResult && winnerStatus && (
                <div className="absolute -bottom-28 left-1/2 -translate-x-1/2 whitespace-nowrap animate-[bounce_1.5s_infinite] z-[210]">
                    <div className="bg-gradient-to-r from-yellow-700 via-yellow-400 to-yellow-700 text-black px-16 py-5 rounded-[3rem] font-black text-4xl uppercase tracking-[0.2em] border-[6px] border-white shadow-[0_0_80px_rgba(250,204,21,1)]">
                        CHIẾN THẮNG!
                    </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Hiệu ứng tia sáng rực rỡ khi quay */}
      {gameState === GameState.SPINNING && (
        <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden">
             <div className="w-[150vw] h-[150vw] bg-[radial-gradient(circle,_rgba(250,204,21,0.15)_0%,_transparent_70%)] animate-pulse"></div>
        </div>
      )}

      {/* Cánh hoa và lá bay lơ lửng trong không gian */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 25 }).map((_, i) => (
           <div 
            key={i} 
            className="absolute animate-[spin_5s_linear_infinite]"
            style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${10 + Math.random() * 20}px`,
                height: `${10 + Math.random() * 20}px`,
                opacity: 0.15,
                animationDuration: `${5 + Math.random() * 10}s`,
                animationDelay: `${Math.random() * 5}s`
            }}
           >
               <svg viewBox="0 0 100 100" fill={i % 2 === 0 ? "#fbbf24" : "#22c55e"}>
                   <path d="M50,100 Q10,70 50,0 Q90,70 50,100" />
               </svg>
           </div>
        ))}
      </div>
      
      <style>{`
        @keyframes floating-petal {
            0% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(180deg); }
            100% { transform: translateY(0) rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
