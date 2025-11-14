import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Layer, Shape, Circle, Line, Rect, Group } from 'react-konva';

// Utility functions
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const length = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const pointAt = (origin, radius, theta) => ({
  x: origin.x + radius * Math.cos(theta),
  y: origin.y + radius * Math.sin(theta)
});
const reflect = (anchor, point) => ({
  x: anchor.x + (anchor.x - point.x),
  y: anchor.y + (anchor.y - point.y)
});
const constrainAngle = (anchor, point, shiftKey) => {
  if (!shiftKey) return point;
  const theta = angle(anchor, point);
  const radius = length(anchor, point);
  const step = Math.PI / 4;
  const constrainedTheta = Math.round(theta / step) * step;
  return pointAt(anchor, radius, constrainedTheta);
};

// Calculate bounding box of points
const getBoundingBox = (points) => {
  if (!points || points.length === 0) return { minX: 0, minY: 0, maxX: 0, maxY: 0 };

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  points.forEach(p => {
    // Check anchor point
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);

    // Check handle points
    if (p.handleIn) {
      minX = Math.min(minX, p.handleIn.x);
      minY = Math.min(minY, p.handleIn.y);
      maxX = Math.max(maxX, p.handleIn.x);
      maxY = Math.max(maxY, p.handleIn.y);
    }
    if (p.handleOut) {
      minX = Math.min(minX, p.handleOut.x);
      minY = Math.min(minY, p.handleOut.y);
      maxX = Math.max(maxX, p.handleOut.x);
      maxY = Math.max(maxY, p.handleOut.y);
    }
  });

  return { minX, minY, maxX, maxY };
};

// Convert points to SVG path, offsetting to make bbox start at (0,0)
const toSVGPath = (points, closed, offset = { x: 0, y: 0 }) => {
  if (!points || points.length === 0) return '';

  const first = points[0];
  let d = `M ${first.x - offset.x} ${first.y - offset.y}`;

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const c1 = prev.handleOut || { x: prev.x, y: prev.y };
    const c2 = curr.handleIn || { x: curr.x, y: curr.y };
    d += ` C ${c1.x - offset.x} ${c1.y - offset.y}, ${c2.x - offset.x} ${c2.y - offset.y}, ${curr.x - offset.x} ${curr.y - offset.y}`;
  }

  if (closed && points.length > 1) {
    const last = points[points.length - 1];
    const c1 = last.handleOut || { x: last.x, y: last.y };
    const c2 = first.handleIn || { x: first.x, y: first.y };
    d += ` C ${c1.x - offset.x} ${c1.y - offset.y}, ${c2.x - offset.x} ${c2.y - offset.y}, ${first.x - offset.x} ${first.y - offset.y} Z`;
  }

  return d;
};

/**
 * Illustrator-style Pen Tool
 *
 * Features:
 * - Click to add points
 * - Drag after click to create curve handles
 * - Alt+Click on point to delete it
 * - Click on segment to add point
 * - Shift to constrain angles
 * - Alt to break handle symmetry
 * - Double-click to toggle smooth/corner
 * - Enter to finish, Escape to cancel
 */
