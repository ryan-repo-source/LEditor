import React, { useMemo, useCallback } from 'react';
import { Layer, Group, Circle, Line } from 'react-konva';

/**
 * PathEditorMobile
 * - Shows editable anchors and handles for a selected path element
 * - Edits element.nodes and regenerates svgPath on change
 * - Accounts for element transformations (position, scale, rotation)
 * - Optimized for mobile touch interactions with larger touch targets
 */
export default function PathEditorMobile({ element, onChange }) {
  const points = element?.nodes || [];
  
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
    } else {
      a.handleOut = localPos;
    }
    arr[idx] = a;
    update(arr);
  }, [points, update, inverseTransformPoint]);

  const controls = useMemo(() => points.map((pt, idx) => {
    // Transform the anchor point to world coordinates
    const worldAnchor = transformPoint(pt);
    
    return (
      <Group key={`pe-mobile-${idx}`}>
        {pt.handleIn && (
          <>
            {(() => {
              const worldHandleIn = transformPoint(pt.handleIn);
              return (
                <>
                  <Line 
                    points={[worldAnchor.x, worldAnchor.y, worldHandleIn.x, worldHandleIn.y]} 
                    stroke="#10b981" 
                    strokeWidth={2} // Thicker for mobile visibility
                    dash={[6,6]} // Larger dash for mobile
                  />
                  <Circle 
                    x={worldHandleIn.x} 
                    y={worldHandleIn.y} 
                    radius={8} // Larger touch target for mobile
                    fill="#10b981" 
                    stroke="#ffffff"
                    strokeWidth={2}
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
                    strokeWidth={2} // Thicker for mobile visibility
                    dash={[6,6]} // Larger dash for mobile
                  />
                  <Circle 
                    x={worldHandleOut.x} 
                    y={worldHandleOut.y} 
                    radius={8} // Larger touch target for mobile
                    fill="#f59e0b" 
                    stroke="#ffffff"
                    strokeWidth={2}
                    draggable 
                    onDragMove={(e) => onHandleDragMove(idx, 'out', e)} 
                  />
                </>
              );
            })()}
          </>
        )}
        <Circle 
          x={worldAnchor.x} 
          y={worldAnchor.y} 
          radius={10} // Larger touch target for mobile
          fill="#2563eb" 
          stroke="#fff" 
          strokeWidth={2} // Thicker stroke for mobile visibility
          draggable 
          onDragMove={(e) => onAnchorDragMove(idx, e)} 
        />
      </Group>
    );
  }), [points, onHandleDragMove, onAnchorDragMove, transformPoint]);

  if (!element) return null;
  return (
    <Layer listening={!false}>
      {controls}
    </Layer>
  );
}