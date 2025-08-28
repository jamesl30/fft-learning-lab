export type SignalComponent = {
  id: string;
  frequency: number;
  amplitude: number;
  phase: number;
  color: string;
}

export type Point2D = {
  x: number;
  y: number;
}

export type DragState = {
  isDragging: boolean;
  dragStart: Point2D | null;
  componentId: string | null;
}

export type VisualizationConfig = {
  canvasWidth: number;
  canvasHeight: number;
  timeScale: number;
  amplitudeScale: number;
  sampleRate: number;
}