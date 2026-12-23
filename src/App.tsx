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
        src="/game.html"
        title="Bio Blaster 3D - The Immune Defense"
        className="w-full h-full border-0 block"
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
