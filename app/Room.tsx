export default function Room({
  active,
  people,
}: {
  active: boolean;
  people: number;
}) {
  return (
    <svg className="art" viewBox="0 0 460 262" aria-hidden="true">
      <defs>
        <linearGradient id="wall" x2="0" y2="1">
          <stop stopColor="#9ed7cf" />
          <stop offset="1" stopColor="#509990" />
        </linearGradient>
        <linearGradient id="unit" x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#b5d7d7" />
        </linearGradient>
        <linearGradient id="glass" x2=".6" y2="1">
          <stop stopColor="#7ed6dc" />
          <stop offset="1" stopColor="#fff6ce" />
        </linearGradient>
      </defs>
      <path d="M20 53L285 18 445 78 445 203 180 258 20 185Z" fill="#296460" />
      <path d="M20 53L285 18V153L20 185Z" fill="url(#wall)" />
      <path d="M285 18L445 78V203L285 153Z" fill="#78b4ae" />
      <g transform="translate(304 44) skewY(20)">
        <rect
          width="124"
          height="88"
          fill="url(#glass)"
          stroke="#e2f7ef"
          strokeWidth="6"
        />
        <path
          d="M0 65Q20 46 38 74Q57 42 77 62Q100 30 124 55V88H0"
          fill="#76b5a1"
        />
        <path d="M41 0V88M82 0V88M0 30H124" stroke="#f2fffa" strokeWidth="4" />
      </g>
      <path d="M20 185L285 153 445 203 180 258Z" fill="#afd4c7" />
      <g transform="translate(49 62) skewY(-7)">
        <rect
          y="41"
          width="205"
          height="64"
          rx="2"
          stroke="#e1e6ce"
          strokeWidth="5"
          fill="#23655e"
        />
        <path
          d="M17 88V59M17 88H73M21 81L34 71 49 78 67 57M89 64H142M89 75H164"
          fill="none"
          stroke="#94cabb"
          strokeWidth="2"
        />
        <rect x="36" y="4" width="139" height="32" rx="6" fill="#3c8079" />
        <rect x="32" width="139" height="32" rx="6" fill="url(#unit)" />
        <rect x="40" y="24" width="123" height="6" rx="3" fill="#345462" />
        <circle cx="156" cy="13" r="3" fill={active ? "#00b18a" : "#809596"} />
        {active &&
          [0, 1, 2, 3, 4].map((i) => (
            <path
              className="air"
              key={i}
              d={"M" + (58 + i * 22) + " 35 q0 31 33 48 t40 50"}
              stroke="#b5fff9"
              strokeWidth="4"
              fill="none"
            />
          ))}
      </g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (230 - (i % 3) * 74 + Math.floor(i / 3) * 69) +
            " " +
            (166 + (i % 3) * 10 + Math.floor(i / 3) * 28) +
            ")"
          }
        >
          <path d="M0 0V20M58 4V25M23 11V31" stroke="#356965" strokeWidth="4" />
          <path d="M0 0L41 -6 62 3 21 11Z" fill="#ffdda4" />
          <path d="M21 11L62 3V9L21 17Z" fill="#c48f5f" />
          {people > i && (
            <>
              <rect
                x="29"
                y="-14"
                width="23"
                height="33"
                rx="10"
                fill={i % 2 ? "#fff5dc" : "#3c76a1"}
              />
              <circle cx="40" cy="-19" r="11" fill="#193f47" />
            </>
          )}
          <rect
            x="29"
            y="6"
            width="27"
            height="17"
            rx="4"
            fill="#337b78"
            transform="skewY(-7)"
          />
        </g>
      ))}
    </svg>
  );
}
