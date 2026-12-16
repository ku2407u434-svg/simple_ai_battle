import { useEffect, useRef } from 'react';

export default function LiveWaveform({ analyser, active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active || !analyser) return;

    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const data = new Uint8Array(analyser.frequencyBinCount);
    let rafId = 0;
    let lastDraw = 0;

    function draw(now) {
      rafId = requestAnimationFrame(draw);
      if (reduced && now - lastDraw < 250) return; // 4 redraws/sec under reduced motion
      lastDraw = now;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      analyser.getByteFrequencyData(data);
      const barColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--color-red')
        .trim() || '#B3121B';
      ctx.fillStyle = barColor;

      const bars = 24;
      const gap = 3;
      const barW = (w - gap * (bars - 1)) / bars;

      for (let i = 0; i < bars; i++) {
        const val = data[i % data.length] / 255;
        const barH = Math.max(4, val * (h - 4));
        const x = i * (barW + gap);
        const y = (h - barH) / 2;
        ctx.fillRect(x, y, barW, barH);
      }
    }

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [analyser, active]);

  return (
    <canvas
      ref={canvasRef}
      width={240}
      height={32}
      className="live-waveform"
      aria-hidden="true"
    />
  );
}
