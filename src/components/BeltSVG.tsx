import React from 'react';
import { type StudentCategory } from '@/lib/belt-system';

interface BeltSVGProps {
  color: string;
  secondaryColor?: string;
  degrees: number;
  category: StudentCategory;
  width?: number;
  height?: number;
}

const BeltSVG: React.FC<BeltSVGProps> = ({
  color,
  secondaryColor,
  degrees,
  category,
  width = 200,
  height = 28,
}) => {
  const isProfessor = category === 'professor';
  const maxDeg = isProfessor ? 10 : 4;
  const barWidth = 3;
  const barGap = 4;
  const tipWidth = 40;
  const mainWidth = width - tipWidth;

  const renderDegrees = () => {
    if (degrees === 0) return null;

    if (isProfessor) {
      const bars: React.ReactElement[] = [];
      // 2 fixed at edges of tip
      const edgeBars = Math.min(degrees, 2);
      for (let i = 0; i < edgeBars; i++) {
        bars.push(
          <rect
            key={`edge-${i}`}
            x={mainWidth + 4 + i * (barWidth + barGap)}
            y={2}
            width={barWidth}
            height={height - 4}
            fill="#FFFFFF"
            rx={1}
          />
        );
      }
      // Remaining in center
      const remaining = Math.max(0, degrees - 2);
      if (remaining > 0) {
        const centerStart = mainWidth + tipWidth / 2 - (remaining * (barWidth + barGap)) / 2;
        for (let i = 0; i < remaining; i++) {
          bars.push(
            <rect
              key={`center-${i}`}
              x={centerStart + i * (barWidth + barGap)}
              y={2}
              width={barWidth}
              height={height - 4}
              fill="#FFFFFF"
              rx={1}
            />
          );
        }
      }
      return bars;
    }

    // Normal: bars at tip end
    const bars: React.ReactElement[] = [];
    const startX = mainWidth + tipWidth - 6 - degrees * (barWidth + barGap);
    for (let i = 0; i < degrees; i++) {
      bars.push(
        <rect
          key={`deg-${i}`}
          x={startX + i * (barWidth + barGap)}
          y={2}
          width={barWidth}
          height={height - 4}
          fill="#FFFFFF"
          rx={1}
        />
      );
    }
    return bars;
  };

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* Main belt body */}
      <rect x={0} y={0} width={mainWidth} height={height} fill={color} rx={2} />
      {secondaryColor ? (
        <>
          <rect x={0} y={0} width={mainWidth / 2} height={height} fill={color} rx={2} />
          <rect x={mainWidth / 2} y={0} width={mainWidth / 2} height={height} fill={secondaryColor} />
        </>
      ) : null}
      {/* Tip */}
      <rect x={mainWidth} y={0} width={tipWidth} height={height} fill={color === '#FFFFFF' ? '#1a1a1a' : color} rx={2} />
      {/* Degree bars */}
      {renderDegrees()}
      {/* Border */}
      <rect x={0} y={0} width={width} height={height} fill="none" stroke="hsl(0,0%,30%)" strokeWidth={0.5} rx={2} />
    </svg>
  );
};

export default BeltSVG;
