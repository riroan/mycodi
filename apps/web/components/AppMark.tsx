/** 앱 아이콘: 코발트 바탕에 흰 옷걸이. ImageResponse(satori)용이라 인라인 스타일만 쓴다. */
export function AppMark({ size }: { size: number }) {
  return (
    <div style={{ width: size, height: size, background: "#2340ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 100 100">
        <path d="M50 22a8 8 0 1 1 8 8c-4 0-8 3-8 7v3" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        <path d="M50 40 12 66c-4 3-2 9 3 9h70c5 0 7-6 3-9L50 40Z" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
