import { useEffect, useRef } from 'react';

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const focusGame = () => {
      iframeRef.current?.focus();
    };
    focusGame();
    window.addEventListener('focus', focusGame);
    return () => window.removeEventListener('focus', focusGame);
  }, []);

  return (
    <div
      className="w-screen h-dvh bg-[#060D21] overflow-hidden flex items-center justify-center"
      onClick={() => iframeRef.current?.focus()}
    >
      <iframe
        ref={iframeRef}
        src="/assets/aistudio/bio_blaster_the_immune_defense_5f0b642a.html"
        title="Bio Blaster - The Immune Defense"
        className="w-full h-full border-0 block"
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
