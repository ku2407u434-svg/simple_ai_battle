import { Suspense, lazy, useState } from 'react';
import {
  HeritageHeadingReveal,
  KolamDotsLoader,
  SaveTickButton,
} from '../components/motion/GsapAnimations';

const VoicePhysicsOrb = lazy(() => import('../components/motion/VoicePhysicsOrb'));

export default function AnimationShowcase() {
  const [replayKey, setReplayKey] = useState(0);
  const [orbActive, setOrbActive] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0.35);

  return (
    <div className="page">
      <section className="page-header">
        <div>
          <h1>Animation &amp; Motion Preview</h1>
          <p className="muted">
            Isolated preview of GSAP, Three.js spring-physics, and ManimCE assets before full UI styling.
          </p>
        </div>
      </section>

      <div className="grid-3">
        <article className="card">
          <p className="hint">GSAP · 600ms Heading Reveal</p>
          <HeritageHeadingReveal
            text="Every woman has a Durga in her"
            replayKey={replayKey}
          />
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setReplayKey((k) => k + 1)}
            >
              Replay reveal
            </button>
          </div>
        </article>

        <article className="card">
          <p className="hint">GSAP · 250ms Save &amp; Kolam Loader</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <SaveTickButton />
            </div>
            <KolamDotsLoader label="Writing your note…" />
          </div>
        </article>

        <article className="card">
          <p className="hint">Three.js · Spring-Physics Voice Orb</p>
          <Suspense fallback={<div className="muted">Loading 3D orb…</div>}>
            <VoicePhysicsOrb level={voiceLevel} active={orbActive} />
          </Suspense>
          <div className="hero-actions" style={{ marginTop: '0.5rem' }}>
            <button
              type="button"
              className={orbActive ? 'btn btn-danger btn-sm' : 'btn btn-primary btn-sm'}
              onClick={() => setOrbActive((a) => !a)}
            >
              {orbActive ? 'Stop Pulse' : 'Simulate Voice'}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={voiceLevel}
              onChange={(e) => setVoiceLevel(Number(e.target.value))}
              aria-label="Voice amplitude"
            />
          </div>
        </article>
      </div>

      <section className="card">
        <p className="hint">ManimCE · Pre-rendered Heritage Kolam Flow</p>
        <video
          src="/media/asha-kolam-flow.mp4"
          controls
          autoPlay
          loop
          muted
          playsInline
          style={{ width: '100%', maxWidth: '640px', borderRadius: '10px', display: 'block', marginTop: '0.5rem' }}
        />
      </section>
    </div>
  );
}
