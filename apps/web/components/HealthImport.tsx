"use client";
import { useRef, useState } from "react";
import { Unzip, UnzipInflate } from "fflate";
import { HealthXmlReader, mergeHealth, type HealthImport } from "@mycodi/engine";
import { useToast } from "@/components/Toast";
import { Button, Card } from "@/components/ui";
import { useBodyLog, useRunLog, useSleepLog, useStepLog } from "@/lib/data";
import { addDays, todayStr } from "@/lib/store";

/** 파일을 조각으로 읽어 export.xml 글자를 onText 로 흘려보낸다. zip 이면 안에서 export.xml 만 푼다 */
async function streamExport(file: File, onText: (s: string) => void, onProgress: (p: number) => void): Promise<boolean> {
  const dec = new TextDecoder();
  let found = !/\.zip$/i.test(file.name);
  let unzip: Unzip | undefined;
  if (!found) {
    unzip = new Unzip((entry) => {
      if (!/(^|\/)export\.xml$/.test(entry.name)) return;
      found = true;
      entry.ondata = (err, data, final) => {
        if (err) throw err;
        onText(dec.decode(data, { stream: !final }));
      };
      entry.start();
    });
    unzip.register(UnzipInflate);
  }
  const reader = file.stream().getReader();
  let read = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    read += value.length;
    if (unzip) unzip.push(value, false);
    else onText(dec.decode(value, { stream: true }));
    onProgress(read / file.size);
  }
  if (unzip) unzip.push(new Uint8Array(0), true);
  else onText(dec.decode());
  return found;
}

/** 아이폰 건강 앱 내보내기 파일로 걸음·수면·몸·달리기 가져오기 */
export function HealthImportCard() {
  const [steps, setSteps] = useStepLog();
  const [sleep, setSleep] = useSleepLog();
  const [body, setBody] = useBodyLog();
  const [runs, setRuns] = useRunLog();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [msg, setMsg] = useState("");

  async function run(file: File) {
    setMsg("");
    setProgress(0);
    const reader = new HealthXmlReader(addDays(todayStr(), -365));
    let imp: HealthImport;
    try {
      const ok = await streamExport(file, (t) => reader.feed(t), setProgress);
      if (!ok) throw new Error("건강 앱 내보내기 파일이 아니거나 깨졌어요. 건강 앱에서 받은 \"내보내기.zip\"을 골라 주세요");
      imp = reader.result();
    } catch (e) {
      setProgress(null);
      // 압축 해제기 같은 내부 오류는 영어라 쉬운 말로 바꾼다
      setMsg(e instanceof Error && /[가-힣]/.test(e.message) ? e.message : "파일을 읽지 못했어요. 건강 앱에서 받은 \"내보내기.zip\"이 맞는지 확인해 주세요");
      return;
    }
    setProgress(null);
    const prev = { steps, sleep, body, runs };
    const m = mergeHealth(prev, imp);
    setSteps(m.steps);
    setSleep(m.sleep);
    setBody(m.body);
    setRuns(m.runs);
    const a = m.added;
    const parts = [a.steps && `걸음 ${a.steps}일`, a.sleep && `수면 ${a.sleep}일`, a.body && `몸 기록 ${a.body}일`, a.runs && `달리기 ${a.runs}번`].filter(Boolean);
    setMsg(parts.length ? `최근 1년: ${parts.join(" · ")}` : imp.records ? "새로 더할 기록이 없어요" : "건강 기록을 찾지 못했어요");
    if (parts.length)
      toast("건강 앱 기록을 가져왔어요", {
        label: "되돌리기",
        run: () => {
          setSteps(prev.steps);
          setSleep(prev.sleep);
          setBody(prev.body);
          setRuns(prev.runs);
          setMsg("");
        },
      });
  }

  return (
    <Card>
      <h2 className="font-bold">건강 앱에서 가져오기</h2>
      <p className="mt-1 text-[0.875rem] text-mute">건강 앱 → 프로필 → 모든 건강 데이터 내보내기. 나온 zip을 고르면 걸음·수면·체중·체지방·달리기를 최근 1년만 가져와요.</p>
      <Button className="mt-3 w-full" variant="ghost" onClick={() => fileRef.current?.click()} disabled={progress !== null}>
        {progress === null ? "내보내기 파일 고르기" : `읽는 중 ${Math.round(progress * 100)}%`}
      </Button>
      {progress !== null && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-panel" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="읽는 중">
          <div className="h-full bg-ac transition-[width]" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept=".zip,.xml,application/zip,text/xml"
        className="hidden"
        aria-label="건강 앱 내보내기 파일"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void run(f);
          e.target.value = "";
        }}
      />
      {msg && (
        <p className="mt-2 text-[0.8125rem] text-mute" aria-live="polite">
          {msg}
        </p>
      )}
      <ShortcutHelp />
    </Card>
  );
}

/** 아이폰 단축어 자동화로 매일 보내는 법 */
function ShortcutHelp() {
  const toast = useToast();
  const [url, setUrl] = useState("");
  return (
    <details className="mt-3 rounded-2xl bg-panel p-3 text-[0.8125rem]" onToggle={() => setUrl(`${location.origin}/api/health`)}>
      <summary className="cursor-pointer font-semibold">매일 자동으로: 단축어로 보내기</summary>
      <ol className="mt-2 list-decimal space-y-1.5 pl-4">
        <li>단축어 → 자동화 → 새로운 자동화 → 특정 시간(예: 매일 23:30) → 즉시 실행</li>
        <li>
          동작 추가: <b>건강 샘플 찾기</b>로 오늘 걸음(합계), 어젯밤 수면(잠든·깬 시각, HH:mm), 최근 체중·체지방
        </li>
        <li>
          <b>URL 콘텐츠 가져오기</b> · 방법 POST · 요청 본문 JSON
          <code className="mt-1 block rounded-lg bg-card px-2 py-1.5 text-[0.75rem]">{"{ steps, bed, wake, weight, fat }"}</code>
        </li>
      </ol>
      <div className="mt-2 flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-lg bg-card px-2 py-1.5 text-[0.75rem]">{url || "/api/health"}</code>
        <button
          type="button"
          className="min-h-9 shrink-0 rounded-full px-3 text-[0.8125rem] font-semibold text-ac hover:bg-card"
          onClick={() => void navigator.clipboard?.writeText(url).then(() => toast("주소를 복사했어요"), () => toast("복사하지 못했어요"))}
        >
          주소 복사
        </button>
      </div>
      <p className="mt-2 text-mute">빠진 값은 건너뛰고, 손으로 남긴 수면 기분은 그대로 둬요. 앱은 다음에 열 때 받아 와요.</p>
    </details>
  );
}
