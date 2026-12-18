"use client";
import Link from "next/link";
import { HealthImportCard } from "@/components/HealthImport";
import { useRef, useState } from "react";
import { TPO_LABEL, type Tpo } from "@mycodi/engine";
import {
  Button,
  Card,
  Chip,
  Field,
  Page,
  Seg,
  inputCls,
} from "@/components/ui";
import { useProfile, useTodayAlertsOff } from "@/lib/data";
import { ToneCard } from "@/components/ToneCard";
import { FitCard } from "@/components/FitCard";
import { exportAll, importAll, todayStr } from "@/lib/store";
import { useToast } from "@/components/Toast";

export default function MePage() {
  const [p, setP] = useProfile();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);

  async function backup() {
    const b = await exportAll();
    const blob = new Blob([JSON.stringify(b)], { type: "application/json" });
    const file = new File([blob], `mycodi-${todayStr()}.json`, {
      type: "application/json",
    });
    // iPhone PWA: 공유 시트로 파일 앱/에어드롭에 저장
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "mycodi 백업" });
        return;
      } catch {
        /* 사용자가 닫음 → 다운로드로 */
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("백업 파일을 저장했어요");
  }

  async function restore(f: File) {
    let json: unknown;
    try {
      json = JSON.parse(await f.text());
    } catch {
      return setRestoreMsg("백업 파일(.json)을 읽지 못했어요. '백업 파일 만들기'로 받은 파일을 골라 주세요.");
    }
    try {
      const r = await importAll(json);
      setRestoreMsg(`${r.restored}개 항목을 복원했어요${r.skipped.length ? ` (모양이 맞지 않아 ${r.skipped.length}개는 건너뜀)` : ""}. 새로 고침합니다…`);
      setTimeout(() => location.reload(), r.skipped.length ? 2500 : 700);
    } catch (e) {
      setRestoreMsg(e instanceof Error ? e.message : "복원하지 못했어요");
    }
  }


  const toggleTpo = (t: Tpo) =>
    setP({
      ...p,
      mainTpos: p.mainTpos.includes(t)
        ? p.mainTpos.filter((x) => x !== t)
        : [...p.mainTpos, t],
    });

  return (
    <Page
      title="내 정보"
      right={
        <Link
          href="/today"
          className="flex min-h-11 items-center px-2 text-sm text-mute lg:hidden"
        >
          닫기
        </Link>
      }
    >
      {/* 데스크톱: 카드 높이가 제각각이라 그리드 대신 두 단 흐름으로 */}
      <div className="grid grid-cols-1 gap-3 lg:block lg:columns-2 lg:gap-5 lg:[&>*]:mb-5 [&>*]:break-inside-avoid">
        <Card className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Field label="키 (cm)">
              <BodyNum value={p.height} min={100} max={230} onChange={(n) => setP({ ...p, height: n })} />
            </Field>
            <Field label="몸무게 (kg)">
              <BodyNum value={p.weight} min={30} max={250} onChange={(n) => setP({ ...p, weight: n })} />
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-[0.8125rem] text-mute">추위</p>
            <Seg
              value={p.coldSensitivity}
              options={[
                { v: -2, label: "더위 많이" },
                { v: -1, label: "더위 조금" },
                { v: 0, label: "보통" },
                { v: 1, label: "추위 조금" },
                { v: 2, label: "추위 많이" },
              ]}
              onChange={(coldSensitivity) => setP({ ...p, coldSensitivity })}
            />
          </div>
          <div>
            <p className="mb-1.5 text-[0.8125rem] text-mute">회사 복장</p>
            <Seg
              value={p.dressCode}
              options={[
                { v: "none", label: "자유" },
                { v: "bizcasual", label: "비즈니스 캐주얼" },
                { v: "suit", label: "정장" },
              ]}
              onChange={(dressCode) => setP({ ...p, dressCode })}
            />
          </div>
          <div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(TPO_LABEL) as Tpo[])
                .filter((t) => t !== "workout")
                .map((t) => (
                  <Chip
                    key={t}
                    on={p.mainTpos.includes(t)}
                    onClick={() => toggleTpo(t)}
                  >
                    {TPO_LABEL[t]}
                  </Chip>
                ))}
            </div>
          </div>
        </Card>

        <ToneCard />

        <AlertsCard />
        <FitCard />

        <Card>
          <h2 className="font-bold">아이폰 홈 화면에 설치</h2>
          <p className="mt-1 text-[0.875rem] text-mute">
            Safari 공유 → 홈 화면에 추가
          </p>
        </Card>

        <HealthImportCard />

        <Card>
          <h2 className="font-bold">백업과 복원</h2>
          <p className="mt-1 text-[0.875rem] text-mute">
            데이터는 내 서버에 저장되고 이 기기에 사본이 있어요. 따로 보관하려면 백업하세요.
          </p>
          <div className="mt-3 flex gap-2">
            <Button className="flex-1" onClick={() => void backup()}>
              백업 파일 만들기
            </Button>
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => fileRef.current?.click()}
            >
              백업에서 복원
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void restore(f);
                e.target.value = "";
              }}
            />
          </div>
          {restoreMsg && (
            <p className="mt-2 text-[0.8125rem] text-mute">{restoreMsg}</p>
          )}
        </Card>

      </div>
    </Page>
  );
}

