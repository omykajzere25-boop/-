export function SkyClouds() {
  return (
    <>
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <filter id="cloudf" x="-20%" y="-35%" width="140%" height="170%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.011"
            numOctaves={4}
            seed={3}
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale={70}
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </svg>

      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      >
        <div
          className="sky-cloud"
          style={{
            right: '-110px',
            top: '13%',
            width: '560px',
            ['--dx' as string]: '-60px',
          }}
        />
        <div
          className="sky-cloud"
          style={{
            left: '-140px',
            top: '36%',
            width: '620px',
            ['--dx' as string]: '60px',
          }}
        />
        <div
          className="sky-cloud"
          style={{
            right: '-90px',
            top: '60%',
            width: '520px',
            ['--dx' as string]: '-50px',
          }}
        />
        <div
          className="sky-cloud"
          style={{
            left: '-120px',
            top: '84%',
            width: '600px',
            ['--dx' as string]: '60px',
          }}
        />
      </div>
    </>
  );
}
