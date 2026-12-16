import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check } from 'lucide-react';

export function HeritageHeadingReveal({ text, as = 'h1', replayKey = 0 }) {
  const headingRef = useRef(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }
      );
    });
    return () => mm.revert();
  }, [replayKey, text]);

  const Tag = as;
  return <Tag ref={headingRef}>{text}</Tag>;
}

export function SaveTickButton({ label = 'Save visit', savedLabel = 'Saved', type = 'submit', disabled = false, saved = false, onClick }) {
  const btnRef = useRef(null);

  useEffect(() => {
    if (!saved || !btnRef.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        btnRef.current,
        { scale: 0.96 },
        { scale: 1, duration: 0.25, ease: 'back.out(2)' }
      );
    });
    return () => mm.revert();
  }, [saved]);

  return (
    <button
      ref={btnRef}
      type={type}
      className="btn btn-primary btn-full"
      disabled={disabled}
      onClick={onClick}
    >
      {saved ? (
        <>
          <Check size={18} aria-hidden="true" />
          <span>{savedLabel}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}

export function useStaggerList(ref, deps = []) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const items = container.querySelectorAll(':scope > *');
      if (!items.length) return;
      gsap.fromTo(
        items,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' }
      );
    });
    return () => mm.revert();
  }, deps);
}

export function useWarliEntrance(ref) {
  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const motifs = container.querySelectorAll('.warli-motif');
      if (!motifs.length) return;
      gsap.fromTo(
        motifs,
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.07, ease: 'power2.out', clearProps: 'transform' }
      );
    });
    return () => mm.revert();
  }, []);
}
