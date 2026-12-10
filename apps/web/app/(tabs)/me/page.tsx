"use client";
import Link from "next/link";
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
import { useCloset, useProfile, useTodayAlertsOff } from "@/lib/data";
import { ToneCard } from "@/components/ToneCard";
import { FitCard } from "@/components/FitCard";
import { exportAll, importAll, todayStr } from "@/lib/store";
import { useToast } from "@/components/Toast";

export default function MePage() {
  const [p, setP] = useProfile();
  const [closet, setCloset] = useCloset();
  const [confirmClear, setConfirmClear] = useState(false);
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
    try {
      const n = await importAll(JSON.parse(await f.text()));
      setRestoreMsg(`${n}개 항목을 복원했어요. 새로 고침합니다…`);
      setTimeout(() => location.reload(), 700);
    } catch (e) {
      setRestoreMsg(e instanceof Error ? e.message : "복원하지 못했어요");
    }
  }

  const samples = closet.filter((i) => i.id.startsWith("s-")).length;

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
              <input
                className={inputCls}
                inputMode="numeric"
                value={p.height ?? ""}
                onChange={(e) =>
                  setP({ ...p, height: Number(e.target.value) || undefined })
                }
              />
            </Field>
            <Field label="몸무게 (kg)">
              <input
                className={inputCls}
                inputMode="numeric"
                value={p.weight ?? ""}
                onChange={(e) =>
                  setP({ ...p, weight: Number(e.target.value) || undefined })
                }
              />
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] text-mute">추위</p>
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
            <p className="mb-1.5 text-[13px] text-mute">회사 복장</p>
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
            <p className="mb-1.5 text-[13px] text-mute">
              자주 가는 자리 (쇼핑 추천 기준)
            </p>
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
          <p className="mt-1 text-[14px] text-mute">
            Safari에서 공유 버튼 → “홈 화면에 추가”. 설치하면 주소창 없이 앱처럼
            열립니다.
          </p>
        </Card>

        <Card>
          <h2 className="font-bold">백업과 복원</h2>
          <p className="mt-1 text-[14px] text-mute">
            옷장·코디·기록은 이 기기에만 저장돼요. 아이폰은 오래 열지 않은
            사이트 데이터를 지울 수 있으니 가끔 백업해 두세요.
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
            <p className="mt-2 text-[13px] text-mute">{restoreMsg}</p>
          )}
        </Card>

        {samples > 0 && (
          <Card>
            <h2 className="font-bold">예시 옷 {samples}벌</h2>
            <p className="mt-1 text-[14px] text-mute">
              처음에 넣어 둔 예시입니다. 내 옷을 등록했다면 지워 주세요.
            </p>
            <Button
              variant="ghost"
              className="mt-2 w-full text-warn"
              onClick={() => {
                if (!confirmClear) return setConfirmClear(true);
                setCloset((c) => c.filter((i) => !i.id.startsWith("s-")));
                setConfirmClear(false);
              }}
            >
              {confirmClear ? "정말 지우기" : "예시 옷 지우기"}
            </Button>
          </Card>
        )}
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
  ["salon", "미용실 예약"],
  ["hair", "머리 무너지는 날씨"],
  ["order", "택배·반품 마감"],
  ["restock", "재입고"],
  ["price", "찜 가격 내림"],
];

/** 오늘 화면 위쪽 알림 중 볼 것만 고르기 */
function AlertsCard() {
  const [off, setOff] = useTodayAlertsOff();
  return (
    <Card>
      <h2 className="font-bold">오늘 화면 알림</h2>
      <p className="mb-3 mt-0.5 text-[13px] text-mute">오늘 화면 위쪽에 띄울 것만 켜 두세요.</p>
      <div className="flex flex-wrap gap-2">
        {ALERTS.map(([k, label]) => (
          <Chip key={k} on={!off.includes(k)} onClick={() => setOff((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]))}>
            {label}
          </Chip>
        ))}
      </div>
    </Card>
  );
}
