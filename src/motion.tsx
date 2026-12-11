import {useEffect, useRef, useState} from 'react';

export const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Добавляет класс .in элементам .reveal внутри корня, когда они попадают в экран. */
export function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const items = root.current?.querySelectorAll<HTMLElement>('.reveal');
    if (!items) return;
    if (reduceMotion()) { items.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) {
        // В горизонтальной карусели показываем все карточки сразу, иначе они «выезжают» при свайпе.
        const parent = e.target.parentElement;
        const row = parent && /auto|scroll/.test(getComputedStyle(parent).overflowX)
          ? Array.from(parent.children).filter(el => el.classList.contains('reveal')) : [e.target];
        row.forEach(el => { el.classList.add('in'); io.unobserve(el); });
      }
    }, {rootMargin: '0px 0px -12% 0px', threshold: 0.12});
    items.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [root]);
}

function easeOut(t: number) { return 1 - Math.pow(1 - t, 3); }

/** Число, которое плавно «доезжает» до значения: при появлении на экране и при каждом изменении. */
export function AnimatedNumber({value, format = (n: number) => n.toLocaleString('ru-RU'), from = 0}: {value: number; format?: (n: number) => string; from?: number}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(from);
  const [text, setText] = useState(format(value));
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, {threshold: 0.4});
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    if (reduceMotion()) { shown.current = value; setText(format(value)); return; }
    const start = shown.current, t0 = performance.now(), duration = 700;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const n = Math.round(start + (value - start) * easeOut(t));
      shown.current = n;
      setText(format(n));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, visible]);
  return <span ref={ref}>{text}</span>;
}
