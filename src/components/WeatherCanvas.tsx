import { useEffect, useRef } from 'react';
import type { Weather } from '../types';

interface P { x: number; y: number; v: number; r: number; ph: number }

/** Rain and snow on one lightweight canvas. Idle (and fully stopped) when the weather is sunny. */
export function WeatherCanvas({ weather, calm }: { weather: Weather; calm: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (weather === 'sunny') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let parts: P[] = [];
    const rain = weather === 'rain';
    const make = (): P => ({
      x: Math.random() * w,
      y: Math.random() * h,
      v: rain ? 620 + Math.random() * 380 : 30 + Math.random() * 50,
      r: rain ? 10 + Math.random() * 12 : 1.5 + Math.random() * 3.2,
      ph: Math.random() * 6.28,
    });
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const base = Math.min(rain ? 240 : 150, (w * h) / (rain ? 7500 : 11000));
      parts = Array.from({ length: Math.round(base * (calm ? 0.4 : 1)) }, make);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let last = performance.now();
    const speed = calm ? 0.45 : 1;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      if (rain) {
        ctx.strokeStyle = 'rgba(215,235,255,.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (const p of parts) {
          p.y += p.v * dt * speed;
          p.x -= 70 * dt * speed;
          if (p.y > h) { p.y = -20; p.x = Math.random() * (w + 100); }
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 3, p.y - p.r);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.beginPath();
        for (const p of parts) {
          p.y += p.v * dt * speed;
          p.x += Math.sin(now / 900 + p.ph) * 18 * dt * speed;
          if (p.y > h + 8) { p.y = -8; p.x = Math.random() * w; }
          ctx.moveTo(p.x + p.r, p.y);
          ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        }
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, w, h);
    };
  }, [weather, calm]);

  return <canvas ref={ref} className="weather-canvas" aria-hidden="true" data-testid="weather-canvas" />;
}
