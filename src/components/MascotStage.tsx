const ORBITS = [
  {
    id: 'orbit-store',
    label: 'IRPoint Store',
    rx: 248,
    ry: 92,
    angle: -20,
    trackClass: 'mascot-stage__track',
    textClass: 'mascot-stage__orbit-text',
    dur: '18s',
    // Left-upper zone only -> never collides with top or right labels
    values: '6%;30%;6%',
  },
  {
    id: 'orbit-works',
    label: 'IRPoint Works',
    rx: 238,
    ry: 112,
    angle: 34,
    trackClass: 'mascot-stage__track mascot-stage__track--works',
    textClass: 'mascot-stage__orbit-text mascot-stage__orbit-text--works',
    dur: '24s',
    // Top-center zone only
    values: '36%;56%;36%',
  },
  {
    id: 'orbit-sikuota',
    label: 'Sikuota',
    rx: 256,
    ry: 96,
    angle: 14,
    trackClass: 'mascot-stage__track mascot-stage__track--sikuota',
    textClass: 'mascot-stage__orbit-text mascot-stage__orbit-text--sikuota',
    dur: '20s',
    // Right-upper zone only
    values: '68%;88%;68%',
  },
] as const;

export function MascotStage() {
  return (
    <div
      className="mascot-stage"
      aria-label="Maskot IRPoint dengan tiga lintasan orbit statis dan teks berjalan"
    >
      <img
        className="mascot-stage__image"
        src="/assets/maskotir.webp"
        alt="Maskot IRPoint"
        width={600}
        height={900}
        fetchPriority="high"
      />

      <svg className="mascot-stage__orbits" viewBox="0 0 540 540" aria-hidden="true">
        <defs>
          {ORBITS.map((orbit) => {
            const cx = 270;
            const cy = 270;
            const x0 = cx - orbit.rx;
            const x1 = cx + orbit.rx;
            const d = `M ${x0},${cy} A ${orbit.rx},${orbit.ry} 0 0,1 ${x1},${cy}`;
            return (
              <path
                key={orbit.id}
                id={orbit.id}
                d={d}
                transform={`rotate(${orbit.angle} ${cx} ${cy})`}
              />
            );
          })}
        </defs>

        {ORBITS.map((orbit) => (
          <g key={orbit.id}>
            <ellipse
              cx={270}
              cy={270}
              rx={orbit.rx}
              ry={orbit.ry}
              transform={`rotate(${orbit.angle} 270 270)`}
              className={orbit.trackClass}
            />
            <text className={orbit.textClass} dy="-9">
              <textPath href={`#${orbit.id}`} startOffset="15%">
                {orbit.label}
                <animate
                  attributeName="startOffset"
                  values={orbit.values}
                  dur={orbit.dur}
                  repeatCount="indefinite"
                />
              </textPath>
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
