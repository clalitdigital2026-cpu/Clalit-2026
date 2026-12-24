import { useState } from 'react';
import { media } from '../data/media';
import { lite } from '../hooks/device';

/**
 * Plays a product video when present; otherwise an elegant "video coming" frame.
 * Phones get a 720p copy ("<key>-m") that is only created when it is tapped: a 1080p film decoding while the
 * chapter animates in is more than iOS lets a page keep.
 */
export function VideoSlot({ videoKey, title }: { videoKey?: string; title: string }) {
  const src = media(videoKey);
  const [play, setPlay] = useState(false);
  if (src) {
    if (lite) {
      const small = media(videoKey && `${videoKey}-m`) ?? src;
      const poster = media(videoKey && `${videoKey}-poster`);
      if (!play)
        return (
          <button className="video video-tap" onClick={() => setPlay(true)} style={poster ? { backgroundImage: `url(${poster})` } : undefined}>
            <span className="video-ph-ring">
              <svg viewBox="-30 -30 60 60" width={90} height={90}>
                <path d="M-9 -14 L15 0 L-9 14 Z" fill="#ffffff" />
              </svg>
            </span>
            <span className="video-tap-t">{title}</span>
          </button>
        );
      return <video className="video" src={small} poster={poster} controls muted playsInline autoPlay preload="auto" />;
    }
    // muted by default: the kiosk never plays sound automatically
    return <video className="video" src={src} controls muted playsInline loop autoPlay />;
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
