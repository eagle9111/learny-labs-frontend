import React from 'react';
import { Image, Svg, Path, Line, Text, Circle, Rect, G, Polygon } from '@react-pdf/renderer';
import { ExamQuestion } from '@/core/services/exam.service';

interface GeometryDiagramProps {
  question: ExamQuestion;
}

// Convert SVG DOM elements into @react-pdf/renderer primitives dynamically
const renderSvgNode = (node: Element, key: number): React.ReactNode => {
  const tagName = node.tagName.toLowerCase();
  
  const props: Record<string, any> = { key };
  Array.from(node.attributes).forEach((attr) => {
    let name = attr.name;
    // Map SVG hyphenated attributes to camelCase for @react-pdf/renderer
    if (name === 'stroke-width') name = 'strokeWidth';
    else if (name === 'stroke-dasharray') name = 'strokeDasharray';
    else if (name === 'font-size') name = 'fontSize';
    else if (name === 'font-family') name = 'fontFamily';
    else if (name === 'text-anchor') name = 'textAnchor';
    else if (name === 'fill-opacity') name = 'fillOpacity';
    else if (name === 'stroke-opacity') name = 'strokeOpacity';
    
    const val = attr.value;
    if (['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'width', 'height', 'strokeWidth', 'fontSize'].includes(name)) {
      const num = parseFloat(val);
      props[name] = isNaN(num) ? val : num;
    } else {
      props[name] = val;
    }
  });

  const children = Array.from(node.children).map((child, idx) => renderSvgNode(child, idx));

  switch (tagName) {
    case 'svg':
      return <Svg {...props}>{children}</Svg>;
    case 'path':
      return <Path d={props.d || ''} {...props} />;
    case 'line':
      return <Line x1={props.x1 ?? 0} y1={props.y1 ?? 0} x2={props.x2 ?? 0} y2={props.y2 ?? 0} {...props} />;
    case 'circle':
      return <Circle cx={props.cx ?? 0} cy={props.cy ?? 0} r={props.r ?? 0} {...props} />;
    case 'rect':
      return <Rect width={props.width ?? 0} height={props.height ?? 0} {...props} />;
    case 'polygon':
      return <Polygon points={props.points || ''} {...props} />;
    case 'g':
      return <G {...props}>{children}</G>;
    case 'text':
      return <Text {...props}>{node.textContent || ''}</Text>;
    default:
      return null;
  }
};

export const GeometryDiagram: React.FC<GeometryDiagramProps> = ({ question }) => {
  const diagram = question.diagram;

  // 1. Dynamic Raw SVG code parsing
  const rawSvg = diagram?.raw_svg;
  if (rawSvg && typeof rawSvg === 'string' && rawSvg.includes('<svg')) {
    try {
      if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
        const parser = new DOMParser();
        const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
        const svgElement = doc.querySelector('svg');
        if (svgElement) {
          return renderSvgNode(svgElement, 0);
        }
      }
    } catch (e) {
      console.error('Failed to parse SVG in GeometryDiagram:', e);
    }
  }

  // 2. Authentic Web SVG / PNG image retrieved via ImageSearchService tool
  if (diagram?.image_url && typeof diagram.image_url === 'string' && diagram.image_url.startsWith('http')) {
    // Note: react-pdf Image component doesn't support SVG urls natively
    if (!diagram.image_url.toLowerCase().includes('.svg')) {
      return (
        <Image
          src={diagram.image_url}
          style={{
            width: 180,
            maxHeight: 110,
            objectFit: 'contain',
            alignSelf: 'center',
          }}
        />
      );
    }
  }

  return null;
};
