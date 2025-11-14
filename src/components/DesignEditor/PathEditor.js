import { useMemo, useCallback, useState } from 'react';
import { Layer, Group, Circle, Line, Text, Rect } from 'react-konva';

// Utility functions
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const reflect = (anchor, point) => ({
  x: anchor.x + (anchor.x - point.x),
  y: anchor.y + (anchor.y - point.y)
});

/**
 * PathEditor - Illustrator-style path editing
 * - Shows editable anchors and handles for a selected path element
 * - Alt+Click to delete points
 * - Double-click to toggle smooth/corner
 * - Drag handles to adjust curves
 * - Alt+Drag to break handle symmetry
 * - Accounts for element transformations (position, scale, rotation)
 */
export default function PathEditor({ element, onChange }) {
  const points = element?.nodes || [];
  const [hoveredPointIdx, setHoveredPointIdx] = useState(null);
  const [mode, setMode] = useState('edit'); // 'edit' | 'delete'

  // Get transformation properties from element
  const elementX = element?.x || 0;
  const elementY = element?.y || 0;
  const elementScaleX = element?.scaleX || 1;
  const elementScaleY = element?.scaleY || 1;
  const elementRotation = element?.rotation || 0;

  // Helper function to transform a point from local to world coordinates
  const transformPoint = useCallback((localPoint) => {
    const { x, y } = localPoint;

    // Apply scale
    const scaledX = x * elementScaleX;
    const scaledY = y * elementScaleY;

    // Apply rotation
    const radians = (elementRotation * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);

    const rotatedX = scaledX * cos - scaledY * sin;
    const rotatedY = scaledX * sin + scaledY * cos;

    // Apply translation
    return {
      x: rotatedX + elementX,
      y: rotatedY + elementY
    };
  }, [elementX, elementY, elementScaleX, elementScaleY, elementRotation]);

  // Helper function to transform a point from world to local coordinates
  const inverseTransformPoint = useCallback((worldPoint) => {
    const { x, y } = worldPoint;

    // Remove translation
    const translatedX = x - elementX;
    const translatedY = y - elementY;

    // Remove rotation
    const radians = -(elementRotation * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);

    const rotatedX = translatedX * cos - translatedY * sin;
    const rotatedY = translatedX * sin + translatedY * cos;

    // Remove scale
    return {
      x: rotatedX / elementScaleX,
      y: rotatedY / elementScaleY
    };
  }, [elementX, elementY, elementScaleX, elementScaleY, elementRotation]);

  const toSvgPath = useCallback((pts, closed) => {
    if (!pts || pts.length === 0) return '';
    const first = pts[0];
    let d = `M ${first.x} ${first.y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const c1 = prev.handleOut ? prev.handleOut : { x: prev.x, y: prev.y };
      const c2 = curr.handleIn ? curr.handleIn : { x: curr.x, y: curr.y };
      d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${curr.x} ${curr.y}`;
    }
    if (element.closed && pts.length > 1) {
      const last = pts[pts.length - 1];
      const c1 = last.handleOut ? last.handleOut : { x: last.x, y: last.y };
      const c2 = first.handleIn ? first.handleIn : { x: first.x, y: first.y };
      d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${first.x} ${first.y} Z`;
    }
    return d;
  }, [element.closed]);

  const update = useCallback((nextPts) => {
    const svgPath = toSvgPath(nextPts, !!element.closed);
    onChange({ nodes: nextPts, svgPath });
  }, [onChange, toSvgPath, element.closed]);

  const onAnchorDragMove = useCallback((idx, e) => {
    const worldPos = e.target.position();
    const localPos = inverseTransformPoint(worldPos);

    const arr = points.slice();
    const p = { ...arr[idx] };
    const dx = localPos.x - p.x;
    const dy = localPos.y - p.y;
    const moveHandle = (h) => (h ? { x: h.x + dx, y: h.y + dy } : null);
    arr[idx] = { ...p, x: localPos.x, y: localPos.y, handleIn: moveHandle(p.handleIn), handleOut: moveHandle(p.handleOut) };
    update(arr);
  }, [points, update, inverseTransformPoint]);

  const onHandleDragMove = useCallback((idx, which, e) => {
    const worldPos = e.target.position();
    const localPos = inverseTransformPoint(worldPos);

    const arr = points.slice();
    const a = { ...arr[idx] };

    if (which === 'in') {
      a.handleIn = localPos;
      // Mirror if smooth and not holding Alt
      if (a.type === 'smooth' && !e.evt?.altKey) {
        a.handleOut = reflect(a, localPos);
      } else if (e.evt?.altKey) {
        a.type = 'corner'; // Break symmetry
      }
    } else {
      a.handleOut = localPos;
      // Mirror if smooth and not holding Alt
      if (a.type === 'smooth' && !e.evt?.altKey) {
        a.handleIn = reflect(a, localPos);
      } else if (e.evt?.altKey) {
        a.type = 'corner'; // Break symmetry
      }
    }
    arr[idx] = a;
    update(arr);
  }, [points, update, inverseTransformPoint]);

  const onAnchorClick = useCallback((idx, e) => {
    if (e.evt.altKey) {
      // Alt+Click: Delete point
      if (points.length <= 2) {
        // Can't delete if only 2 points left
        return;
      }
      const arr = points.filter((_, i) => i !== idx);
      update(arr);
    }
  }, [points, update]);

  const onAnchorDoubleClick = useCallback((idx) => {
    const arr = points.slice();
    const a = { ...arr[idx] };

    if (a.type === 'smooth') {
      // Convert to corner
      a.type = 'corner';
      a.handleIn = null;
      a.handleOut = null;
    } else {
      // Convert to smooth
      a.type = 'smooth';
      const handleLength = 40;
      a.handleIn = { x: a.x - handleLength, y: a.y };
      a.handleOut = { x: a.x + handleLength, y: a.y };
    }

    arr[idx] = a;
    update(arr);
  }, [points, update]);

  const onAnchorMouseMove = useCallback((idx, e) => {
    const isAltPressed = e.evt?.altKey;
    setHoveredPointIdx(idx);
    setMode(isAltPressed ? 'delete' : 'edit');
  }, []);

  const onAnchorMouseLeave = useCallback(() => {
    setHoveredPointIdx(null);
    setMode('edit');
  }, []);

  const controls = useMemo(() => points.map((pt, idx) => {
    // Transform the anchor point to world coordinates
    const worldAnchor = transformPoint(pt);

    return (
      <Group key={`pe-${idx}`}>
        {pt.handleIn && (
          <>
            {(() => {
              const worldHandleIn = transformPoint(pt.handleIn);
              return (
                <>
                  <Line
                    points={[worldAnchor.x, worldAnchor.y, worldHandleIn.x, worldHandleIn.y]}
                    stroke="#10b981"
                    strokeWidth={1.5}
                    dash={[5, 3]}
                    listening={false}
                  />
                  <Circle
                    x={worldHandleIn.x}
                    y={worldHandleIn.y}
                    radius={5}
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth={2}
                    shadowColor="#000000"
                    shadowBlur={3}
                    shadowOpacity={0.2}
                    draggable
                    onDragMove={(e) => onHandleDragMove(idx, 'in', e)}
                  />
                </>
              );
            })()}
          </>
        )}
        {pt.handleOut && (
          <>
            {(() => {
              const worldHandleOut = transformPoint(pt.handleOut);
              return (
                <>
                  <Line
                    points={[worldAnchor.x, worldAnchor.y, worldHandleOut.x, worldHandleOut.y]}
                    stroke="#f59e0b"
                    strokeWidth={1.5}
                    dash={[5, 3]}
                    listening={false}
                  />
                  <Circle
                    x={worldHandleOut.x}
                    y={worldHandleOut.y}
                    radius={5}
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth={2}
                    shadowColor="#000000"
                    shadowBlur={3}
                    shadowOpacity={0.2}
                    draggable
                    onDragMove={(e) => onHandleDragMove(idx, 'out', e)}
                  />
                </>
              );
            })()}
          </>
        )}

        {/* Delete indicator ring */}
        {hoveredPointIdx === idx && mode === 'delete' && (
          <Circle
            x={worldAnchor.x}
            y={worldAnchor.y}
            radius={12}
            stroke="#ef4444"
            strokeWidth={2}
            listening={false}
          />
        )}

        <Circle
          x={worldAnchor.x}
          y={worldAnchor.y}
          radius={7}
          fill="#2563eb"
          stroke="#fff"
          strokeWidth={2}
          shadowColor="#000000"
          shadowBlur={4}
          shadowOpacity={0.3}
          draggable
          onClick={(e) => onAnchorClick(idx, e)}
          onDblClick={() => onAnchorDoubleClick(idx)}
          onDragMove={(e) => onAnchorDragMove(idx, e)}
          onMouseMove={(e) => onAnchorMouseMove(idx, e)}
          onMouseLeave={onAnchorMouseLeave}
        />
      </Group>
    );
  }), [points, hoveredPointIdx, mode, onHandleDragMove, onAnchorDragMove, onAnchorClick, onAnchorDoubleClick, onAnchorMouseMove, onAnchorMouseLeave, transformPoint]);

  if (!element) return null;
  return (
    <Layer listening={true}>
      {controls}

      {/* Mode indicator */}
      {mode === 'delete' && hoveredPointIdx !== null && (
        <Group>
          <Rect
            x={10}
            y={10}
            width={180}
            height={30}
            fill="rgba(239, 68, 68, 0.9)"
            cornerRadius={4}
            listening={false}
          />
          <Text
            x={20}
            y={17}
            width={160}
            text="Alt+Click to delete point"
            fontSize={12}
            fill="#ffffff"
            fontStyle="bold"
            listening={false}
          />
        </Group>
      )}

      {/* Help text */}
      {mode === 'edit' && hoveredPointIdx === null && (
        <Group>
          <Rect
            x={10}
            y={10}
            width={280}
            height={50}
            fill="rgba(0, 0, 0, 0.75)"
            cornerRadius={4}
            listening={false}
          />
          <Text
            x={20}
            y={18}
            width={260}
            text={
              "• Alt+Click point to delete\n" +
              "• Double-click to toggle smooth/corner\n" +
              "• Alt+Drag handle to break symmetry"
            }
            fontSize={11}
            lineHeight={1.4}
            fill="#e5e7eb"
            listening={false}
          />
        </Group>
      )}
    </Layer>
  );
}
