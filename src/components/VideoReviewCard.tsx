import { useRef, useState } from 'react';
import { ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { MirrorConfig } from '../types/mirror';

export interface ShowroomVideoItem {
  id: string;
  src: string;
  title: string;
  specs: string;
  description: string;
  config: MirrorConfig;
}

export function VideoReviewCard({
  video,
  onConfigureLikeThis,
}: {
  video: ShowroomVideoItem;
  onConfigureLikeThis: (config: MirrorConfig) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  return (
    <article className="rounded-2xl border border-line bg-elevated overflow-hidden flex flex-col">
      <div
        className="relative aspect-[9/16] bg-ink cursor-pointer group"
        onClick={togglePlay}
      >
        <video
          ref={videoRef}
          src={video.src}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="w-full h-full object-cover"
          aria-label={`Видеообзор: ${video.title}`}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />

        <div className="absolute top-3 right-3 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Включить звук' : 'Выключить звук'}
            className="w-10 h-10 rounded-full bg-black/55 text-white backdrop-blur-sm flex items-center justify-center hover:bg-black/75 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            togglePlay();
          }}
          aria-label={playing ? 'Пауза' : 'Воспроизвести видеообзор'}
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-elevated/90 text-ink flex items-center justify-center shadow-lg transition-opacity ${
            playing ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
          }`}
        >
          {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>

        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <div className="text-xs text-white/80 mb-1">{video.specs}</div>
          <h3 className="text-base font-semibold leading-snug">{video.title}</h3>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <p className="text-sm text-muted leading-relaxed">{video.description}</p>
        <button
          type="button"
          onClick={() => onConfigureLikeThis(video.config)}
          className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-surface text-sm font-semibold text-ink hover:border-brass hover:bg-brass-soft/50 transition-colors flex items-center justify-center gap-2"
        >
          <span>Собрать такое же</span>
          <ArrowRight className="w-4 h-4 text-brass" />
        </button>
      </div>
    </article>
  );
}
