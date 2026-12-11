import { useEffect, useState } from 'react';

/**
 * Фоновая музыка сайта.
 *
 * Плеер один на всю вкладку и живёт вне React: при переходе между страницами
 * кнопка пересоздаётся, а мелодия продолжает играть с того же места.
 * Выбор «выключено» хранится в localStorage и действует при переходах,
 * обновлении страницы и в других вкладках. Позиция трека хранится
 * в sessionStorage: после обновления страницы мелодия продолжается, а не начинается заново.
 */
const preferenceKey = 'zhuravli.music';
const positionKey = 'zhuravli.music.position';
const src = '/media/v1/do-ya-thang.mp3';

function read(storage: () => Storage, key: string) {
  try { return storage().getItem(key); } catch { return null; }
}
function write(storage: () => Storage, key: string, value: string) {
  try { storage().setItem(key, value); } catch { /* приватный режим: выбор действует до закрытия вкладки */ }
}

const isEnabled = () => read(() => localStorage, preferenceKey) !== 'off';

type Listener = () => void;
const listeners = new Set<Listener>();
const notify = () => listeners.forEach(listener => listener());

let player: HTMLAudioElement | null = null;
let failed = false;

function savePosition() {
  if (player && player.currentTime > 0) write(() => sessionStorage, positionKey, String(player.currentTime));
}

function sync() {
  if (!player) return;
  if (!isEnabled() || document.hidden) player.pause();
  else if (player.paused) void player.play().catch(() => {});
}

function getPlayer() {
  if (player) return player;
  player = new Audio();
  player.loop = true;
  player.volume = 0.48;
  player.preload = 'none';
  const saved = Number(read(() => sessionStorage, positionKey));
  if (saved > 0) {
    player.addEventListener('loadedmetadata', () => {
      if (player && saved < player.duration) player.currentTime = saved;
    }, {once: true});
  }
  player.src = src;
  for (const type of ['playing', 'pause', 'ended']) player.addEventListener(type, notify);
  player.addEventListener('error', () => { failed = true; notify(); });

  // Браузер не даёт включить звук без действия пользователя: начинаем после первого касания,
  // если музыку не выключили. Касание самой кнопки обрабатывает toggle.
  const onGesture = (event: Event) => {
    if ((event.target as Element | null)?.closest?.('.music-button')) return;
    sync();
  };
  document.addEventListener('pointerdown', onGesture, true);
  document.addEventListener('keydown', onGesture, true);
  document.addEventListener('visibilitychange', () => { savePosition(); sync(); });
  addEventListener('pagehide', savePosition);
  setInterval(() => { if (player && !player.paused) savePosition(); }, 2000);
  addEventListener('storage', event => {
    if (event.key === preferenceKey || event.key === null) { sync(); notify(); }
  });
  sync();
  return player;
}

function toggle() {
  const audio = getPlayer();
  // «Играет» — это не только звучащая мелодия, но и включённая, ждущая первого касания.
  const on = isEnabled() && !audio.paused;
  write(() => localStorage, preferenceKey, on ? 'off' : 'on');
  if (on) audio.pause();
  else void audio.play().catch(() => {});
  notify();
}

export function MusicControl() {
  const [, force] = useState(0);
  useEffect(() => {
    getPlayer();
    const listener = () => force(n => n + 1);
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }, []);

  const playing = Boolean(player && !player.paused);
  const label = failed ? 'Музыка недоступна' : playing ? 'Выключить музыку' : 'Включить музыку';
  return <button type="button" className="music-button" aria-label={label} aria-pressed={playing}
    disabled={failed} onClick={toggle}>
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      {playing ? <path d="M16 8q4 4 0 8m3-11q6 7 0 14" /> : <path d="m17 10 4 4m0-4-4 4" />}
    </svg>
  </button>;
}
