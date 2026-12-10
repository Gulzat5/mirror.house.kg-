import type { ShapeCode } from '../types/mirror';

export function ShapeGlyph({
  shape,
  className = 'w-8 h-8',
}: {
  shape: ShapeCode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {shape === 'RECTANGLE' && (
        <rect
          x="9"
          y="5"
          width="22"
          height="30"
          stroke="currentColor"
          strokeWidth="1.75"
        />
      )}
      {shape === 'ROUNDED_RECT' && (
        <rect
          x="9"
          y="5"
          width="22"
          height="30"
          rx="5"
          stroke="currentColor"
          strokeWidth="1.75"
        />
      )}
      {shape === 'CIRCLE' && (
        <circle
          cx="20"
          cy="20"
          r="14"
          stroke="currentColor"
          strokeWidth="1.75"
        />
      )}
      {shape === 'OVAL' && (
        <rect
          x="10"
          y="4"
          width="20"
          height="32"
          rx="10"
          stroke="currentColor"
          strokeWidth="1.75"
        />
      )}
      {shape === 'ARCH' && (
        <path
          d="M9 35 V16 A11 11 0 0 1 31 16 V35 Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      )}
      {shape === 'DROP' && (
        <path
          d="M20 4 C29 6 33 15 31 24 C29 33 21 37 14 34 C8 31 7 23 10 15 C12 9 15 4 20 4 Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
