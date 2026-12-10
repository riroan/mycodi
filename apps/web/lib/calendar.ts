/** .ics 내려받기 — 아이폰 Safari는 열면 캘린더에 추가할지 묻는다. 파일 이름은 ASCII로 */
export function downloadIcs(ics: string, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
