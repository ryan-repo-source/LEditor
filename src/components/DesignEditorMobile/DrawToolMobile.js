// DrawToolMobile.js
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Line, Rect } from 'react-konva';

export default function DrawToolMobile({
  width,
  height,
  onPathComplete,
  strokeWidth = 2,
  strokeColor = '#000000',
  isActive = false,
  stageRef
}) {
  const [paths, setPaths] = useState([]);
  const [currentPath, setCurrentPath] = useState([]);

  // Refs to avoid stale closures in event handlers
  const isDrawingRef = useRef(false);
  const currentPathRef = useRef([]);
  const lastPointRef = useRef(null);

  // Handle drawing events directly on the invisible rect
  const handleMouseDown = useCallback((e) => {
    if (!isActive) return;
    
    const pos = e.target.getStage().getPointerPosition();
    if (!pos) return;

    // Get relative position within the canvas
    const point = {
      x: Math.max(0, Math.min(pos.x, width)),
      y: Math.max(0, Math.min(pos.y, height))
    };
    
    isDrawingRef.current = true;
    currentPathRef.current = [point.x, point.y];
    lastPointRef.current = point;
    setCurrentPath([point.x, point.y]);
  }, [isActive, width, height]);

  const handleMouseMove = useCallback((e) => {
    if (!isDrawingRef.current || !isActive) return;
    
    const pos = e.target.getStage().getPointerPosition();
    if (!pos) return;

    // Get relative position within the canvas
    const point = {
      x: Math.max(0, Math.min(pos.x, width)),
      y: Math.max(0, Math.min(pos.y, height))
    };
    
    // Smooth drawing by filtering out points that are too close
    const lastPoint = lastPointRef.current;
    if (lastPoint) {
      const distance = Math.sqrt(
        Math.pow(point.x - lastPoint.x, 2) + Math.pow(point.y - lastPoint.y, 2)
      );
      
      // Only add point if it's far enough from the last point (smoother drawing)
      if (distance < 2) return;
    }
    
    const next = currentPathRef.current.concat([point.x, point.y]);
    currentPathRef.current = next;
    lastPointRef.current = point;
    setCurrentPath([...next]);
  }, [isActive, width, height]);

  const handleMouseUp = useCallback(() => {
    if (!isDrawingRef.current || !isActive) return;
    
    isDrawingRef.current = false;

    const finished = currentPathRef.current;
    if (finished.length > 2) {
      // Create path element
      const pathElement = {
        type: 'line',
        points: finished,
        stroke: strokeColor,
        strokeWidth,
        lineCap: 'round',
        lineJoin: 'round',
        x: 0,
        y: 0,
        opacity: 1
      };

      setPaths(prev => prev.concat([
        {
          points: finished,
          stroke: strokeColor,
          strokeWidth,
          lineCap: 'round',
          lineJoin: 'round'
        }
      ]));

      if (onPathComplete) onPathComplete(pathElement);
    }

    currentPathRef.current = [];
    lastPointRef.current = null;
    setCurrentPath([]);
  }, [isActive, strokeColor, strokeWidth, onPathComplete]);

  // Clear paths when tool becomes inactive
  useEffect(() => {
    if (!isActive) {
      setPaths([]);
      setCurrentPath([]);
      currentPathRef.current = [];
      lastPointRef.current = null;
      isDrawingRef.current = false;
    }
  }, [isActive]);

  if (!isActive) return null;

  return (
    <>
      {/* Invisible rect to capture drawing events */}
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill="transparent"
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
        onMouseMove={handleMouseMove}
        onTouchMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchEnd={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchCancel={handleMouseUp}
      />

      {/* Completed paths */}
      {paths.map((p, i) => (
        <Line
          key={`completed-mobile-${i}`}
          points={p.points}
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          lineCap={p.lineCap}
          lineJoin={p.lineJoin}
          listening={false}
          opacity={0.9}
        />
      ))}

      {/* Current drawing */}
      {currentPath.length > 0 && (
        <Line
          points={currentPath}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          lineCap="round"
          lineJoin="round"
          listening={false}
          opacity={1}
        />
      )}
    </>
  );
}