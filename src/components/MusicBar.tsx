import { Pause, Play, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { FOCUS_TRACKS, FocusTrack } from '../utils/musicEngine';

interface MusicBarProps {
  isPlaying: boolean;
  trackId: FocusTrack['id'];
  volume: number;
  onTogglePlay: () => void;
  onSelectTrack: (id: FocusTrack['id']) => void;
  onVolumeChange: (v: number) => void;
}

export function MusicBar({
  isPlaying,
  trackId,
  volume,
  onTogglePlay,
  onSelectTrack,
  onVolumeChange,
}: MusicBarProps) {
  const current = FOCUS_TRACKS.find((t) => t.id === trackId) ?? FOCUS_TRACKS[0];

  const handleNext = () => {
    const idx = FOCUS_TRACKS.findIndex((t) => t.id === trackId);
    const next = FOCUS_TRACKS[(idx + 1) % FOCUS_TRACKS.length];
    onSelectTrack(next.id);
  };

  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-40 sm:w-[410px] rounded-xl bg-[#0B1124]/92 backdrop-blur-md border border-white/10 shadow-2xl shadow-black/50 px-3.5 py-2.5 flex items-center gap-3"
      role="region"
      aria-label="Study soundtrack player"
    >
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause focus music' : 'Play focus music'}
        className="w-9 h-9 rounded-lg bg-[#38BDF8] text-[#050C1B] flex items-center justify-center shrink-0 hover:bg-[#7DD3FC] transition-colors cursor-pointer"
      >
        {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <div className="flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
            {[0, 0.2, 0.4, 0.15].map((delay, i) => (
              <span
                key={i}
                style={{ animationDelay: `${delay}s` }}
                className={`w-[2.5px] h-3 rounded-full bg-[#38BDF8] ${
                  isPlaying ? 'eq-bar' : 'eq-bar-paused'
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-semibold text-white truncate">{current.title}</span>
        </div>
        <p className="text-[11px] text-slate-400 truncate">{current.mood}</p>
      </div>

      <button
        type="button"
        onClick={handleNext}
        aria-label="Next track"
        title="Switch soundtrack"
        className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors shrink-0 cursor-pointer"
      >
        <SkipForward className="w-4 h-4" />
      </button>

      <div className="hidden sm:flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onVolumeChange(volume > 0 ? 0 : 0.35)}
          aria-label={volume > 0 ? 'Mute music' : 'Unmute music'}
          className="text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          {volume > 0 ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          aria-label="Music volume"
          className="w-16 accent-[#38BDF8] cursor-pointer"
        />
      </div>
    </div>
  );
}
