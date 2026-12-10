import { useId } from 'react';
import type { MirrorConfig } from '../types/mirror';

const FRAME_COLOR_HEX: Record<string, string> = {
  BLACK: '#1F2328',
  BRASS: '#B8893B',
  SILVER: '#B9BFC7',
  WHITE: '#F2EFE9',
  OAK: '#A9825A',
  WALNUT: '#594132',
};

const LIGHT_TEMP_HEX: Record<string, string> = {
  WARM: '#FFD18E',
  NEUTRAL: '#FFF5E4',
  COLD: '#CFE8FF',
};

const ENGRAVING_COLOR_HEX: Record<string, string> = {
  WHITE: '#FFFFFF',
  WARM_GLOW: '#FFD39A',
  GOLD: '#C99A49',
  BLACK: '#1F2328',
  SILVER: '#D0D5DD',
  ICE_BLUE: '#DDF0FF',
};

function getShapePath(
  shape: MirrorConfig['shape'],
  x: number,
  y: number,
  w: number,
  h: number
): string {
  switch (shape) {
    case 'RECTANGLE':
      return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
    case 'ROUNDED_RECT': {
      const r = Math.min(w, h) * 0.14;
      return `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;
    }
    case 'CIRCLE': {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const r = Math.min(w, h) / 2;
      return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
    }
    case 'OVAL': {
      const r = Math.min(w, h) / 2;
      if (h >= w) {
        return `M ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} Z`;
      }
      return `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;
    }
    case 'ARCH': {
      const rx = w / 2;
      const ry = Math.min(w / 2, h * 0.45);
      return `M ${x} ${y + h} V ${y + ry} A ${rx} ${ry} 0 0 1 ${x + w} ${y + ry} V ${y + h} Z`;
    }
    case 'DROP': {
      return `M ${x + w * 0.52} ${y} C ${x + w * 0.88} ${y + h * 0.04}, ${x + w * 1.02} ${y + h * 0.34}, ${x + w * 0.96} ${y + h * 0.62} C ${x + w * 0.90} ${y + h * 0.92}, ${x + w * 0.62} ${y + h * 1.02}, ${x + w * 0.34} ${y + h * 0.97} C ${x + w * 0.04} ${y + h * 0.91}, ${x - w * 0.03} ${y + h * 0.62}, ${x + w * 0.08} ${y + h * 0.35} C ${x + w * 0.19} ${y + h * 0.12}, ${x + w * 0.33} ${y}, ${x + w * 0.52} ${y} Z`;
    }
  }
}

function getFontFamily(font: string): { fontFamily: string; fontStyle: string } {
  switch (font) {
    case 'CORMORANT':
      return { fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: 'normal' };
    case 'SCRIPT':
      return { fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: 'italic' };
    case 'MONO':
      return { fontFamily: '"JetBrains Mono", monospace', fontStyle: 'normal' };
    default:
      return { fontFamily: '"Manrope", sans-serif', fontStyle: 'normal' };
  }
}

export interface MirrorSvgPreviewProps {
  config: MirrorConfig;
  lightOn?: boolean;
  darkWall?: boolean;
  showDimensions?: boolean;
  compact?: boolean;
  className?: string;
}

