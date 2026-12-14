interface OrnamentProps {
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Minimalist olive & wildflower line-art crest for editorial dividers.
 */
export function BotanicalCrest({ className, style }: OrnamentProps) {
  return (
    <svg
      viewBox="0 0 180 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      style={{ width: 148, height: 40, ...style }}
    >
      <path
        d="M16 24C38 24 54 24 72 24"
        stroke="#C6A769"
        strokeWidth="0.8"
        strokeOpacity="0.65"
      />
      <path
        d="M108 24C126 24 142 24 164 24"
        stroke="#C6A769"
        strokeWidth="0.8"
        strokeOpacity="0.65"
      />
      {/* Left olive leaves */}
      <path
        d="M72 24C65 18 58 15 50 17C54 23 62 25 72 24Z"
        stroke="#C6A769"
        strokeWidth="0.9"
        fill="#E8DCC8"
        fillOpacity="0.35"
      />
      <path
        d="M62 24C56 30 49 33 42 31C46 25 53 23 62 24Z"
        stroke="#C6A769"
        strokeWidth="0.9"
        fill="#E8DCC8"
        fillOpacity="0.25"
      />
      {/* Right olive leaves */}
      <path
        d="M108 24C115 18 122 15 130 17C126 23 118 25 108 24Z"
        stroke="#C6A769"
        strokeWidth="0.9"
        fill="#E8DCC8"
        fillOpacity="0.35"
      />
      <path
        d="M118 24C124 30 131 33 138 31C134 25 127 23 118 24Z"
        stroke="#C6A769"
        strokeWidth="0.9"
        fill="#E8DCC8"
        fillOpacity="0.25"
      />
      {/* Center diamond bloom */}
      <circle cx="90" cy="24" r="7" stroke="#C6A769" strokeWidth="0.85" strokeOpacity="0.8" />
      <circle cx="90" cy="24" r="2.2" fill="#C6A769" />
    </svg>
  );
}

/**
 * Delicate corner floral spray illustration for the closing romantic scene.
 */
export function FloralSpray({
  flip = false,
  style,
}: {
  flip?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 240 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        width: 'clamp(130px, 24vw, 220px)',
        height: 'auto',
        transform: flip ? 'scale(-1, 1)' : undefined,
        opacity: 0.72,
        ...style,
      }}
    >
      {/* Main curved stem */}
      <path
        d="M24 198C58 156 96 112 162 48"
        stroke="#B59B6B"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <path
        d="M84 134C108 134 132 126 156 108"
        stroke="#B59B6B"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M112 102C108 78 114 54 130 34"
        stroke="#B59B6B"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      {/* Leaves */}
      <path
        d="M58 160C44 146 38 128 46 114C60 124 65 142 58 160Z"
        stroke="#B59B6B"
        strokeWidth="0.9"
        fill="#E8DCC8"
        fillOpacity="0.45"
      />
      <path
        d="M90 128C96 146 110 156 126 156C122 140 108 129 90 128Z"
        stroke="#B59B6B"
        strokeWidth="0.9"
        fill="#E8DCC8"
        fillOpacity="0.35"
      />
      <path
        d="M138 74C154 78 172 74 184 62C170 54 152 58 138 74Z"
        stroke="#B59B6B"
        strokeWidth="0.9"
        fill="#E8DCC8"
        fillOpacity="0.4"
      />
      {/* Delicate blossoms */}
      <g transform="translate(162, 48)">
        <circle cx="0" cy="-9" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="9" cy="-2" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="5" cy="8" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="-6" cy="8" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="-9" cy="-2" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="0" cy="1" r="3" fill="#C6A769" />
      </g>
      <g transform="translate(130, 34) scale(0.75)">
        <circle cx="0" cy="-9" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="9" cy="-2" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="5" cy="8" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="-6" cy="8" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="-9" cy="-2" r="6" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
        <circle cx="0" cy="1" r="3" fill="#C6A769" />
      </g>
      <circle cx="158" cy="106" r="3.5" fill="#FAF7F2" stroke="#C6A769" strokeWidth="0.85" />
    </svg>
  );
}
