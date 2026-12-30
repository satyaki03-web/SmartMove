import { useId } from 'react';

interface HeroRouteMapProps {
  className?: string;
}

export function HeroRouteMap({ className = '' }: HeroRouteMapProps) {
  const uid = useId().replace(/:/g, '');
  const glowFilterId = `hero-route-glow-${uid}`;
  const pinGlowFilterId = `hero-pin-glow-${uid}`;
  const gridEdgeMaskId = `hero-grid-fade-${uid}`;
  const gridFadeGradId = `hero-grid-grad-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      style={{
        maskImage:
          'radial-gradient(ellipse 68% 66% at 54% 52%, rgba(0,0,0,1) 34%, rgba(0,0,0,0.45) 62%, rgba(0,0,0,0) 92%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 68% 66% at 54% 52%, rgba(0,0,0,1) 34%, rgba(0,0,0,0.45) 62%, rgba(0,0,0,0) 92%)',
      }}
    >
      <svg
        viewBox="0 0 280 140"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        fill="none"
      >
        <defs>
          <radialGradient id={gridFadeGradId} cx="54%" cy="52%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="52%" stopColor="white" stopOpacity="0.88" />
            <stop offset="78%" stopColor="white" stopOpacity="0.32" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>

          <mask id={gridEdgeMaskId}>
            <rect width="280" height="140" fill={`url(#${gridFadeGradId})`} />
          </mask>

          <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="4" result="blur" />
          </filter>

          <filter id={pinGlowFilterId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle city block shading parcels */}
        <g mask={`url(#${gridEdgeMaskId})`}>
          <g fill="rgba(255,255,255,0.025)">
            <polygon points="36,24 62,16 70,38 42,46" />
            <polygon points="88,18 118,22 112,46 82,42" />
            <polygon points="154,28 184,20 192,44 162,52" />
            <polygon points="204,54 234,48 242,74 212,82" />
            <polygon points="56,64 86,58 94,84 64,90" />
            <polygon points="118,74 148,68 156,94 124,102" />
            <polygon points="172,88 206,82 214,108 180,114" />
          </g>

          {/* Layer 1: Fine city block & side-street grid with gentle outer softening */}
          <g
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="0.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="blur-[0.35px]"
          >
            {/* Cross-town avenues & block partitions */}
            <path d="M 8 24 L 116 8" />
            <path d="M 14 44 L 138 20" />
            <path d="M 22 64 L 164 36" />
            <path d="M 10 86 L 196 52" />
            <path d="M 18 108 L 232 68" />
            <path d="M 42 128 L 258 84" />
            <path d="M 96 136 L 274 102" />

            {/* Diagonal & transverse neighborhood streets */}
            <path d="M 28 4 L 58 134" />
            <path d="M 52 6 L 88 136" />
            <path d="M 78 4 L 118 136" />
            <path d="M 104 6 L 146 134" />
            <path d="M 134 4 L 176 136" />
            <path d="M 164 8 L 204 134" />
            <path d="M 194 6 L 236 132" />
            <path d="M 226 10 L 266 128" />

            {/* Curved residential crescents & roundabouts */}
            <path d="M 38 30 C 52 24, 68 34, 80 28 S 106 16, 124 22" />
            <path d="M 148 16 C 166 26, 182 14, 202 24 S 234 42, 256 34" />
            <path d="M 26 98 C 46 88, 64 102, 86 94 S 118 76, 140 86" />
            <path d="M 160 118 C 182 104, 204 114, 224 98 S 252 74, 272 80" />
            <path d="M 90 50 C 102 44, 114 54, 120 68" />
            <path d="M 186 48 C 198 44, 210 56, 206 72" />
            <circle cx="136" cy="52" r="7" />
            <circle cx="204" cy="64" r="5.5" />

            {/* Tight rectangular micro-blocks */}
            <path d="M 46 52 L 74 46 L 80 68 L 52 74 Z" />
            <path d="M 166 64 L 194 58 L 200 80 L 172 86 Z" />
            <path d="M 102 92 L 130 86 L 136 108 L 108 114 Z" />
            <path d="M 218 28 L 246 22 L 252 44 L 224 50 Z" />
          </g>

          {/* Layer 2: Primary arterial roads / highway curves */}
          <g
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M -8 56 C 48 44, 96 64, 144 46 S 224 12, 288 26" />
            <path
              d="M -6 59 C 50 47, 98 67, 146 49 S 226 15, 288 29"
              strokeOpacity="0.55"
              strokeWidth="0.9"
            />
            <path d="M 20 138 C 66 108, 108 94, 146 52 S 206 -4, 242 -8" />
            <path d="M 74 -8 C 110 38, 138 68, 168 106 S 212 134, 248 146" />
            <path d="M 6 112 C 62 118, 114 110, 168 92 S 234 72, 288 64" />
            <path d="M 122 8 C 148 34, 184 44, 224 62 S 262 96, 284 118" />
          </g>
        </g>

        {/* Layer 3: Glowing #D9FF66 dashed curved route */}
        <path
          d="M 66 106 C 102 68, 138 98, 174 84 S 212 52, 220 34"
          stroke="#D9FF66"
          strokeOpacity="0.32"
          strokeWidth="6"
          strokeLinecap="round"
          filter={`url(#${glowFilterId})`}
        />
        <path
          d="M 66 106 C 102 68, 138 98, 174 84 S 212 52, 220 34"
          stroke="#D9FF66"
          strokeWidth="1.8"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />

        {/* Start node (lower-left): glowing solid #D9FF66 dot with subtle outer halo */}
        <circle cx="66" cy="106" r="7" fill="#D9FF66" fillOpacity="0.2" />
        <circle
          cx="66"
          cy="106"
          r="3.2"
          fill="#D9FF66"
          filter={`url(#${pinGlowFilterId})`}
        />

        {/* Destination pin (upper-right): concentric glowing target ring with slow radar pulse */}
        <circle
          cx="220"
          cy="34"
          r="8"
          stroke="#D9FF66"
          strokeOpacity="0.45"
          strokeWidth="1.4"
          className="hero-radar-ring"
        />
        <circle
          cx="220"
          cy="34"
          r="7.5"
          fill="#D9FF66"
          fillOpacity="0.16"
          stroke="#D9FF66"
          strokeOpacity="0.6"
          strokeWidth="1.4"
        />
        <circle
          cx="220"
          cy="34"
          r="3.5"
          fill="#D9FF66"
          filter={`url(#${pinGlowFilterId})`}
        />
      </svg>
    </div>
  );
}
