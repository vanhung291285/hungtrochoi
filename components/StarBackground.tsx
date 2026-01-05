import React, { useEffect, useState, useRef } from 'react';

// Không cần props trigger nữa vì nó chạy liên tục
interface StarBackgroundProps {}

interface Star {
  id: number;
  top: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
}

interface Meteor {
  id: number;
  top: number;
  left: number;
  size: number;
  duration: number;
  color: string; // Thêm màu sắc
}

const METEOR_COLORS = [
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#ffffff', // White
];

export const StarBackground: React.FC<StarBackgroundProps> = () => {
  const [stars, setStars] = useState<Star[]>([]);
  const [meteors, setMeteors] = useState<Meteor[]>([]);
  
  // Dùng Ref để quản lý ID cho meteors tránh closure stale state
  const meteorIdCounter = useRef(0);

  // 1. Init static stars (Nền sao lấp lánh)
  useEffect(() => {
    const newStars: Star[] = [];
    for (let i = 0; i < 150; i++) {
      newStars.push({
        id: i,
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 3 + 1,
        duration: Math.random() * 3 + 2,
        delay: Math.random() * 5,
      });
    }
    setStars(newStars);
  }, []);

  // 2. Continuous Meteor Shower Logic (Sao băng liên tục)
  useEffect(() => {
    const spawnMeteor = () => {
      const id = meteorIdCounter.current++;
      const duration = Math.random() * 1.5 + 1; // 1s - 2.5s
      
      const newMeteor: Meteor = {
        id: id,
        // Xuất phát từ vùng trên cao hoặc bên phải màn hình
        top: Math.random() * -30 - 10, // -10% đến -40% (trên mép trên)
        left: Math.random() * 150 - 25, // -25% đến 125% (trải rộng chiều ngang)
        size: Math.random() * 100 + 200, // Độ dài đuôi
        duration: duration,
        color: METEOR_COLORS[Math.floor(Math.random() * METEOR_COLORS.length)]
      };

      setMeteors(prev => [...prev, newMeteor]);

      // Tự động xóa sao băng sau khi bay xong để giải phóng bộ nhớ
      setTimeout(() => {
        setMeteors(prev => prev.filter(m => m.id !== id));
      }, duration * 1000);
    };

    // Tạo sao băng mới mỗi 300ms - 800ms ngẫu nhiên
    const loop = () => {
        spawnMeteor();
        const nextTime = Math.random() * 500 + 300;
        timeoutRef.current = setTimeout(loop, nextTime);
    };

    const timeoutRef = { current: setTimeout(loop, 500) };

    return () => clearTimeout(timeoutRef.current);
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black">
      <style>{`
        @keyframes meteor-fall {
            0% {
                transform: rotate(215deg) translateX(0);
                opacity: 1;
            }
            70% {
                opacity: 1;
            }
            100% {
                transform: rotate(215deg) translateX(-180vh); /* Bay xa hơn */
                opacity: 0;
            }
        }
      `}</style>

      {/* Static Stars */}
      {stars.map((star) => (
        <div
          key={star.id}
          className="star"
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDuration: `${star.duration}s`,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}

      {/* Meteors */}
      {meteors.map((meteor) => (
          <div
            key={meteor.id}
            className="absolute h-0.5 rounded-full"
            style={{
                top: `${meteor.top}%`,
                left: `${meteor.left}%`,
                width: `${meteor.size}px`,
                // Gradient động theo màu đã chọn
                background: `linear-gradient(90deg, ${meteor.color}, transparent)`,
                // Shadow phát sáng theo màu
                boxShadow: `0 0 10px 1px ${meteor.color}`,
                transform: 'rotate(215deg)',
                animation: `meteor-fall ${meteor.duration}s linear forwards`,
            }}
          >
            {/* Glowing Head (Đầu sao băng) */}
            <div 
                className="absolute top-1/2 left-0 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white"
                style={{
                    boxShadow: `0 0 15px 4px ${meteor.color}`
                }}
            ></div>
          </div>
      ))}

      {/* Vignette effect */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent to-black opacity-60"></div>
    </div>
  );
};