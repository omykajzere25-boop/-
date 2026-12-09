interface ModuleHoverSvgProps {
  moduleIndex: number;
  accentColor: string;
}

export function ModuleHoverSvg({ moduleIndex, accentColor }: ModuleHoverSvgProps) {
  const palette = ['#ff6b8b', '#ffd166', '#6be3c8', '#7aa7ff'];

  const renderGraphic = () => {
    switch (moduleIndex) {
      case 0:
        return (
          <svg viewBox="0 0 100 80" className="w-full h-full">
            <path
              d="M0 58H20L26 58L31 38L37 74L43 58H60L66 50L72 58H100"
              fill="none"
              stroke="#8dffc9"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="100"
              style={{ animation: 'ecgTrace 1.8s linear infinite' }}
            />
            <path
              d="M50 14c-4-8-15-3-12 6 2 6 12 12 12 12s10-6 12-12c3-9-8-14-12-6z"
              fill="#ff6b8b"
            />
            <path
              d="M14 12l10-4 10 4v9c0 7-5 11-10 13-5-2-10-6-10-13z"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
            />
          </svg>
        );
      case 1:
        return (
          <svg viewBox="0 0 100 80" className="w-full h-full">
            <g style={{ transformOrigin: '38px 44px', animation: 'spinSlow 6s linear infinite' }}>
              <circle cx="38" cy="44" r="14" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="5.5 4.4" />
              <circle cx="38" cy="44" r="5" fill="none" stroke={accentColor} strokeWidth="2" />
            </g>
            <g style={{ transformOrigin: '66px 30px', animation: 'spinSlow 4.3s linear infinite reverse' }}>
              <circle cx="66" cy="30" r="10" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="4 3.9" />
              <circle cx="66" cy="30" r="3.5" fill="none" stroke={accentColor} strokeWidth="2" />
            </g>
            <text x="10" y="18" className="font-mono text-[8px] font-bold" fill="#e0f2fe">01101</text>
            <text x="62" y="72" className="font-mono text-[8px] font-bold" fill="#e0f2fe">1001</text>
          </svg>
        );
      case 2:
        return (
          <svg viewBox="0 0 100 80" className="w-full h-full">
            <g fill="#fff">
              <circle cx="38" cy="34" r="11" />
              <circle cx="52" cy="28" r="15" />
              <circle cx="67" cy="36" r="10" />
              <rect x="30" y="36" width="44" height="12" rx="6" />
            </g>
            <path
              d="M62 74V58M55 65l7-7 7 7"
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ animation: 'arrowRise 1.8s ease-out infinite' }}
            />
          </svg>
        );
      case 3:
        return (
          <svg viewBox="0 0 100 80" className="w-full h-full">
            <g style={{ animation: 'filmSlide 1s linear infinite' }}>
              {Array.from({ length: 8 }).map((_, idx) => (
                <g key={idx} fill="#fff" opacity="0.85">
                  <rect x={idx * 20 - 20} y="6" width="14" height="12" rx="2" />
                  <rect x={idx * 20 - 20} y="62" width="14" height="12" rx="2" />
                </g>
              ))}
            </g>
            <circle cx="50" cy="40" r="15" fill={accentColor} />
            <path d="M46 32l14 8-14 8z" fill="#fff" />
          </svg>
        );
      case 4:
        return (
          <div className="w-full h-full grid place-items-center" style={{ perspective: '260px' }}>
            <div
              className="relative w-11 h-11 preserve-3d"
              style={{ animation: 'cubeSpin 5s linear infinite' }}
            >
              {[
                'translateZ(22px)',
                'rotateY(90deg) translateZ(22px)',
                'rotateY(180deg) translateZ(22px)',
                'rotateY(-90deg) translateZ(22px)',
                'rotateX(90deg) translateZ(22px)',
                'rotateX(-90deg) translateZ(22px)',
              ].map((t, idx) => (
                <div
                  key={idx}
                  className="absolute inset-0 border-2 border-white bg-cyan-300/30"
                  style={{ transform: t }}
                />
              ))}
            </div>
          </div>
        );
      case 5:
        return (
          <svg viewBox="0 0 100 80" className="w-full h-full">
            <path
              d="M10 58C28 20 44 70 60 36S86 30 92 22"
              fill="none"
              stroke="#fff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="100"
              style={{ animation: 'ecgTrace 2.4s linear infinite' }}
            />
            {palette.map((c, idx) => (
              <circle
                key={idx}
                cx={[24, 44, 64, 82][idx]}
                cy={[22, 16, 20, 62][idx]}
                r="7.5"
                fill={c}
              />
            ))}
          </svg>
        );
      case 6:
        return (
          <svg viewBox="0 0 100 80" className="w-full h-full">
            {[40, 56, 30, 48, 36].map((w, idx) => (
              <rect
                key={idx}
                x={14 + [0, 8, 16, 8, 0][idx]}
                y={16 + idx * 11}
                width={w}
                height="5"
                rx="2"
                fill={palette[idx % 4]}
                style={{
                  transformOrigin: 'left center',
                  animation: `lineType 2.2s steps(8) infinite`,
                  animationDelay: `${idx * 0.28}s`,
                }}
              />
            ))}
            <text x="68" y="16" className="font-mono text-[8px] font-bold" fill="#fff">&lt;/&gt;</text>
          </svg>
        );
      case 7:
        return (
          <svg viewBox="0 0 100 80" className="w-full h-full">
            <rect x="30" y="6" width="40" height="68" rx="8" fill="none" stroke="#fff" strokeWidth="2" />
            {Array.from({ length: 9 }).map((_, idx) => (
              <rect
                key={idx}
                x={35 + (idx % 3) * 11}
                y={18 + Math.floor(idx / 3) * 14}
                width="9"
                height="9"
                rx="2.5"
                fill={palette[idx % 4]}
              />
            ))}
          </svg>
        );
      case 8:
        return (
          <svg viewBox="0 0 100 80" className="w-full h-full">
            <path d="M20 12v14M50 4v12M80 12v14M35 8v10M65 8v12" stroke="#fff" strokeWidth="1.5" opacity="0.65" />
            <text x="36" y="52" fontSize="28">🚀</text>
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 100 80" className="w-full h-full">
            <path
              d="M50 40L18 18M50 40L82 18M50 40L18 62M50 40L82 62"
              fill="none"
              stroke="#fff"
              strokeWidth="1.6"
              strokeDasharray="3 4"
            />
            {[
              [18, 18],
              [82, 18],
              [18, 62],
              [82, 62],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="6" fill={palette[idx]} />
            ))}
            <circle cx="50" cy="40" r="9" fill="#fff" />
          </svg>
        );
    }
  };

  return (
    <div
      className="module-anim-group absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none"
      style={{
        background: `linear-gradient(155deg, #0b1648 0%, ${accentColor} 145%)`,
      }}
    >
      {renderGraphic()}
    </div>
  );
}
