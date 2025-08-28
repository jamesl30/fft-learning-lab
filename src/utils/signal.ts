import type { SignalComponent } from '../types/signal';

export const generateSineWave = (
  frequency: number,
  amplitude: number,
  phase: number,
  sampleRate: number,
  duration: number
): number[] => {
  const samples = Math.floor(sampleRate * duration);
  const wave = new Array(samples);
  
  for (let i = 0; i < samples; i++) {
    const t = i / sampleRate;
    wave[i] = amplitude * Math.sin(2 * Math.PI * frequency * t + phase);
  }
  
  return wave;
};

export const combineSignals = (components: SignalComponent[], sampleRate: number, duration: number): number[] => {
  if (components.length === 0) return [];
  
  const samples = Math.floor(sampleRate * duration);
  const combined = new Array(samples).fill(0);
  
  components.forEach(component => {
    const wave = generateSineWave(
      component.frequency,
      component.amplitude,
      component.phase,
      sampleRate,
      duration
    );
    
    for (let i = 0; i < samples; i++) {
      combined[i] += wave[i];
    }
  });
  
  return combined;
};

export const getSpinningCirclePosition = (
  frequency: number,
  phase: number,
  time: number,
  radius: number,
  centerX: number,
  centerY: number
) => {
  const angle = 2 * Math.PI * frequency * time + phase;
  return {
    x: centerX + radius * Math.cos(angle),
    y: centerY + radius * Math.sin(angle),
    angle
  };
};

export const generateColorPalette = (count: number): string[] => {
  const colors = [];
  for (let i = 0; i < count; i++) {
    const hue = (i * 360) / count;
    colors.push(`hsl(${hue}, 70%, 50%)`);
  }
  return colors;
};