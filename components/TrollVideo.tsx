import React, { useEffect, useRef, useState } from 'react';

interface TrollVideoProps {
  onEnded: () => void;
}

const TrollVideo: React.FC<TrollVideoProps> = ({ onEnded }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [needsClick, setNeedsClick] = useState(false);

  // Block keyboard shortcuts (Escape, F11, etc.)
  useEffect(() => {
    const blockKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', blockKey, true);
    window.addEventListener('keyup', blockKey, true);
    return () => {
      window.removeEventListener('keydown', blockKey, true);
      window.removeEventListener('keyup', blockKey, true);
    };
  }, []);

  // Try to autoplay; if blocked (no user gesture after OAuth redirect), show click prompt
  useEffect(() => {
    videoRef.current?.play().catch(() => {
      setNeedsClick(true);
    });
  }, []);

  const handleForcePlay = () => {
    videoRef.current?.play().then(() => {
      setNeedsClick(false);
    }).catch(() => {});
  };

  const blockEvent = (e: React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onClick={needsClick ? handleForcePlay : blockEvent as any}
      onContextMenu={blockEvent}
      onDoubleClick={blockEvent}
    >
      <video
        ref={videoRef}
        src="/troll-video.mp4"
        autoPlay
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        onEnded={onEnded}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
        }}
      />

      {/* Shown only when browser blocks autoplay (no user gesture after OAuth redirect) */}
      {needsClick && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}>
          <div style={{
            background: 'rgba(255,255,255,0.1)',
            border: '2px solid rgba(255,255,255,0.3)',
            borderRadius: '16px',
            padding: '32px 48px',
            textAlign: 'center',
            color: '#fff',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>▶</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>לחץ להמשיך</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrollVideo;
