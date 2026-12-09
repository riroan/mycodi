/** 하늘 상태 그림. 어두운·밝은 띠 위 모두에서 보이도록 해는 노랑, 구름은 현재 글자색. */
export function WeatherArt({ sky, className = "" }: { sky: string; className?: string }) {
  const sun = sky === "맑음" || sky === "구름 조금" || sky === "";
  const cloud = sky !== "맑음" && sky !== "";
  const rain = sky === "비" || sky === "뇌우";
  const snow = sky === "눈";
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      {sun && (
        <g transform={cloud ? "translate(18 -6)" : "translate(0 0)"}>
          <g stroke="#f5c542" strokeWidth="5" strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return <line key={i} x1={60 + Math.cos(a) * 32} y1={52 + Math.sin(a) * 32} x2={60 + Math.cos(a) * 42} y2={52 + Math.sin(a) * 42} />;
            })}
          </g>
          <circle cx="60" cy="52" r="22" fill="#f5c542" />
          <circle cx="54" cy="46" r="8" fill="#fff2b8" opacity=".7" />
        </g>
      )}
      {cloud && (
        <g fill="currentColor" opacity=".92">
          <circle cx="44" cy="70" r="16" />
          <circle cx="64" cy="62" r="20" />
          <circle cx="82" cy="72" r="14" />
          <rect x="30" y="70" width="66" height="16" rx="8" />
        </g>
      )}
      {rain && (
        <g stroke="#6aa6ff" strokeWidth="4" strokeLinecap="round">
          <line x1="44" y1="94" x2="40" y2="104" />
          <line x1="62" y1="94" x2="58" y2="104" />
          <line x1="80" y1="94" x2="76" y2="104" />
        </g>
      )}
      {snow && (
        <g fill="#cfe3ff">
          <circle cx="44" cy="98" r="3.5" />
          <circle cx="62" cy="102" r="3.5" />
          <circle cx="80" cy="98" r="3.5" />
        </g>
      )}
    </svg>
  );
}
