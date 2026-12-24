import { media } from '../data/media';
import { lite } from '../hooks/device';

/** Plays a product video when present; otherwise an elegant "video coming" frame. */
export function VideoSlot({ videoKey, title }: { videoKey?: string; title: string }) {
  const src = media(videoKey);
  if (src) {
    // muted by default: the kiosk never plays sound automatically
    // phones load the film only when it is played
    return <video className="video" src={src} controls muted playsInline loop autoPlay={!lite} preload={lite ? 'none' : 'auto'} />;
  }
  return (
    <div className="video-ph">
      <div className="video-ph-ring">
        <svg viewBox="-30 -30 60 60" width={90} height={90}>
          <path d="M-9 -14 L15 0 L-9 14 Z" fill="#ffffff" />
        </svg>
      </div>
      <div className="video-ph-t">{title}</div>
      <div className="video-ph-s">הסרטון יתווסף בקרוב</div>
    </div>
  );
}