const ALERTS: [string, string][] = [
  ["mission", "오늘의 한 끗 미션"],
  ["workout", "운동하는 날"],
  ["protein", "운동 후 단백질"],
  ["event", "중요한 날 준비"],
  ["cycles", "관리 주기 (이발·손톱…)"],
  ["skin", "스킨케어 다 쓸 때"],
  ["sleep", "취침 시각·수면 기록"],
  ["laundry", "빨래 바구니"],
  ["hair", "머리 무너지는 날씨"],
  ["order", "택배·반품 마감"],
  ["price", "찜 가격 내림"],
];

/** 오늘 화면 위쪽 알림 중 볼 것만 고르기 */
function AlertsCard() {
  const [off, setOff] = useTodayAlertsOff();
  return (
    <Card>
      <h2 className="font-bold">오늘 화면 알림</h2>
      <p className="mt-1 text-[0.8125rem] text-mute">
        켜진 것({ALERTS.length - off.filter((k) => ALERTS.some(([a]) => a === k)).length}/{ALERTS.length})만 오늘 화면 위에 떠요. 눌러서 켜고 끄기
      </p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="오늘 화면 알림 켜고 끄기">
        {ALERTS.map(([k, label]) => (
          <Chip key={k} on={!off.includes(k)} onClick={() => setOff((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]))}>
            {label}
          </Chip>
        ))}
      </div>
    </Card>
  );
}

/**
 * 키·몸무게 칸: 입력하는 동안은 글자 그대로 두고(72. 처럼 소수점까지 친 상태 유지),
 * 맞는 범위의 숫자일 때만 저장한다. 비우면 지운다. 범위를 벗어나면 칸 아래에 알려 준다.
 */
function BodyNum({ value, min, max, onChange }: { value?: number; min: number; max: number; onChange: (n: number | undefined) => void }) {
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? (value !== undefined ? String(value) : "");
  const n = Number(shown.replace(",", "."));
  const bad = shown.trim() !== "" && !(Number.isFinite(n) && n >= min && n <= max);
  return (
    <>
      <input
        className={`${inputCls} ${bad ? "border-warn" : ""}`}
        inputMode="decimal"
        value={shown}
        aria-invalid={bad}
        onChange={(e) => {
          const t = e.target.value.replace(/[^\d.,]/g, "");
          setText(t);
          const v = Number(t.replace(",", "."));
          if (t.trim() === "") onChange(undefined);
          else if (Number.isFinite(v) && v >= min && v <= max) onChange(Math.round(v * 10) / 10);
        }}
        onBlur={() => setText(null)}
      />
      {bad && <span className="mt-1 block text-[0.75rem] text-warn">{min}~{max} 사이로 넣어 주세요</span>}
    </>
  );
}
