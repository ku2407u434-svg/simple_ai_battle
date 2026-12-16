import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check } from 'lucide-react';

export function HeritageHeadingReveal({ text, replayKey = 0 }) {
  const headingRef = useRef(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }
      );
    });
    return () => mm.revert();
  }, [replayKey, text]);

  return (
    <h2 ref={headingRef} style={{ margin: 0 }}>
      {text}
    </h2>
  );
}

export function KolamDotsLoader({ label = 'Writing your note…' }) {
  const dotsRef = useRef(null);

  useEffect(() => {
    const container = dotsRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const dots = container.querySelectorAll('.kolam-dot');
      gsap.to(dots, {
        scale: 1.45,
        opacity: 1,
        duration: 0.35,
        stagger: { each: 0.12, repeat: -1, yoyo: true },
        ease: 'power1.inOut',
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={dotsRef} className="kolam-loader" role="status" aria-live="polite">
      <div className="kolam-dots" aria-hidden="true">
        <span className="kolam-dot" />
        <span className="kolam-dot" />
        <span className="kolam-dot" />
        <span className="kolam-dot" />
      </div>
      <span className="muted">{label}</span>
    </div>
  );
}

export function SaveTickButton({ onSave }) {
  const [status, setStatus] = useState('idle'); // idle | saved
  const btnRef = useRef(null);

  function handleClick() {
    if (onSave) onSave();
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        btnRef.current,
        { scale: 0.96 },
        { scale: 1, duration: 0.25, ease: 'back.out(2)' }
      );
    });
    setStatus('saved');
    setTimeout(() => setStatus('idle'), 1600);
  }

  return (
    <button
      ref={btnRef}
      type="button"
      className="btn btn-primary"
      onClick={handleClick}
    >
      {status === 'saved' ? (
        <>
          <Check size={18} aria-hidden="true" />
          <span>Saved</span>
        </>
      ) : (
        <span>Save Visit</span>
      )}
    </button>
  );
}
