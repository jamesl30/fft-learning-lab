import React, { useRef, useEffect, useCallback } from 'react';

interface CanvasProps {
  width: number;
  height: number;
  onDraw: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void;
  onMouseDown?: (event: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseMove?: (event: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseUp?: (event: React.MouseEvent<HTMLCanvasElement>) => void;
  onTouchStart?: (event: React.TouchEvent<HTMLCanvasElement>) => void;
  onTouchMove?: (event: React.TouchEvent<HTMLCanvasElement>) => void;
  onTouchEnd?: (event: React.TouchEvent<HTMLCanvasElement>) => void;
  className?: string;
}

export const Canvas: React.FC<CanvasProps> = ({
  width,
  height,
  onDraw,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    onDraw(ctx, canvas);
  }, [onDraw, width, height]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const animationFrame = () => {
      draw();
      requestAnimationFrame(animationFrame);
    };

    const frameId = requestAnimationFrame(animationFrame);
    return () => cancelAnimationFrame(frameId);
  }, [draw]);

  const handleTouchEvent = (
    e: React.TouchEvent<HTMLCanvasElement>,
    handler: ((event: React.TouchEvent<HTMLCanvasElement>) => void) | undefined
  ) => {
    e.preventDefault();
    if (handler) handler(e);
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={className}
      style={{
        border: '1px solid #ccc',
        touchAction: 'none'
      }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onTouchStart={onTouchStart ? (e) => handleTouchEvent(e, onTouchStart) : undefined}
      onTouchMove={onTouchMove ? (e) => handleTouchEvent(e, onTouchMove) : undefined}
      onTouchEnd={onTouchEnd ? (e) => handleTouchEvent(e, onTouchEnd) : undefined}
    />
  );
};