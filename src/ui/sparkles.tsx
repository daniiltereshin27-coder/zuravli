// Порт SparklesCore из Aceternity UI (ui.aceternity.com/components/sparkles) под tsparticles v4 и без Tailwind.
import {memo, useId, useMemo, useState} from 'react';
import Particles, {ParticlesProvider} from '@tsparticles/react';
import type {Container, Engine, ISourceOptions} from '@tsparticles/engine';
import {loadSlim} from '@tsparticles/slim';
import {motion} from 'motion/react';

type ParticlesProps = {
  id?: string;
  className?: string;
  background?: string;
  minSize?: number;
  maxSize?: number;
  speed?: number;
  particleColor?: string;
  particleDensity?: number;
};

// Колбэк инициализации должен быть стабильным на всё приложение.
const init = (engine: Engine) => loadSlim(engine);

function SparklesInner({id, className, background, minSize, maxSize, speed, particleColor, particleDensity}: ParticlesProps) {
  const [visible, setVisible] = useState(false);
  const generatedId = useId().replace(/:/g, '');
  const options = useMemo<ISourceOptions>(() => ({
    background: {color: {value: background || '#0d47a1'}},
    fullScreen: {enable: false, zIndex: 1},
    fpsLimit: 120,
    interactivity: {events: {onClick: {enable: true, mode: 'push'}, onHover: {enable: false, mode: 'repulse'}}, modes: {push: {quantity: 4}, repulse: {distance: 200, duration: .4}}},
    particles: {
      color: {value: particleColor || '#ffffff'},
      move: {enable: true, direction: 'none', outModes: {default: 'out'}, random: false, straight: false, speed: {min: .1, max: 1}},
      number: {density: {enable: true, width: 400, height: 400}, value: particleDensity || 120},
      opacity: {value: {min: .1, max: 1}, animation: {enable: true, speed: speed || 4, sync: false, startValue: 'random'}},
      shape: {type: 'circle'},
      size: {value: {min: minSize || 1, max: maxSize || 3}},
    },
    detectRetina: true,
  }), [background, minSize, maxSize, speed, particleColor, particleDensity]);
  const loaded = useMemo(() => async (container?: Container) => { if (container) setVisible(true); }, []);
  return <motion.div className={className} initial={{opacity: 0}} animate={{opacity: visible ? 1 : 0}} transition={{duration: 1}}>
    <Particles id={id || generatedId} style={{width: '100%', height: '100%'}} options={options} particlesLoaded={loaded}/>
  </motion.div>;
}

export const SparklesCore = memo((props: ParticlesProps) =>
  <ParticlesProvider init={init}><SparklesInner {...props}/></ParticlesProvider>);
