import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Layer, Shape, Circle, Line, Rect, Group } from 'react-konva';

// Helpers
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const reflect = (anchor, p) => ({ x: anchor.x + (anchor.x - p.x), y: anchor.y + (anchor.y - p.y) });
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const len = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const pointAt = (origin, r, theta) => ({ x: origin.x + r * Math.cos(theta), y: origin.y + r * Math.sin(theta) });
const roundTo = (rad, stepRad) => Math.round(rad / stepRad) * stepRad;

function toSvgPath(points, closed) {
  if (!points || points.length === 0) return '';
  const first = points[0];
  let d = `M ${first.x} ${first.y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const c1 = prev.handleOut ? prev.handleOut : { x: prev.x, y: prev.y };
    const c2 = curr.handleIn ? curr.handleIn : { x: curr.x, y: curr.y };
    d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${curr.x} ${curr.y}`;
  }
  if (closed && points.length > 1) {
    const last = points[points.length - 1];
    const c1 = last.handleOut ? last.handleOut : { x: last.x, y: last.y };
    const c2 = first.handleIn ? first.handleIn : { x: first.x, y: first.y };
    d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${first.x} ${first.y} Z`;
  }
  return d;
}

// Constrain drag position to 45° increments when Shift is held (mobile: use double tap)
function constrainedHandle(anchor, raw, constrained = false) {
  if (!constrained) return raw;
  const theta = angle(anchor, raw);
  const r = len(anchor, raw);
  const step = Math.PI / 4; // 45°
  const t = roundTo(theta, step);
  return pointAt(anchor, r, t);
}

export default function PenToolMobile({ width, height, onPathComplete, wrapperRef, stageRef }) {
  // Get actual stage position and scale
  const getStageTransform = () => {
    if (!stageRef?.current) return { x: 0, y: 0, scaleX: 1, scaleY: 1 };
    const stage = stageRef.current;
    return {
      x: stage.x(),
      y: stage.y(),
      scaleX: stage.scaleX(),
      scaleY: stage.scaleY()
    };
  };
  const [points, setPoints] = useState([]); // {x,y,handleIn?,handleOut?,type:'corner'|'smooth'}
  const [closed, setClosed] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [constrainMode, setConstrainMode] = useState(false); // Mobile equivalent of shift key

  const [dragState, setDragState] = useState(null);
  // dragState: null | {mode:'placing', idx:number} | {mode:'point', idx:number, start:{x,y}} | {mode:'handle', idx:number, which:'in'|'out'}

  const overlayRef = useRef(null);
  const lastTapTime = useRef(0);

  const pointerPos = useCallback((e) => {
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    const transform = getStageTransform();
    
    // Convert screen coordinates to canvas coordinates and constrain within bounds
    const x = Math.max(0, Math.min((pointer.x - transform.x) / transform.scaleX, width));
    const y = Math.max(0, Math.min((pointer.y - transform.y) / transform.scaleY, height));
    
    return { x, y };
  }, [width, height]);
  const canClose = points.length >= 2;

  // Finish helpers
  const finish = useCallback((forceClosed = closed) => {
    if (points.length < 2) return;
    
    // Points are already in canvas coordinates, no adjustment needed
    const svgPath = toSvgPath(points, forceClosed);
    onPathComplete?.({
      type: 'path',
      svgPath,
      stroke: '#000000',
      strokeWidth: 2,
      fill: forceClosed ? '#d3d3d3' : 'transparent',
      closed: forceClosed,
      nodes: points,
      x: 0,
      y: 0
    });
    // Reset tool state
    setPoints([]);
    setClosed(false);
    setSelectedIdx(null);
    setDragState(null);
  }, [points, closed, onPathComplete]);

  // Mobile-specific touch handlers
  const handleOverlayTouchStart = useCallback((e) => {
    e.evt.preventDefault();
    const pos = pointerPos(e);
    const currentTime = Date.now();
    const timeDiff = currentTime - lastTapTime.current;
    
    // Double tap detection for constraint mode
    if (timeDiff < 300) {
      setConstrainMode(prev => !prev);
      return;
    }
    lastTapTime.current = currentTime;

    // Hit test: close if near first point
    if (canClose && dist(pos, points[0]) < 15) { // Larger hit area for mobile
      setClosed(true);
      finish(true);
      return;
    }

    // Add new anchor
    const newPt = { x: pos.x, y: pos.y, handleIn: null, handleOut: null, type: 'corner' };
    setPoints((prev) => {
      const arr = [...prev, newPt];
      setSelectedIdx(arr.length - 1);
      setDragState({ mode: 'placing', idx: arr.length - 1 });
      return arr;
    });
  }, [pointerPos, canClose, points, finish]);

  const handleOverlayTouchMove = useCallback((e) => {
    if (!dragState || dragState.mode !== 'placing') return;
    e.evt.preventDefault();
    const idx = dragState.idx;
    const pos = pointerPos(e);
    setPoints((prev) => {
      const arr = prev.slice();
      const anchor = arr[idx];
      if (!anchor) return prev;

      // First point: dragging defines handleOut.
      if (idx === 0) {
        const h = constrainedHandle(anchor, pos, constrainMode);
        arr[idx] = { ...anchor, handleOut: h, type: 'smooth' };
      } else {
        // Subsequent points: dragging defines handleIn, and the opposite mirrored handleOut.
        const hIn = constrainedHandle(anchor, pos, constrainMode);
        const mirrored = reflect(anchor, hIn);
        arr[idx] = { ...anchor, handleIn: hIn, handleOut: mirrored || null, type: 'smooth' };
      }
      return arr;
    });
  }, [dragState, pointerPos, constrainMode]);

  const handleOverlayTouchEnd = useCallback(() => {
    if (dragState?.mode === 'placing') setDragState(null);
  }, [dragState]);

  // Anchor drag for mobile
  const onAnchorDragMove = useCallback((idx, e) => {
    const { x, y } = e.target.position();
    setPoints((prev) => {
      const arr = prev.slice();
      const p = arr[idx];
      if (!p) return prev;
      const dx = x - p.x;
      const dy = y - p.y;
      const moveHandle = (h) => (h ? { x: h.x + dx, y: h.y + dy } : null);
      arr[idx] = {
        ...p,
        x, y,
        handleIn: moveHandle(p.handleIn),
        handleOut: moveHandle(p.handleOut),
      };
      return arr;
    });
  }, []);

  // Handle drag for mobile
  const onHandleDragMove = useCallback((idx, which, e) => {
    const pos = e.target.position();
    setPoints((prev) => {
      const arr = prev.slice();
      const a = arr[idx];
      if (!a) return prev;
      const anchor = { x: a.x, y: a.y };
      // Constrain if constraint mode is active
      const cPos = constrainedHandle(anchor, pos, constrainMode);
      if (which === 'in') {
        const next = { ...a, handleIn: cPos };
        // Mirror for smooth
        if (a.type === 'smooth') next.handleOut = reflect(anchor, cPos);
        else next.type = 'corner';
        arr[idx] = next;
      } else {
        const next = { ...a, handleOut: cPos };
        if (a.type === 'smooth') next.handleIn = reflect(anchor, cPos);
        else next.type = 'corner';
        arr[idx] = next;
      }
      return arr;
    });
  }, [constrainMode]);

  // Toggle corner/smooth on double tap
  const onAnchorDoubleTap = useCallback((idx) => {
    setPoints((prev) => {
      const arr = prev.slice();
      const a = arr[idx];
      if (!a) return prev;
      if (a.type === 'smooth') {
        // Convert to corner: remove handles
        arr[idx] = { ...a, type: 'corner', handleIn: null, handleOut: null };
      } else {
        // Convert to smooth: create symmetric short handles
        const h = 40;
        arr[idx] = {
          ...a,
          type: 'smooth',
          handleIn: { x: a.x - h, y: a.y },
          handleOut: { x: a.x + h, y: a.y },
        };
      }
      return arr;
    });
  }, []);

  // Preview path drawing (while editing)
  const previewSceneFunc = useCallback((ctx, shape) => {
    if (points.length === 0) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const c1 = prev.handleOut ? prev.handleOut : { x: prev.x, y: prev.y };
      const c2 = curr.handleIn ? curr.handleIn : { x: curr.x, y: curr.y };
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, curr.x, curr.y);
    }
    if (closed && points.length > 1) {
      const last = points[points.length - 1];
      const first = points[0];
      const c1 = last.handleOut ? last.handleOut : { x: last.x, y: last.y };
      const c2 = first.handleIn ? first.handleIn : { x: first.x, y: first.y };
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, first.x, first.y);
    }
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (closed) {
      ctx.fillStyle = 'rgba(211,211,211,0.25)';
      ctx.fill();
    }
  }, [points, closed]);

  // UI bits with larger touch targets for mobile
  const handles = useMemo(() => (
    points.map((pt, idx) => (
      <Group key={`g-${idx}`}>
        {/* Handle lines */}
        {pt.handleIn && (
          <>
            <Line points={[pt.x, pt.y, pt.handleIn.x, pt.handleIn.y]} stroke="#10b981" strokeWidth={1} dash={[4, 4]} />
            <Circle
              x={pt.handleIn.x} y={pt.handleIn.y} radius={8} fill="#10b981" draggable // Larger for mobile
              onDragMove={(e) => onHandleDragMove(idx, 'in', e)}
            />
          </>
        )}
        {pt.handleOut && (
          <>
            <Line points={[pt.x, pt.y, pt.handleOut.x, pt.handleOut.y]} stroke="#f59e0b" strokeWidth={1} dash={[4, 4]} />
            <Circle
              x={pt.handleOut.x} y={pt.handleOut.y} radius={8} fill="#f59e0b" draggable // Larger for mobile
              onDragMove={(e) => onHandleDragMove(idx, 'out', e)}
            />
          </>
        )}
        {/* Anchor */}
        <Circle
          x={pt.x} y={pt.y}
          radius={selectedIdx === idx ? 10 : 9} // Larger for mobile
          fill={selectedIdx === idx ? '#3b82f6' : '#2563eb'}
          stroke="#fff" strokeWidth={selectedIdx === idx ? 2 : 1}
          draggable
          onTouchStart={() => setSelectedIdx(idx)}
          onDblTap={() => onAnchorDoubleTap(idx)}
          onDragMove={(e) => onAnchorDragMove(idx, e)}
        />
      </Group>
    ))
  ), [points, selectedIdx, onHandleDragMove, onAnchorDragMove, onAnchorDoubleTap]);

  return (
    <Layer>
      {/* Constraint mode indicator */}
      {constrainMode && (
        <Rect
          x={10} y={10} width={120} height={30}
          fill="rgba(59, 130, 246, 0.8)" cornerRadius={4}
        />
      )}
      {constrainMode && (
        <Line
          points={[15, 25, 125, 25]}
          stroke="#ffffff" strokeWidth={2}
        />
      )}

      {/* Preview path */}
      <Shape sceneFunc={previewSceneFunc} listening={false} />

      {/* Anchors + handles - these can be outside canvas */}
      {handles}

      {/* Invisible overlay to capture touches for adding points */}
      <Rect
        ref={overlayRef}
        width={width}
        height={height}
        fill="rgba(0,0,0,0)"
        onTouchStart={handleOverlayTouchStart}
        onTouchMove={handleOverlayTouchMove}
        onTouchEnd={handleOverlayTouchEnd}
      />
    </Layer>
  );
}