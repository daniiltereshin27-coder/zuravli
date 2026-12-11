import {useEffect, useRef, useState} from 'react';
import {service} from './services';

export const mediaDirectory = () => service ? '/media/' + service.slug : '/media/v1';
const filmUrl = () => service ? mediaDirectory() + '/process.mp4' : '/media/v3/process.mp4';
type State = 'poster' | 'playing' | 'paused' | 'error';
type Connection = EventTarget & {saveData?: boolean};
export function useFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>('poster');
  const [time, setTime] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const connection = (navigator as Navigator & {connection?: Connection}).connection;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const prefersPoster = () => reducedMotion.matches || Boolean(connection?.saveData);
    const player = video.current!;
    const poster = scene.current!.querySelector('picture img') as HTMLImageElement;
    let visible = false;
    let active = true;
    const canPlay = () => active && visible && !document.hidden && !prefersPoster() && !player.error;

    function update() {
      setStill(prefersPoster());
      if (!canPlay()) {
        player.pause();
        return;
      }
      // Let the first frame arrive before an autoplay request shares its bandwidth.
      // A broken poster must still allow video playback.
      if (!player.hasAttribute('src')) {
        if (!poster.complete) return;
        player.src = filmUrl();
      }
      if (player.paused) void player.play().catch(() => {
        if (active && player.paused && !player.error) setState(player.currentTime ? 'paused' : 'poster');
      });
    }
    function onPlaying() {
      if (canPlay()) setState('playing');
      else player.pause();
    }
    function onPause() {
      if (!player.error && player.currentTime > 0) setState('paused');
    }
    const onError = () => setState('error');
    const onTime = () => setTime(player.currentTime);
    const observer = new IntersectionObserver(entries => {
      const latest = entries[entries.length - 1];
      visible = latest.isIntersecting && latest.intersectionRatio >= 0.25;
      update();
    }, {threshold: 0.25});

    poster.addEventListener('load', update);
    poster.addEventListener('error', update);
    player.addEventListener('playing', onPlaying);
    player.addEventListener('pause', onPause);
    player.addEventListener('error', onError);
    player.addEventListener('timeupdate', onTime);
    reducedMotion.addEventListener('change', update);
    connection?.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    observer.observe(scene.current!);
    return () => {
      active = false;
      observer.disconnect();
      poster.removeEventListener('load', update);
      poster.removeEventListener('error', update);
      reducedMotion.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      player.removeEventListener('playing', onPlaying);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('error', onError);
      player.removeEventListener('timeupdate', onTime);
      player.pause();
    };
  }, []);
  return {video, scene, state, time, still};
}
