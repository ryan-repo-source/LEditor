import React from 'react';
import { Image as KonvaImage, Rect, Text, Circle, Line, Star, RegularPolygon, Group, Path } from 'react-konva';
import useImage from 'use-image';

// Regular image element component using Rect with fillPatternImage
export const ImageElement = ({ element, commonProps }) => {
  const [img] = useImage(element.src);

  if (!img) return null;

  // Compute dimensions preserving aspect ratio when one dimension is missing
  let width = element.width;
  let height = element.height;
  if (img) {
    const naturalW = img.width;
    const naturalH = img.height;
    if ((width == null || isNaN(width)) && typeof height === 'number') {
      // derive width from height
      width = (naturalW / naturalH) * height;
    } else if ((height == null || isNaN(height)) && typeof width === 'number') {
      // derive height from width
      height = (naturalH / naturalW) * width;
    }
  }

  const w = typeof width === 'number' ? width : (img ? img.width : 100);
  const h = typeof height === 'number' ? height : (img ? img.height : 100);
  const radius = element.cornerRadius || 0;
  const stroke = element.stroke || undefined;
  const strokeWidth = element.strokeWidth || 0;
  const opacity = element.opacity !== undefined ? element.opacity : 1;

  // Use Rect with fillPatternImage for proper property support
  return (
    <Rect
      {...commonProps}
      width={w}
      height={h}
      fillPatternImage={img}
      fillPatternScaleX={w / img.width}
      fillPatternScaleY={h / img.height}
      cornerRadius={radius}
      stroke={stroke}
      strokeWidth={strokeWidth}
      opacity={opacity}
    />
  );
};

