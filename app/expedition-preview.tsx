'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { CirclePlay, Pause, Play, RotateCcw, X } from 'lucide-react';

const excerpts = [
  { start: 0, caption: '1957 · Sputnik 1 · Earth' },
  { start: 3, caption: '2004 · Cassini · Saturn' },
  { start: 9, caption: '1989 · Voyager 2 · Neptune' },
  { start: 13, caption: '2021 · Parker Solar Probe · The Sun' },
];

export default function ExpeditionPreview({ disabled }: { disabled: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [view, setView] = useState<'closed' | 'stills' | 'film' | 'fallback'>(
    'closed',
  );
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const shot = excerpts.findLast((item) => time >= item.start) ?? excerpts[0];
  const ended = time >= 18;
  return (
    <>
      <button
        ref={trigger}
        className="preview-link"
        disabled={disabled}
        onClick={() => {
          setTime(0);
          setView(
            matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'stills'
              : 'film',
          );
          dialog.current?.showModal();
        }}
      >
        <CirclePlay size={16} aria-hidden="true" /> Watch 18-second preview
      </button>
      <dialog
        ref={dialog}
        className="expedition-preview"
        aria-label="Expedition preview"
        onKeyDown={(event) => event.stopPropagation()}
        onClose={() => {
          setView('closed');
          setPlaying(false);
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <button
          className="preview-close"
          onClick={() => dialog.current?.close()}
        >
          Skip preview <X size={16} aria-hidden="true" />
        </button>
        {view === 'film' ? (
          <>
            <video
              ref={video}
              src="/expedition/preview.mp4"
              autoPlay
              muted
              playsInline
              aria-label="Silent excerpts from the expedition. Earth recedes, Cassini crosses Saturn’s rings, Voyager passes Neptune and Parker approaches the Sun."
              onError={() => setView('fallback')}
              onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setTime(18)}
            />
            <div className="preview-controls">
              <button
                onClick={() => {
                  const player = video.current;
                  if (!player) return;
                  if (playing) player.pause();
                  else {
                    if (ended) player.currentTime = 0;
                    void player.play().catch(() => setView('fallback'));
                  }
                }}
              >
                {ended ? (
                  <RotateCcw size={15} />
                ) : playing ? (
                  <Pause size={15} />
                ) : (
                  <Play size={15} />
                )}
                {ended ? 'Replay' : playing ? 'Pause' : 'Play'}
              </button>
              <span>{shot.caption}</span>
              <progress max={18} value={time} aria-label="Preview progress" />
            </div>
          </>
        ) : (
          view !== 'closed' && (
            <div className="preview-stills">
              <Image
                unoptimized
                width={1200}
                height={676}
                src="/expedition/stills.jpg"
                alt="Earth, Saturn’s rings, Voyager above Neptune, and the Sun’s luminous edge."
              />
              <ol>
                {excerpts.map((item) => (
                  <li key={item.start}>{item.caption}</li>
                ))}
              </ol>
              {view === 'stills' && (
                <button onClick={() => setView('film')}>
                  <Play size={15} /> Play with motion
                </button>
              )}
            </div>
          )
        )}
      </dialog>
    </>
  );
}
