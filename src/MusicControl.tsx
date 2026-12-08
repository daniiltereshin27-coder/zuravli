import { useEffect, useRef, useState } from 'react';

const preferenceKey = 'zhuravli.music';

function musicEnabled() {
  try {
    return localStorage.getItem(preferenceKey) !== 'off';
  } catch {
    return true;
  }
}

export function MusicControl() {
  const audio = useRef<HTMLAudioElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const enabled = useRef(true);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const player = audio.current!;
    player.volume = 0.48;
    function syncPlayback() {
      if (!enabled.current || document.hidden) {
        player.pause();
      } else if (player.paused) {
        void player.play().catch(() => {});
      }
    }

    function syncPreference() {
      enabled.current = musicEnabled();
      syncPlayback();
    }

    // Browsers that block audible autoplay can allow it after a user gesture.
    function onGesture(event: Event) {
      if (!button.current?.contains(event.target as Node)) syncPlayback();
    }
    function onStorage(event: StorageEvent) {
      if (event.key === preferenceKey || event.key === null) syncPreference();
    }

    syncPreference();
    document.addEventListener('visibilitychange', syncPlayback);
    document.addEventListener('click', onGesture);
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', syncPreference);
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback);
      document.removeEventListener('click', onGesture);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', syncPreference);
      player.pause();
    };
  }, []);

  function toggle() {
    const player = audio.current!;
    enabled.current = player.paused;
    try {
      localStorage.setItem(preferenceKey, enabled.current ? 'on' : 'off');
    } catch {
      // The preference still applies to this page when storage is disabled.
    }
    if (enabled.current) {
      void player.play().catch(() => {});
    } else {
      player.pause();
    }
  }

  const label = unavailable ? 'Музыка недоступна' : playing ? 'Выключить музыку' : 'Включить музыку';
  return <>
    <audio ref={audio} src="/media/v1/do-ya-thang.mp3" preload="none" loop
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onError={() => setUnavailable(true)} />
    <button ref={button} type="button" className="music-button" aria-label={label}
      disabled={unavailable} onClick={toggle}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
        strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        {playing ? <path d="M16 8q4 4 0 8m3-11q6 7 0 14" /> : <path d="m17 10 4 4m0-4-4 4" />}
      </svg>
    </button>
  </>;
}