export function MirrorSvgPreview({
  config,
  lightOn = true,
  darkWall = false,
  showDimensions = true,
  compact = false,
  className = '',
}: MirrorSvgPreviewProps) {
  const uid = useId().replace(/:/g, '');

  const isCircle = config.shape === 'CIRCLE';
  const baseW = isCircle ? (config.diameterCm ?? 80) : (config.widthCm ?? 60);
  const baseH = isCircle ? (config.diameterCm ?? 80) : (config.heightCm ?? 80);

  const isHorizontal = !isCircle && config.mount.orientation === 'HORIZONTAL';
  const dispW = isHorizontal ? baseH : baseW;
  const dispH = isHorizontal ? baseW : baseH;

  const viewW = compact ? 220 : 380;
  const viewH = compact ? 240 : 400;
  const maxBoxW = compact ? 156 : 230;
  const maxBoxH = compact ? 176 : 265;

  const scale = Math.min(maxBoxW / Math.max(dispW, 30), maxBoxH / Math.max(dispH, 30));
  const drawW = Math.max(46, Math.round(dispW * scale));
  const drawH = Math.max(46, Math.round(dispH * scale));

  const x = (viewW - drawW) / 2;
  const y = (viewH - drawH) / 2 - (config.mount.type === 'STAND' && !compact ? 10 : 0);

  const mainPath = getShapePath(config.shape, x, y, drawW, drawH);
  const inset = Math.min(drawW, drawH) * 0.085;
  const innerLightPath = getShapePath(
    config.shape,
    x + inset,
    y + inset,
    Math.max(12, drawW - inset * 2),
    Math.max(12, drawH - inset * 2)
  );

  const hasFrame = config.frame.material !== 'NONE';
  const frameHex = FRAME_COLOR_HEX[config.frame.color] ?? '#1F2328';
  const frameStrokeWidth =
    config.frame.material === 'WOOD' ? (compact ? 5 : 8) : config.frame.material === 'PLASTIC' ? (compact ? 4 : 6) : compact ? 3 : 4.5;

  const lightColor = LIGHT_TEMP_HEX[config.light.temperature] ?? '#FFD18E';
  const hasLight = config.light.type !== 'NONE' && lightOn;

  const mirrorColors =
    config.mirrorType === 'BRONZE'
      ? ['#D8BE9F', '#B3926D', '#DFCBB2']
      : config.mirrorType === 'GRAPHITE'
      ? ['#8A919B', '#596069', '#A1A8B2']
      : config.mirrorType === 'AGED'
      ? ['#D7D0C3', '#AFA694', '#E5E0D5']
      : ['#F4F6F8', '#D7DDE4', '#FAFBFC'];

  const eng = config.engraving;
  const engText = eng?.text.trim() ?? '';
  const engColor = eng ? (ENGRAVING_COLOR_HEX[eng.color] ?? '#FFFFFF') : '#FFFFFF';
  const engStyle = eng ? getFontFamily(eng.font) : { fontFamily: 'Manrope', fontStyle: 'normal' };

  let engX = x + drawW / 2;
  let engY = y + drawH * 0.84;
  let engAnchor: 'middle' | 'end' = 'middle';
  if (eng?.position === 'TOP_CENTER') {
    engY = y + Math.max(24, drawH * 0.16);
  } else if (eng?.position === 'CENTER') {
    engY = y + drawH * 0.52;
  } else if (eng?.position === 'BOTTOM_RIGHT') {
    engX = x + drawW - inset - 8;
    engY = y + drawH - inset - 10;
    engAnchor = 'end';
  }

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      className={`w-full h-full select-none ${className}`}
      role="img"
      aria-label={`Превью зеркала ${dispW} на ${dispH} сантиметров`}
    >
      <defs>
        <linearGradient id={`glass-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={mirrorColors[0]} />
          <stop offset="48%" stopColor={mirrorColors[2]} />
          <stop offset="100%" stopColor={mirrorColors[1]} />
        </linearGradient>

        <linearGradient id={`reflection-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <filter id={`glow-floating-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={compact ? '7' : '13'} result="blur" />
        </filter>
        <filter id={`glow-frontal-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
        </filter>
        <clipPath id={`clip-mirror-${uid}`}>
          <path d={mainPath} />
        </clipPath>
      </defs>

      {/* Wall Surface */}
      {!compact && (
        <rect
          x="0"
          y="0"
          width={viewW}
          height={viewH}
          rx="12"
          fill={darkWall ? '#24272D' : '#EFEAE2'}
        />
      )}

      {/* Subtle shadow on wall */}
      <path
        d={mainPath}
        transform="translate(0, 6)"
        fill={darkWall ? 'rgba(0,0,0,0.45)' : 'rgba(31,35,40,0.12)'}
        filter={`url(#glow-frontal-${uid})`}
      />

      {/* Stand legs when mount type is STAND */}
      {config.mount.type === 'STAND' && !compact && (
        <g stroke={hasFrame ? frameHex : '#333840'} strokeWidth="4" strokeLinecap="round">
          <line x1={x + drawW * 0.25} y1={y + drawH - 4} x2={x + drawW * 0.16} y2={y + drawH + 28} />
          <line x1={x + drawW * 0.75} y1={y + drawH - 4} x2={x + drawW * 0.84} y2={y + drawH + 28} />
        </g>
      )}

      {/* Floating or Contour Backlight behind mirror */}
      {hasLight && (config.light.type === 'FLOATING' || config.light.type === 'CONTOUR') && (
        <path
          d={mainPath}
          fill="none"
          stroke={lightColor}
          strokeWidth={config.light.type === 'FLOATING' ? (compact ? 14 : 22) : compact ? 8 : 12}
          strokeOpacity={darkWall ? 0.95 : 0.88}
          filter={`url(#glow-floating-${uid})`}
        />
      )}

      {/* Mirror Glass Body */}
      <path d={mainPath} fill={`url(#glass-${uid})`} />

      {/* Glass diagonal architectural reflection */}
      <g clipPath={`url(#clip-mirror-${uid})`}>
        <polygon
          points={`${x - 20},${y + drawH * 0.35} ${x + drawW * 0.55},${y - 20} ${x + drawW * 0.85},${y - 20} ${x + drawW * 0.08},${y + drawH * 0.72}`}
          fill={`url(#reflection-${uid})`}
        />
        {config.mirrorType === 'AGED' && (
          <path
            d={mainPath}
            fill="none"
            stroke="#8B7E68"
            strokeOpacity="0.24"
            strokeWidth="12"
          />
        )}

        {/* Frontal / Contour Inner Edge Light */}
        {hasLight && config.light.type === 'FRONTAL' && (
          <>
            <path
              d={innerLightPath}
              fill="none"
              stroke={lightColor}
              strokeWidth={compact ? 4 : 7}
              strokeOpacity="0.55"
              filter={`url(#glow-frontal-${uid})`}
            />
            <path
              d={innerLightPath}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={compact ? 2 : 3.2}
              strokeOpacity="0.95"
            />
          </>
        )}

        {hasLight && config.light.type === 'CONTOUR' && (
          <path
            d={mainPath}
            fill="none"
            stroke={lightColor}
            strokeWidth={compact ? 3 : 5}
            strokeOpacity="0.95"
          />
        )}

        {/* Defog heating zone subtle indicator in configurator */}
        {!compact && config.light.defog && config.light.type !== 'NONE' && (
          <g stroke="rgba(31,35,40,0.14)" strokeWidth="1" strokeDasharray="3 3" fill="none">
            <rect
              x={x + drawW * 0.28}
              y={y + drawH * 0.32}
              width={drawW * 0.44}
              height={drawH * 0.36}
              rx="4"
            />
          </g>
        )}

        {/* Touch Switch icon */}
        {!compact && config.light.type !== 'NONE' && config.light.touchSwitch && (
          <g transform={`translate(${x + drawW / 2}, ${y + drawH - Math.max(18, inset + 12)})`}>
            <circle
              r="6"
              fill={lightOn ? 'rgba(255,255,255,0.6)' : 'rgba(31,35,40,0.12)'}
              stroke={lightOn ? lightColor : 'rgba(31,35,40,0.35)'}
              strokeWidth="1.2"
            />
            <circle r="1.8" fill={lightOn ? '#B8893B' : '#565D66'} />
          </g>
        )}

        {/* Live Engraving Text */}
        {engText.length > 0 && (
          <text
            x={engX}
            y={engY}
            textAnchor={engAnchor}
            fill={engColor}
            fontFamily={engStyle.fontFamily}
            fontStyle={engStyle.fontStyle}
            fontSize={compact ? 9 : Math.max(11, Math.min(16, drawW / 12))}
            fontWeight={eng?.method === 'LED_NEON' ? '600' : '500'}
            letterSpacing={eng?.font === 'MONO' ? '0.06em' : '0.02em'}
            style={{
              filter:
                eng?.method === 'LED_NEON' || (eng?.method === 'SANDBLAST' && hasLight)
                  ? `drop-shadow(0 0 4px ${engColor})`
                  : undefined,
            }}
          >
            {engText.slice(0, 30)}
          </text>
        )}
      </g>

      {/* Bevel Facet or Frame */}
      {hasFrame ? (
        <path
          d={mainPath}
          fill="none"
          stroke={frameHex}
          strokeWidth={frameStrokeWidth}
          strokeLinejoin="round"
        />
      ) : (
        <path
          d={mainPath}
          fill="none"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="1.5"
        />
      )}

      {/* Architectural Dimension Lines with Arrows */}
      {showDimensions && !compact && (
        <g
          stroke={darkWall ? '#A7AFB8' : '#565D66'}
          fill={darkWall ? '#E8ECEF' : '#1F2328'}
          fontSize="11"
          fontFamily='"JetBrains Mono", monospace'
        >
          {/* Width / Diameter line at bottom */}
          <line
            x1={x}
            y1={y + drawH + 22}
            x2={x + drawW}
            y2={y + drawH + 22}
            strokeWidth="1"
          />
          <line x1={x} y1={y + drawH + 17} x2={x} y2={y + drawH + 27} strokeWidth="1" />
          <line x1={x + drawW} y1={y + drawH + 17} x2={x + drawW} y2={y + drawH + 27} strokeWidth="1" />
          <text
            x={x + drawW / 2}
            y={y + drawH + 38}
            textAnchor="middle"
            stroke="none"
            fontWeight="500"
          >
            {isCircle ? `Ø ${dispW} см` : `${dispW} см`}
          </text>

          {/* Height line on right (for non-circle) */}
          {!isCircle && (
            <>
              <line
                x1={x + drawW + 20}
                y1={y}
                x2={x + drawW + 20}
                y2={y + drawH}
                strokeWidth="1"
              />
              <line x1={x + drawW + 15} y1={y} x2={x + drawW + 25} y2={y} strokeWidth="1" />
              <line
                x1={x + drawW + 15}
                y1={y + drawH}
                x2={x + drawW + 25}
                y2={y + drawH}
                strokeWidth="1"
              />
              <text
                x={x + drawW + 30}
                y={y + drawH / 2 + 4}
                textAnchor="start"
                stroke="none"
                fontWeight="500"
              >
                {dispH} см
              </text>
            </>
          )}
        </g>
      )}
    </svg>
  );
}