export default function PenTool({ width, height, onPathComplete }) {
  const [points, setPoints] = useState([]);
  const [closed, setClosed] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);

  const overlayRef = useRef(null);
  const lastMoveTimeRef = useRef(0);
  const rafIdRef = useRef(null);

  const getPointerPosition = useCallback((e) => {
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();

    // Get stage transform properties
    const stageX = stage.x();
    const stageY = stage.y();
    const stageScale = stage.scaleX();

    // Convert screen coordinates to canvas coordinates
    return {
      x: (pointer.x - stageX) / stageScale,
      y: (pointer.y - stageY) / stageScale
    };
  }, []);

  const finish = useCallback((forceClosed = closed) => {
    if (points.length < 2) return;

    // Calculate bounding box
    const bbox = getBoundingBox(points);

    // Offset all points to make bbox start at (0,0)
    const offsetPoints = points.map(p => ({
      ...p,
      x: p.x - bbox.minX,
      y: p.y - bbox.minY,
      handleIn: p.handleIn ? { x: p.handleIn.x - bbox.minX, y: p.handleIn.y - bbox.minY } : null,
      handleOut: p.handleOut ? { x: p.handleOut.x - bbox.minX, y: p.handleOut.y - bbox.minY } : null
    }));

    const svgPath = toSVGPath(offsetPoints, forceClosed);

    onPathComplete?.({
      type: 'path',
      svgPath,
      stroke: '#000000',
      strokeWidth: 2,
      fill: forceClosed ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
      closed: forceClosed,
      nodes: offsetPoints,
      x: bbox.minX,        // Element position at bbox top-left
      y: bbox.minY,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      scaleX: 1,
      scaleY: 1
    });

    // Reset state
    setPoints([]);
    setClosed(false);
    setSelectedIdx(null);
    setIsDragging(false);
    setDragStart(null);
  }, [points, closed, onPathComplete]);

  const deletePoint = useCallback((index) => {
    if (points.length <= 2) {
      // If only 2 points left, cancel the path
      setPoints([]);
      setClosed(false);
      setSelectedIdx(null);
      return;
    }

    setPoints(prev => {
      const newPoints = prev.filter((_, i) => i !== index);
      return newPoints;
    });

    setSelectedIdx(null);
  }, [points.length]);

  const handleCanvasClick = useCallback((e) => {
    if (isDragging) return;

    const pos = getPointerPosition(e);
    const isAltPressed = e.evt.altKey;

    // Check if clicking on existing point (for deletion with Alt)
    const clickedPointIdx = points.findIndex(p => distance(pos, p) < 10);

    if (clickedPointIdx !== -1 && isAltPressed) {
      // Alt+Click: Delete point
      deletePoint(clickedPointIdx);
      return;
    }

    // Check if clicking on first point to close path
    if (points.length >= 2 && distance(pos, points[0]) < 15) {
      setClosed(true);
      finish(true);
      return;
    }

    // Check if clicking on existing point (select it)
    if (clickedPointIdx !== -1) {
      setSelectedIdx(clickedPointIdx);
      return;
    }

    // TODO: Check if clicking on path segment to add point (future enhancement)

    // Add new point
    const newPoint = { x: pos.x, y: pos.y, handleIn: null, handleOut: null, type: 'corner' };
    setPoints(prev => {
      const newPoints = [...prev, newPoint];
      setSelectedIdx(newPoints.length - 1);
      return newPoints;
    });

    setIsDragging(true);
    setDragStart(pos);
  }, [isDragging, getPointerPosition, points, finish, deletePoint]);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging || !dragStart || selectedIdx === null) return;

    // Throttle on mobile for better performance - only update every 16ms (60fps max)
    const now = Date.now();
    const mobile = isMobile.current;
    if (mobile && now - lastMoveTimeRef.current < 16) return;
    lastMoveTimeRef.current = now;

    const pos = getPointerPosition(e);
    const constrainedPos = constrainAngle(points[selectedIdx], pos, e.evt.shiftKey);

    // Use RAF to batch updates on mobile
    if (mobile) {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
      rafIdRef.current = requestAnimationFrame(() => {
        setPoints(prev => {
          const newPoints = [...prev];
          const point = newPoints[selectedIdx];

          if (selectedIdx === 0) {
            // First point: create handleOut
            point.handleOut = constrainedPos;
            point.type = 'smooth';
          } else {
            // Other points: create handleIn and mirror to handleOut
            point.handleIn = constrainedPos;
            if (!e.evt.altKey) {
              point.handleOut = reflect(point, constrainedPos);
              point.type = 'smooth';
            } else {
              point.type = 'corner';
            }
          }

          return newPoints;
        });
      });
    } else {
      // Desktop: no throttling needed
      setPoints(prev => {
        const newPoints = [...prev];
        const point = newPoints[selectedIdx];

        if (selectedIdx === 0) {
          // First point: create handleOut
          point.handleOut = constrainedPos;
          point.type = 'smooth';
        } else {
          // Other points: create handleIn and mirror to handleOut
          point.handleIn = constrainedPos;
          if (!e.evt.altKey) {
            point.handleOut = reflect(point, constrainedPos);
            point.type = 'smooth';
          } else {
            point.type = 'corner';
          }
        }

        return newPoints;
      });
    }
  }, [isDragging, dragStart, selectedIdx, points, getPointerPosition]);


  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragStart(null);
    // Cancel any pending RAF updates
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const handlePointDrag = useCallback((pointIndex, e) => {
    const pos = e.target.position();

    setPoints(prev => {
      const newPoints = [...prev];
      const point = newPoints[pointIndex];
      const dx = pos.x - point.x;
      const dy = pos.y - point.y;

      point.x = pos.x;
      point.y = pos.y;

      if (point.handleIn) {
        point.handleIn.x += dx;
        point.handleIn.y += dy;
      }
      if (point.handleOut) {
        point.handleOut.x += dx;
        point.handleOut.y += dy;
      }

      return newPoints;
    });
  }, []);

  const handleHandleDrag = useCallback((pointIndex, handleType, e) => {
    const pos = e.target.position();

    setPoints(prev => {
      const newPoints = [...prev];
      const point = newPoints[pointIndex];
      const constrainedPos = constrainAngle(point, pos, e.evt?.shiftKey);

      if (handleType === 'in') {
        point.handleIn = constrainedPos;
        if (point.type === 'smooth' && !e.evt?.altKey) {
          point.handleOut = reflect(point, constrainedPos);
        } else if (e.evt?.altKey) {
          point.type = 'corner'; // Break handle symmetry
        }
      } else {
        point.handleOut = constrainedPos;
        if (point.type === 'smooth' && !e.evt?.altKey) {
          point.handleIn = reflect(point, constrainedPos);
        } else if (e.evt?.altKey) {
          point.type = 'corner'; // Break handle symmetry
        }
      }

      return newPoints;
    });
  }, []);

  const handleHandleDragStart = useCallback(() => {
    if (overlayRef.current) {
      overlayRef.current.listening(false);
    }
  }, []);

  const handleHandleDragEnd = useCallback(() => {
    if (overlayRef.current) {
      overlayRef.current.listening(true);
    }
  }, []);

  const handlePointDoubleClick = useCallback((pointIndex) => {
    setPoints(prev => {
      const newPoints = [...prev];
      const point = newPoints[pointIndex];

      if (point.type === 'smooth') {
        point.type = 'corner';
        point.handleIn = null;
        point.handleOut = null;
      } else {
        point.type = 'smooth';
        const handleLength = 40;
        point.handleIn = { x: point.x - handleLength, y: point.y };
        point.handleOut = { x: point.x + handleLength, y: point.y };
      }

      return newPoints;
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.key) {
        case 'Enter':
          e.preventDefault();
          finish(false);
          break;
        case 'Escape':
          e.preventDefault();
          setPoints([]);
          setClosed(false);
          setSelectedIdx(null);
          setIsDragging(false);
          setDragStart(null);
          break;
        case 'Backspace':
        case 'Delete':
          e.preventDefault();
          if (selectedIdx !== null) {
            deletePoint(selectedIdx);
          } else if (points.length > 0) {
            setPoints(prev => prev.slice(0, -1));
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [finish, points.length, selectedIdx, deletePoint]);

  // Cleanup RAF on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  // Detect if mobile for performance optimizations
  const isMobile = useRef(typeof window !== 'undefined' && window.innerWidth <= 768);

  // Render preview path (memoized for better performance)
  const previewSceneFunc = useMemo(() => {
    return (ctx) => {
      if (points.length === 0) return;

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const c1 = prev.handleOut || { x: prev.x, y: prev.y };
        const c2 = curr.handleIn || { x: curr.x, y: curr.y };
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, curr.x, curr.y);
      }

      if (closed && points.length > 1) {
        const last = points[points.length - 1];
        const first = points[0];
        const c1 = last.handleOut || { x: last.x, y: last.y };
        const c2 = first.handleIn || { x: first.x, y: first.y };
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, first.x, first.y);
      }

      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (closed) {
        ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
        ctx.fill();
      }
    };
  }, [points, closed]);

  // Render points and handles with mobile performance optimizations
  const renderPoints = useMemo(() => {
    const mobile = isMobile.current;

    return points.map((point, index) => {
      // On mobile during dragging, only show anchor points for better performance
      const simplifiedMode = mobile && isDragging;

      return (
        <Group key={index}>
          {/* Handle lines - skip during drag on mobile */}
          {!simplifiedMode && point.handleIn && (
            <>
              <Line
                points={[point.x, point.y, point.handleIn.x, point.handleIn.y]}
                stroke="#10b981"
                strokeWidth={mobile ? 2 : 1.5}
                dash={mobile ? null : [5, 3]} // Disable dash on mobile for performance
                listening={false}
                perfectDrawEnabled={false} // Faster rendering
              />
              <Circle
                x={point.handleIn.x}
                y={point.handleIn.y}
                radius={mobile ? 8 : 5} // Larger touch target on mobile
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth={2}
                // Remove shadows on mobile for performance
                shadowColor={mobile ? undefined : "#000000"}
                shadowBlur={mobile ? undefined : 3}
                shadowOpacity={mobile ? undefined : 0.2}
                draggable
                onDragStart={handleHandleDragStart}
                onDragMove={(e) => handleHandleDrag(index, 'in', e)}
                onDragEnd={handleHandleDragEnd}
                perfectDrawEnabled={false}
              />
            </>
          )}

          {!simplifiedMode && point.handleOut && (
            <>
              <Line
                points={[point.x, point.y, point.handleOut.x, point.handleOut.y]}
                stroke="#f59e0b"
                strokeWidth={mobile ? 2 : 1.5}
                dash={mobile ? null : [5, 3]} // Disable dash on mobile for performance
                listening={false}
                perfectDrawEnabled={false}
              />
              <Circle
                x={point.handleOut.x}
                y={point.handleOut.y}
                radius={mobile ? 8 : 5} // Larger touch target on mobile
                fill="#f59e0b"
                stroke="#ffffff"
                strokeWidth={2}
                // Remove shadows on mobile for performance
                shadowColor={mobile ? undefined : "#000000"}
                shadowBlur={mobile ? undefined : 3}
                shadowOpacity={mobile ? undefined : 0.2}
                draggable
                onDragStart={handleHandleDragStart}
                onDragMove={(e) => handleHandleDrag(index, 'out', e)}
                onDragEnd={handleHandleDragEnd}
                perfectDrawEnabled={false}
              />
            </>
          )}

          {/* Anchor point */}
          <Circle
            x={point.x}
            y={point.y}
            radius={mobile ? (selectedIdx === index ? 10 : 9) : (selectedIdx === index ? 7 : 6)} // Larger on mobile
            fill={index === 0 && points.length >= 2 ? "#ef4444" : "#3b82f6"}
            stroke="#ffffff"
            strokeWidth={2}
            // Remove shadows on mobile for performance
            shadowColor={mobile ? undefined : "#000000"}
            shadowBlur={mobile ? undefined : 4}
            shadowOpacity={mobile ? undefined : 0.3}
            draggable
            onMouseDown={() => setSelectedIdx(index)}
            onTouchStart={() => setSelectedIdx(index)}
            onDragMove={(e) => handlePointDrag(index, e)}
            onDblClick={() => handlePointDoubleClick(index)}
            onDblTap={() => handlePointDoubleClick(index)}
            perfectDrawEnabled={false}
          />
        </Group>
      );
    });
  }, [points, selectedIdx, isDragging, handleHandleDrag, handlePointDrag, handlePointDoubleClick, handleHandleDragStart, handleHandleDragEnd]);

  return (
    <Layer>
      {/* Preview path */}
      <Shape
        sceneFunc={previewSceneFunc}
        listening={false}
        perfectDrawEnabled={false} // Faster rendering on mobile
      />

      {/* Points and handles */}
      {renderPoints}

      {/* Invisible overlay for clicks and interactions */}
      <Rect
        ref={overlayRef}
        width={width}
        height={height}
        fill="transparent"
        onMouseDown={handleCanvasClick}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleCanvasClick}
        onTouchMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
        listening={true}
      />

    </Layer>
  );
}
