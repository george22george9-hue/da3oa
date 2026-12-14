import { Volume2, VolumeX } from 'lucide-react';

interface MusicToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
}

export function MusicToggle({ isPlaying, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? 'Pause wedding music' : 'Play romantic wedding music'}
      aria-pressed={isPlaying}
      title={isPlaying ? 'Pause music' : 'Play music'}
      style={{
        position: 'fixed',
        right: 'clamp(0.95rem, 2.8vw, 1.8rem)',
        bottom: 'max(1.1rem, env(safe-area-inset-bottom))',
        zIndex: 50,
        width: 44,
        height: 44,
        padding: 0,
        borderRadius: '50%',
        border: '1px solid rgba(198, 167, 105, 0.68)',
        background: 'var(--surface-pill)',
        color: isPlaying ? 'var(--gold-deep)' : 'var(--brown-muted)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: '0 10px 24px -10px rgba(44, 34, 30, 0.25)',
        transition: 'transform 0.3s ease, border-color 0.3s ease, color 0.3s ease',
      }}
    >
      {isPlaying ? (
        <Volume2 size={17} strokeWidth={1.65} />
      ) : (
        <VolumeX size={17} strokeWidth={1.65} />
      )}
    </button>
  );
}
