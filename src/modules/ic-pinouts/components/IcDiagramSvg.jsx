import { PIN_TYPE_STYLES } from '../data';

function handleKeySelect(e, num, onSelect) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    onSelect(num);
  }
}

export default function IcDiagramSvg({ ic, selectedPin, onSelectPin, isDark }) {
  const palette = (type) => {
    const st = PIN_TYPE_STYLES[type] || PIN_TYPE_STYLES.nc;
    return isDark
      ? { fill: st.fillDark, stroke: st.strokeDark, text: st.textDark }
      : { fill: st.fillLight, stroke: st.strokeLight, text: st.textLight };
  };

  /* --------------------------- TO-220 Regulator --------------------------- */
  if (ic.packageType === 'TO-220') {
    const xPositions = [110, 180, 250];
    return (
      <svg
        viewBox="0 0 360 285"
        className="w-full max-w-[360px] mx-auto select-none"
        role="img"
        aria-label={`${ic.partNumber} front view pinout`}
      >
        {/* Metal mounting tab */}
        <path
          d="M 105 24 L 255 24 L 255 78 L 105 78 Z"
          fill={isDark ? '#64748b' : '#cbd5e1'}
          stroke={isDark ? '#94a3b8' : '#64748b'}
          strokeWidth="2"
        />
        <circle
          cx="180"
          cy="48"
          r="13"
          fill={isDark ? '#0f172a' : '#f8fafc'}
          stroke={isDark ? '#94a3b8' : '#64748b'}
          strokeWidth="2"
        />
        {ic.tabNote && (
          <text
            x="180"
            y="14"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={ic.nonStandardPower ? (isDark ? '#fda4af' : '#be123c') : isDark ? '#cbd5e1' : '#334155'}
          >
            {ic.tabNote}
          </text>
        )}

        {/* Black Epoxy Body */}
        <rect
          x="96"
          y="78"
          width="168"
          height="92"
          rx="6"
          fill={isDark ? '#1e293b' : '#182B49'}
          stroke={isDark ? '#475569' : '#0f172a'}
          strokeWidth="2"
        />
        <text x="180" y="118" textAnchor="middle" fontSize="18" fontWeight="800" fill="#ffffff" fontFamily="monospace">
          {ic.partNumber}
        </text>
        <text x="180" y="138" textAnchor="middle" fontSize="10" fontWeight="600" fill="#94a3b8">
          Front View (Printed Side)
        </text>

        {/* 3 Leads */}
        {ic.pins.map((p, idx) => {
          const x = xPositions[idx];
          const c = palette(p.type);
          const active = selectedPin === p.num;
          return (
            <g
              key={p.num}
              role="button"
              tabIndex={0}
              onClick={() => onSelectPin(p.num)}
              onKeyDown={(e) => handleKeySelect(e, p.num, onSelectPin)}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x={x - 6}
                y="170"
                width="12"
                height="50"
                rx="2"
                fill={isDark ? '#94a3b8' : '#94a3b8'}
              />
              <rect
                x={x - 32}
                y="222"
                width="64"
                height="44"
                rx="9"
                fill={c.fill}
                stroke={c.stroke}
                strokeWidth={active ? '3' : '1.75'}
              />
              <text x={x} y="240" textAnchor="middle" fontSize="10" fontWeight="700" fill={c.text} fontFamily="monospace">
                Pin {p.num}
              </text>
              <text x={x} y="256" textAnchor="middle" fontSize="12" fontWeight="800" fill={c.text} fontFamily="monospace">
                {p.name}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  /* ---------------------------- TO-92 Transistor -------------------------- */
  if (ic.packageType === 'TO-92') {
    const xPositions = [110, 180, 250];
    return (
      <svg
        viewBox="0 0 360 250"
        className="w-full max-w-[360px] mx-auto select-none"
        role="img"
        aria-label={`${ic.partNumber} flat-face front view`}
      >
        <text x="180" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill={isDark ? '#94a3b8' : '#475569'}>
          Flat Printed Side Facing You
        </text>
        <rect
          x="108"
          y="36"
          width="144"
          height="96"
          rx="14"
          fill={isDark ? '#1e293b' : '#182B49'}
          stroke={isDark ? '#475569' : '#0f172a'}
          strokeWidth="2"
        />
        <text x="180" y="80" textAnchor="middle" fontSize="19" fontWeight="800" fill="#ffffff" fontFamily="monospace">
          {ic.partNumber}
        </text>
        <text x="180" y="102" textAnchor="middle" fontSize="10" fontWeight="600" fill="#94a3b8">
          TO-92 Package (NPN)
        </text>

        {ic.pins.map((p, idx) => {
          const x = xPositions[idx];
          const c = palette(p.type);
          const active = selectedPin === p.num;
          return (
            <g
              key={p.num}
              role="button"
              tabIndex={0}
              onClick={() => onSelectPin(p.num)}
              onKeyDown={(e) => handleKeySelect(e, p.num, onSelectPin)}
              className="cursor-pointer focus:outline-none"
            >
              <rect x={x - 5} y="132" width="10" height="52" rx="2" fill="#94a3b8" />
              <rect
                x={x - 30}
                y="186"
                width="60"
                height="46"
                rx="9"
                fill={c.fill}
                stroke={c.stroke}
                strokeWidth={active ? '3' : '1.75'}
              />
              <text x={x} y="204" textAnchor="middle" fontSize="10" fontWeight="700" fill={c.text} fontFamily="monospace">
                Pin {p.num}
              </text>
              <text x={x} y="222" textAnchor="middle" fontSize="14" fontWeight="800" fill={c.text} fontFamily="monospace">
                {p.name}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  /* ------------------------ DIP-8 / 14 / 16 / 28 -------------------------- */
  const pinCount = ic.pins.length;
  const half = pinCount / 2;
  const rowH = pinCount >= 24 ? 27 : 34;
  const topPad = 42;
  const bottomPad = 24;
  const bodyW = pinCount >= 24 ? 132 : 122;
  const viewW = 460;
  const bodyX = (viewW - bodyW) / 2;
  const bodyH = half * rowH + 22;
  const viewH = topPad + bodyH + bottomPad;

  const leftPins = ic.pins.slice(0, half);
  const rightPins = ic.pins.slice(half).reverse();

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      className="w-full max-w-[460px] mx-auto select-none"
      role="img"
      aria-label={`${ic.partNumber} ${ic.packageName} top-view pinout`}
    >
      <text
        x={viewW / 2}
        y="22"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={isDark ? '#94a3b8' : '#475569'}
      >
        Top View · Notch / Dot = Pin 1
      </text>

      {/* Chip Body */}
      <rect
        x={bodyX}
        y={topPad}
        width={bodyW}
        height={bodyH}
        rx="10"
        fill={isDark ? '#1e293b' : '#182B49'}
        stroke={isDark ? '#475569' : '#0f172a'}
        strokeWidth="2"
      />

      {/* Orientation Notch */}
      <path
        d={`M ${viewW / 2 - 14} ${topPad} A 14 12 0 0 0 ${viewW / 2 + 14} ${topPad}`}
        fill={isDark ? '#0f172a' : '#f8fafc'}
        stroke={isDark ? '#475569' : '#0f172a'}
        strokeWidth="1.5"
      />

      {/* Pin-1 indicator dot */}
      <circle cx={bodyX + 16} cy={topPad + 16} r="4.5" fill={isDark ? '#22d3ee' : '#38bdf8'} />

      {/* Center vertical label */}
      <text
        x={viewW / 2}
        y={topPad + bodyH / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={pinCount >= 24 ? '15' : pinCount <= 8 ? '13' : '14'}
        fontWeight="800"
        fill="#ffffff"
        fontFamily="monospace"
        transform={`rotate(-90 ${viewW / 2} ${topPad + bodyH / 2})`}
      >
        {ic.partNumber.split(' / ')[0]}
      </text>

      {/* Left Pins (1..half) */}
      {leftPins.map((p, row) => {
        const cy = topPad + 22 + row * rowH;
        const c = palette(p.type);
        const active = selectedPin === p.num;
        return (
          <g
            key={p.num}
            role="button"
            tabIndex={0}
            onClick={() => onSelectPin(p.num)}
            onKeyDown={(e) => handleKeySelect(e, p.num, onSelectPin)}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x={bodyX - 18}
              y={cy - 6}
              width="18"
              height="12"
              rx="2"
              fill={isDark ? '#64748b' : '#94a3b8'}
            />
            <text
              x={bodyX + 8}
              y={cy + 3.5}
              fontSize="10"
              fontWeight="700"
              fill="#cbd5e1"
              fontFamily="monospace"
            >
              {p.num}
            </text>
            <rect
              x={14}
              y={cy - (pinCount >= 24 ? 10 : 12)}
              width={bodyX - 36}
              height={pinCount >= 24 ? 20 : 24}
              rx="6"
              fill={c.fill}
              stroke={c.stroke}
              strokeWidth={active ? '2.75' : '1.3'}
            />
            <text
              x={bodyX - 28}
              y={cy + 4}
              textAnchor="end"
              fontSize={pinCount >= 24 ? '10' : '11'}
              fontWeight="800"
              fill={c.text}
              fontFamily="monospace"
            >
              {p.name}
            </text>
          </g>
        );
      })}

      {/* Right Pins (count..half+1, drawn top-to-bottom) */}
      {rightPins.map((p, row) => {
        const cy = topPad + 22 + row * rowH;
        const c = palette(p.type);
        const active = selectedPin === p.num;
        const rightEdge = bodyX + bodyW;
        return (
          <g
            key={p.num}
            role="button"
            tabIndex={0}
            onClick={() => onSelectPin(p.num)}
            onKeyDown={(e) => handleKeySelect(e, p.num, onSelectPin)}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x={rightEdge}
              y={cy - 6}
              width="18"
              height="12"
              rx="2"
              fill={isDark ? '#64748b' : '#94a3b8'}
            />
            <text
              x={rightEdge - 8}
              y={cy + 3.5}
              textAnchor="end"
              fontSize="10"
              fontWeight="700"
              fill="#cbd5e1"
              fontFamily="monospace"
            >
              {p.num}
            </text>
            <rect
              x={rightEdge + 22}
              y={cy - (pinCount >= 24 ? 10 : 12)}
              width={viewW - (rightEdge + 22) - 14}
              height={pinCount >= 24 ? 20 : 24}
              rx="6"
              fill={c.fill}
              stroke={c.stroke}
              strokeWidth={active ? '2.75' : '1.3'}
            />
            <text
              x={rightEdge + 28}
              y={cy + 4}
              textAnchor="start"
              fontSize={pinCount >= 24 ? '10' : '11'}
              fontWeight="800"
              fill={c.text}
              fontFamily="monospace"
            >
              {p.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}