// Shape with background image component
export const ShapeWithImage = ({ element, commonProps, shapeType }) => {
  const [img] = useImage(element.backgroundImage);

  if (!img) return null;

  const groupProps = { ...commonProps };
  if (shapeType === 'rect') {
    groupProps.width = element.width;
    groupProps.height = element.height;
  } else if (shapeType === 'circle') {
    groupProps.width = element.radius * 2;
    groupProps.height = element.radius * 2;
  } else if (shapeType === 'star') {
    groupProps.width = element.outerRadius * 2;
    groupProps.height = element.outerRadius * 2;
  } else if (shapeType === 'polygon') {
    groupProps.width = element.radius * 2;
    groupProps.height = element.radius * 2;
  } else if (shapeType === 'triangle') {
    groupProps.width = element.radius * Math.sqrt(3);
    groupProps.height = element.radius * 1.5;
  }

  return (
    <Group {...groupProps}>
      <Group
        clipFunc={(ctx) => {
          if (shapeType === 'rect') {
            const radius = element.cornerRadius || 0;
            if (radius > 0) {
              ctx.beginPath();
              ctx.roundRect(0, 0, element.width, element.height, radius);
            } else {
              ctx.rect(0, 0, element.width, element.height);
            }
          } else if (shapeType === 'circle') {
            ctx.arc(element.radius, element.radius, element.radius, 0, Math.PI * 2);
          } else if (shapeType === 'star') {
            // Create star path for clipping
            const outerRadius = element.outerRadius;
            const innerRadius = element.innerRadius;
            const numPoints = element.numPoints;
            ctx.beginPath();
            for (let i = 0; i < numPoints * 2; i++) {
              const radius = i % 2 === 0 ? outerRadius : innerRadius;
              const angle = (i * Math.PI) / numPoints - Math.PI / 2;
              const x = element.outerRadius + radius * Math.cos(angle);
              const y = element.outerRadius + radius * Math.sin(angle);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.closePath();
          } else if (shapeType === 'polygon') {
            // Create polygon path for clipping
            const radius = element.radius;
            const sides = element.sides;
            ctx.beginPath();
            for (let i = 0; i < sides; i++) {
              const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
              const x = radius + radius * Math.cos(angle);
              const y = radius + radius * Math.sin(angle);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.closePath();
          } else if (shapeType === 'triangle') {
            const radius = element.radius;
            const width = groupProps.width;
            const height = groupProps.height;
            ctx.beginPath();
            ctx.moveTo(width / 2, 0);
            ctx.lineTo(width, height);
            ctx.lineTo(0, height);
            ctx.closePath();
          }
        }}
      >
        <KonvaImage
          image={img}
          x={0}
          y={0}
          width={shapeType === 'rect' ? element.width :
            shapeType === 'circle' ? element.radius * 2 :
              shapeType === 'star' ? element.outerRadius * 2 :
                shapeType === 'triangle' ? groupProps.width :
                  element.radius * 2}
          height={shapeType === 'rect' ? element.height :
            shapeType === 'circle' ? element.radius * 2 :
              shapeType === 'star' ? element.outerRadius * 2 :
                shapeType === 'triangle' ? groupProps.height :
                  element.radius * 2}
          listening={false}
        />
      </Group>
      {/* Transparent overlay for selection */}
      {shapeType === 'rect' && (
        <Rect
          x={0}
          y={0}
          width={element.width}
          height={element.height}
          fill="transparent"
          cornerRadius={element.cornerRadius || 0}
        />
      )}
      {shapeType === 'circle' && (
        <Circle
          x={element.radius}
          y={element.radius}
          radius={element.radius}
          fill="transparent"
        />
      )}
      {shapeType === 'star' && (
        <Star
          x={element.outerRadius}
          y={element.outerRadius}
          numPoints={element.numPoints}
          innerRadius={element.innerRadius}
          outerRadius={element.outerRadius}
          fill="transparent"
        />
      )}
      {shapeType === 'polygon' && (
        <RegularPolygon
          x={element.radius}
          y={element.radius}
          sides={element.sides}
          radius={element.radius}
          fill="transparent"
        />
      )}
      {shapeType === 'triangle' && (
        <RegularPolygon
          x={groupProps.width / 2}
          y={element.radius}
          sides={3}
          radius={element.radius}
          fill="transparent"
        />
      )}
    </Group>
  );
};

// Main render element function
export const renderElement = (element, commonProps, key) => {
  switch (element.type) {
    case 'rect':
      if (element.backgroundImage) {
        return <ShapeWithImage key={key || element.id} element={element} commonProps={commonProps} shapeType="rect" />;
      }
      return (
        <Rect
          key={key || element.id}
          {...commonProps}
          width={element.width}
          height={element.height}
          fill={element.fill}
          opacity={element.opacity}
          cornerRadius={element.cornerRadius || 0}
        />
      );
    case 'circle':
      if (element.backgroundImage) {
        return <ShapeWithImage key={key || element.id} element={element} commonProps={commonProps} shapeType="circle" />;
      }
      return (
        <Circle
          key={key || element.id}
          {...commonProps}
          radius={element.radius}
          fill={element.fill}
          opacity={element.opacity}
        />
      );
    case 'star':
      if (element.backgroundImage) {
        return <ShapeWithImage key={key || element.id} element={element} commonProps={commonProps} shapeType="star" />;
      }
      return (
        <Star
          key={key || element.id}
          {...commonProps}
          numPoints={element.numPoints}
          innerRadius={element.innerRadius}
          outerRadius={element.outerRadius}
          fill={element.fill}
          opacity={element.opacity}
        />
      );
    case 'triangle':
      if (element.backgroundImage) {
        return <ShapeWithImage key={key || element.id} element={element} commonProps={commonProps} shapeType="triangle" />;
      }
      return (
        <RegularPolygon
          key={key || element.id}
          {...commonProps}
          sides={3}
          radius={element.radius}
          fill={element.fill}
          opacity={element.opacity}
        />
      );
    case 'polygon':
      if (element.backgroundImage) {
        return <ShapeWithImage key={key || element.id} element={element} commonProps={commonProps} shapeType="polygon" />;
      }
      return (
        <RegularPolygon
          key={key || element.id}
          {...commonProps}
          sides={element.sides}
          radius={element.radius}
          fill={element.fill}
          opacity={element.opacity}
        />
      );
    case 'text':
      return (
        <Text
          key={key || element.id}
          {...commonProps}
          text={element.text}
          fontSize={element.fontSize}
          fill={element.fill}
          fontFamily={element.fontFamily}
          fontStyle={element.fontStyle}
          textDecoration={element.textDecoration}
          opacity={element.opacity}
        />
      );
    case 'line':
      return (
        <Line
          key={key || element.id}
          {...commonProps}
          id={element.id}                         // make it targetable
          points={element.points}
          stroke={element.stroke || '#000000'}
          strokeWidth={element.strokeWidth || 2}
          lineCap={element.lineCap || 'round'}
          lineJoin={element.lineJoin || 'round'}
          opacity={element.opacity ?? 1}
          // Optional: better hit area for selection
          hitStrokeWidth={20}
        />
      );
    case 'arrow':
      return (
        <Line
          key={key || element.id}
          {...commonProps}
          id={element.id}                         
          points={element.points}
          stroke={element.stroke || '#000000'}
          strokeWidth={element.strokeWidth || 2}
          lineCap={element.lineCap || 'round'}
          lineJoin={element.lineJoin || 'round'}
          opacity={element.opacity ?? 1}
          hitStrokeWidth={20}
        />
      );
    case 'path': {
      if (!element.svgPath) return null;
      const { x = 0, y = 0, rotation = 0, opacity = 1, scaleX = 1, scaleY = 1 } = element;
      return (
        <Path
          key={key || element.id}
          {...commonProps}
          x={x}
          y={y}
          rotation={rotation}
          opacity={opacity}
          scaleX={scaleX}
          scaleY={scaleY}
          data={element.svgPath}
          stroke={element.stroke || '#000000'}
          strokeWidth={element.strokeWidth || 2}
          lineCap="round"
          lineJoin="round"
          hitStrokeWidth={20}         // easier selection
          fill={element.fill || 'transparent'}
          closed={!!element.closed}
          id={element.id}
        />
      );
    }
    case 'image':
      return <ImageElement key={key || element.id} element={element} commonProps={commonProps} />;
    case 'group':
      // Render group as a Konva Group containing all children
      if (!element.children || element.children.length === 0) return null;

      return (
        <Group
          key={key || element.id}
          {...commonProps}
          id={element.id}
          x={element.x || 0}
          y={element.y || 0}
          scaleX={element.scaleX || 1}
          scaleY={element.scaleY || 1}
          rotation={element.rotation || 0}
        >
          {element.children.map(child => {
            // Render each child element within the group
            // Children positions are relative to the group
            const childCommonProps = {
              x: child.x,
              y: child.y,
              rotation: child.rotation || 0,
              scaleX: child.scaleX || 1,
              scaleY: child.scaleY || 1,
              id: child.id,
              draggable: false, // Children can't be dragged individually
              listening: false  // Group handles all interactions
            };
            return renderElement(child, childCommonProps, child.id);
          })}
        </Group>
      );
    default:
      return null;
  }
};