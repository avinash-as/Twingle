import { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }) {
  const [fading, setFading] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setFading(true), 3000);
    const t2 = setTimeout(() => onFinish && onFinish(), 10000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  // Wait for video to be ready to play
  useEffect(() => {
    const video = document.querySelector('video');
    if (video) {
      const handleCanPlay = () => {
        setVideoReady(true);
        video.removeEventListener('canplay', handleCanPlay);
      };
      video.addEventListener('canplay', handleCanPlay);
    }
  }, []);
  
  useEffect(() => {
    const handleClick = () => {
      // User interaction enables autoplay
      const video = document.querySelector('video');
      if (video && !video.played.length) {
        video.play().catch(() => console.log('Autoplay prevented'));
      }
      document.removeEventListener('click', handleClick);
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#08090A] transition-opacity duration-500 ${fading ? 'opacity-0' : 'opacity-100'} pointer-events-none`}
    >
      {/* Full-screen video background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-10"
        src="/icons/logo_intro_10s_silent.mp4"
      />
      {/* Content overlay on top of video */}
      <div className={`fixed inset-0 z-20 flex flex-col items-center justify-center transition-opacity duration-500 ${fading ? 'opacity-0' : 'opacity-100'} pointer-events-auto`}>
        <div className="flex flex-col items-center text-center w-full max-w-md">
          <div className="w-32 h-32 rounded-3xl shadow-2xl mb-4 relative">
            <h1 className="text-5xl font-extrabold gradient-text">Twingle</h1>
            <p className="mt-2 text-neutral-500 text-sm">Discover people nearby</p>
          </div>
          <div className="mt-8 flex gap-2">
            <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
            <span className="w-2 h-2 rounded-full bg-accent-500 animate-pulse" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    </div>
  );
}