// Порт Compare из Aceternity UI (ui.aceternity.com/components/compare): та же логика hover / drag / autoplay,
// Tailwind-классы переведены в compare.css, индиго и циан заменены на золото сайта. Добавлено управление стрелками.
import React, {lazy, Suspense, useCallback, useEffect, useRef, useState} from 'react';
import {IconDotsVertical} from '@tabler/icons-react';
import './compare.css';

const SparklesCore = lazy(() => import('./sparkles').then(module => ({default: module.SparklesCore})));

interface CompareProps {
  firstImage?: string;
  secondImage?: string;
  firstAlt?: string;
  secondAlt?: string;
  className?: string;
  firstImageClassName?: string;
  secondImageClassname?: string;
  initialSliderPercentage?: number;
  slideMode?: 'hover' | 'drag';
  showHandlebar?: boolean;
  autoplay?: boolean;
  autoplayDuration?: number;
  sparkleColor?: string;
  children?: React.ReactNode;
}

const cn = (...c: (string | undefined | false)[]) => c.filter(Boolean).join(' ');

export const Compare = ({
  firstImage = '', secondImage = '', firstAlt = '', secondAlt = '',
  className, firstImageClassName, secondImageClassname,
  initialSliderPercentage = 50, slideMode = 'hover', showHandlebar = true,
  autoplay = false, autoplayDuration = 5000, sparkleColor = '#EDC778', children,
}: CompareProps) => {
  const [sliderXPercent, setSliderXPercent] = useState(initialSliderPercentage);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  const autoplayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [nearViewport, setNearViewport] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNearViewport(entry.isIntersecting), {
      rootMargin: '200px 0px',
    });
    observer.observe(sliderRef.current!);
    return () => observer.disconnect();
  }, []);

  const startAutoplay = useCallback(() => {
    if (!autoplay || !nearViewport) return;
    const startTime = Date.now();
    const animate = () => {
      const elapsedTime = Date.now() - startTime;
      const progress = (elapsedTime % (autoplayDuration * 2)) / autoplayDuration;
      setSliderXPercent(progress <= 1 ? progress * 100 : (2 - progress) * 100);
      autoplayRef.current = setTimeout(animate, 16);
    };
    animate();
  }, [autoplay, autoplayDuration, nearViewport]);

  const stopAutoplay = useCallback(() => {
    if (autoplayRef.current) { clearTimeout(autoplayRef.current); autoplayRef.current = null; }
  }, []);

  useEffect(() => { startAutoplay(); return () => stopAutoplay(); }, [startAutoplay, stopAutoplay]);

  function mouseEnterHandler() { stopAutoplay(); }
  function mouseLeaveHandler() {
    if (slideMode === 'hover') setSliderXPercent(initialSliderPercentage);
    if (slideMode === 'drag') setIsDragging(false);
    startAutoplay();
  }

  const handleStart = useCallback(() => { if (slideMode === 'drag') setIsDragging(true); }, [slideMode]);
  const handleEnd = useCallback(() => { if (slideMode === 'drag') setIsDragging(false); }, [slideMode]);
  const handleMove = useCallback((clientX: number) => {
    if (!sliderRef.current) return;
    if (slideMode === 'hover' || (slideMode === 'drag' && isDragging)) {
      const rect = sliderRef.current.getBoundingClientRect();
      const percent = ((clientX - rect.left) / rect.width) * 100;
      requestAnimationFrame(() => setSliderXPercent(Math.max(0, Math.min(100, percent))));
    }
  }, [slideMode, isDragging]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowLeft' ? -5 : e.key === 'ArrowRight' ? 5 : 0;
    if (!step) return;
    e.preventDefault();
    stopAutoplay();
    setSliderXPercent(p => Math.max(0, Math.min(100, p + step)));
  };

  return (
    <div
      ref={sliderRef}
      className={cn('ace-compare', className)}
      style={{cursor: slideMode === 'drag' ? 'grab' : 'col-resize'}}
      role="slider" tabIndex={0} aria-label="Сравнить до и после мойки"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(sliderXPercent)}
      onKeyDown={onKeyDown}
      onMouseMove={e => handleMove(e.clientX)}
      onMouseLeave={mouseLeaveHandler}
      onMouseEnter={mouseEnterHandler}
      onMouseDown={handleStart}
      onMouseUp={handleEnd}
      onTouchStart={() => { if (!autoplay) handleStart(); else stopAutoplay(); }}
      onTouchEnd={() => { if (!autoplay) handleEnd(); }}
      onTouchMove={e => handleMove(e.touches[0].clientX)}
    >
      <div className="ace-compare-line" style={{left: `${sliderXPercent}%`}}>
        <div className="ace-compare-glow wide"/>
        <div className="ace-compare-glow core"/>
        <div className="ace-compare-sparkles">
          {nearViewport && <Suspense fallback={null}>
            <SparklesCore background="transparent" minSize={0.4} maxSize={1} particleDensity={1200}
              className="ace-fill" particleColor={sparkleColor}/>
          </Suspense>}
        </div>
        {showHandlebar && <div className="ace-compare-handle"><IconDotsVertical size={16}/></div>}
      </div>
      <div className="ace-compare-first-wrap">
        {firstImage && <div className={cn('ace-compare-first', firstImageClassName)}
          style={{clipPath: `inset(0 ${100 - sliderXPercent}% 0 0)`}}>
          <img alt={firstAlt} src={firstImage} loading="lazy" decoding="async" className={cn('ace-compare-img', firstImageClassName)} draggable={false}/>
        </div>}
      </div>
      {secondImage && <img className={cn('ace-compare-img second', secondImageClassname)} alt={secondAlt}
        src={secondImage} loading="lazy" decoding="async" draggable={false}/>}
      {children}
    </div>
  );
};
