import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Shuffle } from 'lucide-react';
import VoxelLetter from './VoxelLetter';
import PixelField from './PixelField';
import { createBlockAudio } from '../blockAudio';

const themes = ['Diamond', 'Lava', 'Amethyst', 'Redstone', 'Lime'];
const letters = [...'RUDRO'];
const delay = 58;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function subscribe(listener) {
  reduced.addEventListener('change', listener);
  return () => reduced.removeEventListener('change', listener);
}

function bounce(button, index, wait = 0) {
  const tilt = index % 2 ? 6 : -6;
  button.getAnimations().forEach(animation => animation.cancel());
  button.animate([
    { transform: 'none' },
    { transform: 'translateY(6%) scale(1.04,.88)', offset: .14 },
    { transform: 'translateY(-18%) rotate(' + tilt + 'deg) scale(1.08)', offset: .42 },
    { transform: 'translateY(3%) scale(1.04,.95)', offset: .71 },
    { transform: 'translateY(-3%)', offset: .86 },
    { transform: 'none' },
  ], { duration: 425, delay: wait, easing: 'ease-out' });
}

export default function ShuffleWordmark({ paused }) {
  const [turn, setTurn] = useState(0);
  const stage = useRef(null);
  const word = useRef(null);
  const field = useRef(null);
  const audio = useRef(null);
  const prefersReduced = useSyncExternalStore(subscribe, () => reduced.matches);
  const enabled = !paused && !prefersReduced;
  const theme = themes[turn % themes.length];

  useEffect(() => () => { audio.current?.close(); }, []);
  useEffect(() => {
    if (!enabled) {
      stage.current.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    }
  }, [enabled]);

  const play = useCallback(count => {
    try {
      audio.current ??= createBlockAudio();
      audio.current?.play(count, delay);
    } catch {
      // Keep the stage playable if browser policy prevents audio output.
    }
  }, []);

  const shuffle = useCallback(() => {
    play(letters.length);
    setTurn(value => value + 1);
    if (enabled) {
      Array.from(word.current.children).forEach((button, i) => bounce(button, i, delay * i));
    }
  }, [enabled, play]);

  useEffect(() => {
    function keydown(e) {
      if (e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const space = e.key === ' ';
      if (!space && e.key.toLowerCase() !== 's') return;
      if (e.target.isContentEditable || e.target.closest('input, textarea, select, dialog, [role="textbox"]')) return;
      // Keep native Space activation on focused controls.
      if (space && e.target.closest('button, a, [role="button"]')) return;
      const box = word.current.getBoundingClientRect();
      if (box.top < 0 || box.bottom > window.innerHeight - 90) return;
      e.preventDefault();
      shuffle();
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [shuffle]);

  return (
    <section className="shuffle-stage" aria-label="Interactive RUDRO wordmark"
      ref={stage} data-theme={theme} data-cursor="hero">
      <PixelField stage={stage} controls={field} enabled={enabled} theme={turn} />
      <div className="voxel-scenery" aria-hidden="true">
        <i /><i /><i /><i /><i /><i />
      </div>
      <div className="biome" role="status" aria-atomic="true">
        <span className="biome-gem" aria-hidden="true" />
        {theme}
        <span className="biome-index">{String(turn % themes.length + 1).padStart(2, '0')} / 05</span>
      </div>
      <div className="shuffle-word" role="group" aria-label="RUDRO" ref={word}>
        {letters.map((letter, i) => (
          <button key={i} type="button" className="voxel-key"
            aria-label={'Pop ' + letter + ', letter ' + (i + 1)}
            onPointerEnter={e => {
              if (enabled && e.pointerType === 'mouse') bounce(e.currentTarget, i);
            }}
            onClick={e => {
              play(1);
              if (enabled) {
                bounce(e.currentTarget, i);
                field.current?.burst(e.currentTarget);
              }
            }}>
            <VoxelLetter letter={letter} />
          </button>
        ))}
      </div>
      <button type="button" className="shuffle-button" onClick={shuffle}
        aria-keyshortcuts="S Space" aria-label="Shuffle">
        <Shuffle size={18} strokeWidth={2.5} aria-hidden="true" /> Shuffle
        <kbd aria-hidden="true">S</kbd>
      </button>
    </section>
  );
}
