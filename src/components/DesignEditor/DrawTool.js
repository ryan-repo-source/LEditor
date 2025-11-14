// DrawTool.js - Professional Drawing Tool
import React, { useEffect, useRef, useState } from 'react';
import { Line, Circle } from 'react-konva';

export default function DrawTool({
  width,
  height,
  onPathComplete,
  strokeWidth = 2,
  strokeColor = '#000000',
  isActive = false,
  stageRef
}) {
  const [currentPath, setCurrentPath] = useState([]);
  const [cursorPos, setCursorPos] = useState(null);
  const isDrawingRef = useRef(false);
  const currentPathRef = useRef([]);
  const lastPointRef = useRef(null);

  useEffect(() => {
    if (!isActive || !stageRef?.current) return;

    const stage = stageRef.current;

    const getRelativePointerPosition = () => {
      const pos = stage.getPointerPosition();
      if (!pos) return null;
      const transform = stage.getAbsoluteTransform().copy().invert();
      return transform.point(pos);
    };

    const start = (e) => {
      e.evt.preventDefault();
      const pos = getRelativePointerPosition();
      if (!pos) return;
      
      isDrawingRef.current = true;
      currentPathRef.current = [pos.x, pos.y];
      lastPointRef.current = pos;
      setCurrentPath([pos.x, pos.y]);
    };

    const move = () => {
      const pos = getRelativePointerPosition();
      if (!pos) return;
      
      setCursorPos(pos);
      
      if (!isDrawingRef.current) return;
      
      const lastPoint = lastPointRef.current;
      if (lastPoint) {
        const dx = pos.x - lastPoint.x;
        const dy = pos.y - lastPoint.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 1) {
          const newPath = currentPathRef.current.concat([pos.x, pos.y]);
          currentPathRef.current = newPath;
          lastPointRef.current = pos;
          setCurrentPath(newPath);
        }
      }
    };

    const end = () => {
      if (!isDrawingRef.current) return;
      isDrawingRef.current = false;

      const finished = currentPathRef.current;
      if (finished.length >= 4) {
        const payload = {
          stageSpace: {
            type: 'line',
            points: finished,
            stroke: strokeColor,
            strokeWidth,
            lineCap: 'round',
            lineJoin: 'round',
            opacity: 1
          }
        };

        if (onPathComplete) onPathComplete(payload);
      }

      currentPathRef.current = [];
      lastPointRef.current = null;
      setCurrentPath([]);
    };

    const leave = () => {
      setCursorPos(null);
      if (isDrawingRef.current) end();
    };

    stage.on('mousedown touchstart', start);
    stage.on('mousemove touchmove', move);
    stage.on('mouseup touchend', end);
    stage.on('mouseleave', leave);

    return () => {
      stage.off('mousedown touchstart', start);
      stage.off('mousemove touchmove', move);
      stage.off('mouseup touchend', end);
      stage.off('mouseleave', leave);
    };
  }, [isActive, stageRef, strokeColor, strokeWidth, onPathComplete]);

  if (!isActive) return null;

  return (
    <>
      {currentPath.length > 0 && (
        <Line
          points={currentPath}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          lineCap="round"
          lineJoin="round"
          listening={false}
          tension={0.5}
          globalCompositeOperation="source-over"
        />
      )}
      
      {cursorPos && !isDrawingRef.current && (
        <Circle
          x={cursorPos.x}
          y={cursorPos.y}
          radius={strokeWidth / 2}
          fill={strokeColor}
          opacity={0.5}
          listening={false}
        />
      )}
    </>
  );
}
