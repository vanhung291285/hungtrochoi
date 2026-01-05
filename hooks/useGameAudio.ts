
import { useState, useEffect, useRef, useCallback } from 'react';

export const useGameAudio = () => {
  const [muted, setMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bgOscillatorsRef = useRef<OscillatorNode[]>([]);
  const bgGainRef = useRef<GainNode | null>(null);
  const spinIntervalRef = useRef<number | null>(null);
  const bgMelodyTimeoutRef = useRef<number | null>(null); 
  
  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);

  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  }, []);

  const stopBg = useCallback(() => {
     if (bgMelodyTimeoutRef.current) {
         clearTimeout(bgMelodyTimeoutRef.current);
         bgMelodyTimeoutRef.current = null;
     }
     bgOscillatorsRef.current.forEach(osc => {
         try { osc.stop(); } catch(e){}
     });
     bgOscillatorsRef.current = [];
     if (customAudioRef.current) {
         customAudioRef.current.pause();
     }
  }, []);

  const playBg = useCallback(() => {
    if (muted) return;
    initAudio();
    const ctx = audioCtxRef.current!;
    stopBg();

    if (customAudioUrl) {
        if (!customAudioRef.current || customAudioRef.current.src !== customAudioUrl) {
            customAudioRef.current = new Audio(customAudioUrl);
            customAudioRef.current.loop = true;
        }
        customAudioRef.current.play().catch(e => console.error("Audio play failed:", e));
        return; 
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.25;
    masterGain.connect(ctx.destination);
    bgGainRef.current = masterGain;

    // --- NHẠC NỀN GÂY CẤN (GAME SHOW STYLE) ---
    // Sử dụng âm Bass dồn dập và giai điệu kịch tính
    const C2 = 65.41;
    const G2 = 98.00;
    const C3 = 130.81;
    const Eb3 = 155.56;
    const G3 = 196.00;
    const Bb3 = 233.08;

    // [Tần số, Độ dài (step), Loại sóng, Âm lượng]
    const sequence = [
        // Nhịp Bass dồn dập (Trục xương sống của nhạc gây cấn)
        [C2, 1, 'sawtooth', 0.15], [C2, 1, 'sawtooth', 0.1], [G2, 2, 'sawtooth', 0.12],
        [C2, 1, 'sawtooth', 0.15], [C2, 1, 'sawtooth', 0.1], [Eb3, 2, 'sawtooth', 0.1],
        
        // Giai điệu bí ẩn
        [G3, 4, 'sine', 0.2], [Bb3, 4, 'sine', 0.18], [C3, 8, 'sine', 0.25],
        
        // Nhịp nghỉ tạo căng thẳng
        [0, 2, 'sine', 0]
    ];

    let stepIndex = 0;
    const stepTime = 200; // Tốc độ nhanh hơn (200ms mỗi nhịp)

    const playNextStep = () => {
        if (!bgGainRef.current) return;

        // Fix: Explicitly cast the sequence element to avoid 'string | number' ambiguity
        const [freq, durationSteps, waveType, vol] = sequence[stepIndex % sequence.length] as [number, number, string, number];

        // Fix line 88: Operator '>' can now be applied as freq is explicitly a number
        if (freq > 0) {
            const osc = ctx.createOscillator();
            const noteGain = ctx.createGain();
            
            osc.type = waveType as OscillatorType; 
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            
            // Nếu là sawtooth, lọc bớt tần số cao để tiếng trầm ấm hơn
            if (waveType === 'sawtooth') {
                const filter = ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 400;
                osc.connect(filter);
                filter.connect(noteGain);
            } else {
                osc.connect(noteGain);
            }

            noteGain.connect(masterGain);
            
            const t = ctx.currentTime;
            noteGain.gain.setValueAtTime(0, t);
            noteGain.gain.linearRampToValueAtTime(vol, t + 0.05);
            // Fix line 111: durationSteps is now explicitly a number
            noteGain.gain.exponentialRampToValueAtTime(0.001, t + (stepTime * durationSteps * 0.001));
            
            osc.start(t);
            // Fix line 114: durationSteps is now explicitly a number
            osc.stop(t + (stepTime * durationSteps * 0.001));
            bgOscillatorsRef.current.push(osc);
        }

        stepIndex++;
        bgMelodyTimeoutRef.current = window.setTimeout(playNextStep, stepTime);
    };

    playNextStep();
  }, [initAudio, muted, stopBg, customAudioUrl]);

  const playTick = useCallback(() => {
    if (muted || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square'; // Tiếng "tạch tạch" đanh hơn
    osc.frequency.setValueAtTime(1000, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.03);
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    osc.start(t);
    osc.stop(t + 0.03);
  }, [muted]);

  const startSpin = useCallback(() => {
    initAudio();
    if (muted) return;
    if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
    spinIntervalRef.current = window.setInterval(playTick, 80);
  }, [initAudio, playTick, muted]);

  const stopSpin = useCallback(() => {
    if (spinIntervalRef.current) {
        clearInterval(spinIntervalRef.current);
        spinIntervalRef.current = null;
    }
  }, []);

  const playWin = useCallback(() => {
    if (muted) return;
    initAudio();
    const ctx = audioCtxRef.current!;
    const now = ctx.currentTime;
    // Fanfare rực rỡ
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.value = freq;
        const startTime = now + i * 0.1;
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 2.0);
        osc.start(startTime);
        osc.stop(startTime + 2.0);
    });
  }, [initAudio, muted]);

  const playCorrect = useCallback(() => {
    if (muted) return;
    initAudio();
    const ctx = audioCtxRef.current!;
    const now = ctx.currentTime;
    // HIỆU ỨNG TRẢ LỜI ĐÚNG LẤP LÁNH (SPARKLE)
    // Một chuỗi nốt cao cực nhanh tạo cảm giác phép thuật/thành công
    const sparkleNotes = [1046.5, 1318.51, 1567.98, 2093, 2637];
    sparkleNotes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = now + i * 0.05;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.2, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
        osc.start(start);
        osc.stop(start + 0.6);
    });
  }, [initAudio, muted]);

  const playIncorrect = useCallback(() => {
    if (muted) return;
    initAudio();
    const ctx = audioCtxRef.current!;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(60, now + 0.4);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.5);
  }, [initAudio, muted]);

  const toggleMute = useCallback(() => {
    setMuted(prev => {
        const next = !prev;
        if (next) {
            stopBg();
            stopSpin();
            if (audioCtxRef.current) audioCtxRef.current.suspend();
        } else {
            if (audioCtxRef.current) audioCtxRef.current.resume();
            playBg(); 
        }
        return next;
    });
  }, [playBg, stopBg, stopSpin]);

  const setBgMusic = useCallback((url: string | null) => {
      setCustomAudioUrl(url);
  }, []);

  useEffect(() => {
      if (!muted) {
          playBg();
      }
  }, [customAudioUrl, muted, playBg]);

  useEffect(() => {
      return () => {
          stopBg();
          stopSpin();
          if (audioCtxRef.current) {
              audioCtxRef.current.close();
          }
      }
  }, [stopBg, stopSpin]);

  return { muted, toggleMute, playBg, stopBg, startSpin, stopSpin, playWin, playCorrect, playIncorrect, setBgMusic };
};
