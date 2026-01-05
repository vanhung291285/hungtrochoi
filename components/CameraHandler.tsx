import React, { useEffect, useRef, useState } from 'react';
import { Hand, Camera, CameraOff, MoveUp, Zap } from 'lucide-react';

interface CameraHandlerProps {
  onHandStateChange: (isRaised: boolean) => void;
  active: boolean;
}

export const CameraHandler: React.FC<CameraHandlerProps> = ({ onHandStateChange, active }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [motionLevel, setMotionLevel] = useState(0);
  const [isDetected, setIsDetected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ngưỡng nhạy cảm (Điều chỉnh tùy môi trường ánh sáng)
  const MOTION_THRESHOLD = 15; 
  const DETECTION_ZONE_HEIGHT = 0.4; // 40% phần trên của camera

  useEffect(() => {
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 160, height: 120, frameRate: 30 } 
        });
        setStream(mediaStream);
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
      } catch (err) {
        setError("Không thể truy cập camera");
        console.error(err);
      }
    }
    if (active) startCamera();
    else stopCamera();

    return () => stopCamera();
  }, [active]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  useEffect(() => {
    if (!active || !stream) return;

    let animationId: number;
    
    const processFrame = () => {
      if (!videoRef.current || !canvasRef.current) return;
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      canvas.width = 80; // Giảm độ phân giải để xử lý cực nhanh
      canvas.height = 60;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = frame.data;
      
      if (prevFrameRef.current) {
        let diffCount = 0;
        const prevData = prevFrameRef.current;
        const zonePixels = canvas.width * (canvas.height * DETECTION_ZONE_HEIGHT);
        
        // Chỉ quét phần DETECTION_ZONE_HEIGHT phía trên của khung hình
        for (let i = 0; i < zonePixels * 4; i += 4) {
          const rDiff = Math.abs(data[i] - prevData[i]);
          const gDiff = Math.abs(data[i+1] - prevData[i+1]);
          const bDiff = Math.abs(data[i+2] - prevData[i+2]);
          
          if (rDiff + gDiff + bDiff > 80) { // Ngưỡng thay đổi màu sắc của 1 pixel
            diffCount++;
          }
        }
        
        const currentMotion = (diffCount / zonePixels) * 100;
        setMotionLevel(currentMotion);

        const detected = currentMotion > MOTION_THRESHOLD;
        if (detected !== isDetected) {
          setIsDetected(detected);
          onHandStateChange(detected);
        }
      }
      
      prevFrameRef.current = new Uint8ClampedArray(data);
      animationId = requestAnimationFrame(processFrame);
    };

    animationId = requestAnimationFrame(processFrame);
    return () => cancelAnimationFrame(animationId);
  }, [active, stream, isDetected, onHandStateChange]);

  if (!active) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2">
      <div className="relative w-32 h-24 md:w-48 md:h-36 bg-black rounded-2xl border-2 border-yellow-500/50 overflow-hidden shadow-[0_0_30px_rgba(234,179,8,0.4)] transition-all">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          className="w-full h-full object-cover scale-x-[-1]" // Mirror effect
        />
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Detection Zone Indicator */}
        <div 
          className="absolute top-0 left-0 right-0 border-b border-dashed border-yellow-400/50 bg-yellow-400/5 pointer-events-none"
          style={{ height: `${DETECTION_ZONE_HEIGHT * 100}%` }}
        >
            <div className="absolute bottom-1 left-2 text-[8px] text-yellow-400/50 font-bold uppercase tracking-tighter">
                Vùng nhận diện
            </div>
        </div>

        {/* UI Overlay */}
        <div className="absolute inset-0 pointer-events-none border-4 border-transparent flex flex-col items-center justify-center">
            {isDetected && (
                <div className="bg-green-500/80 p-2 rounded-full animate-ping shadow-[0_0_20px_#22c55e]">
                    <Zap size={24} className="text-white fill-white" />
                </div>
            )}
        </div>

        {/* Status bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm px-2 py-1 flex items-center justify-between">
            <div className="flex items-center gap-1">
                <div className={`w-1.5 h-1.5 rounded-full ${isDetected ? 'bg-green-500 animate-pulse' : 'bg-yellow-500 opacity-50'}`} />
                <span className={`text-[9px] font-bold ${isDetected ? 'text-green-400' : 'text-gray-400'}`}>
                    {isDetected ? 'ĐÃ NHẬN DIỆN' : 'CHỜ TÍN HIỆU'}
                </span>
            </div>
            {/* Motion Meter */}
            <div className="w-12 h-1 bg-gray-800 rounded-full overflow-hidden">
                <div 
                    className={`h-full transition-all duration-100 ${isDetected ? 'bg-green-500' : 'bg-yellow-500'}`}
                    style={{ width: `${Math.min(100, (motionLevel / MOTION_THRESHOLD) * 100)}%` }}
                />
            </div>
        </div>

        {error && (
          <div className="absolute inset-0 bg-red-950/90 flex flex-col items-center justify-center text-center p-2 z-50">
            <CameraOff className="text-red-400 mb-1" size={20} />
            <p className="text-[9px] text-red-200 leading-tight">{error}</p>
          </div>
        )}
      </div>
      
      {/* Hướng dẫn nhỏ */}
      <div className={`px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-full text-[10px] text-yellow-400/80 font-medium backdrop-blur-md transition-opacity duration-300 ${isDetected ? 'opacity-0' : 'opacity-100'}`}>
        Giơ tay cao vào vùng xanh để Quay
      </div>
    </div>
  );
};