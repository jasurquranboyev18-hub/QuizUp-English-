'use client';
import { useSoundStore, useSound } from '@/store/soundStore';

export default function SoundToggle() {
  const { enabled, volume, toggleSound, setVolume } = useSoundStore();
  const { play } = useSound();

  function handleToggle() {
    toggleSound();
    if (!enabled) play('click');
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleToggle}
        title={enabled ? 'Mute sounds' : 'Enable sounds'}
        className="w-9 h-9 flex items-center justify-center bg-[var(--bg3)] border border-[var(--border)] rounded-xl hover:border-sky-500 transition-colors text-lg"
      >
        {enabled ? '🔊' : '🔇'}
      </button>
      {enabled && (
        <input
          type="range" min="0" max="1" step="0.1"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-16 accent-sky-500"
          title="Volume"
        />
      )}
    </div>
  );
}
