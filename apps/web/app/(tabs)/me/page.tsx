"use client";
import Link from "next/link";
import { useState } from "react";
import { TPO_LABEL, type Tpo } from "@mycodi/engine";
import { Button, Card, Chip, Field, Page, Seg, inputCls } from "@/components/ui";
import { useCloset, useProfile } from "@/lib/data";

export default function MePage() {
  const [p, setP] = useProfile();
  const [closet, setCloset] = useCloset();
  const [confirmClear, setConfirmClear] = useState(false);
  const samples = closet.filter((i) => i.id.startsWith("s-")).length;

  const toggleTpo = (t: Tpo) => setP({ ...p, mainTpos: p.mainTpos.includes(t) ? p.mainTpos.filter((x) => x !== t) : [...p.mainTpos, t] });

  return (
    <Page
      title="내 정보"
      right={
        <Link href="/today" className="flex min-h-11 items-center px-2 text-sm text-mute">
          닫기
        </Link>
      }
    >
      <Card className="mb-3 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Field label="키 (cm)">
            <input className={inputCls} inputMode="numeric" value={p.height ?? ""} onChange={(e) => setP({ ...p, height: Number(e.target.value) || undefined })} />
          </Field>
          <Field label="몸무게 (kg)">
            <input className={inputCls} inputMode="numeric" value={p.weight ?? ""} onChange={(e) => setP({ ...p, weight: Number(e.target.value) || undefined })} />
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
          <p className="mb-1.5 text-[13px] text-mute">자주 가는 자리 (쇼핑 추천 기준)</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TPO_LABEL) as Tpo[])
              .filter((t) => t !== "workout")
              .map((t) => (
                <Chip key={t} on={p.mainTpos.includes(t)} onClick={() => toggleTpo(t)}>
                  {TPO_LABEL[t]}
                </Chip>
              ))}
          </div>
        </div>
      </Card>

      <Card className="mb-3">
        <h2 className="font-bold">아이폰 홈 화면에 설치</h2>
        <p className="mt-1 text-[14px] text-mute">Safari에서 공유 버튼 → “홈 화면에 추가”. 설치하면 주소창 없이 앱처럼 열립니다.</p>
      </Card>

      {samples > 0 && (
        <Card>
          <h2 className="font-bold">예시 옷 {samples}벌</h2>
          <p className="mt-1 text-[14px] text-mute">처음에 넣어 둔 예시입니다. 내 옷을 등록했다면 지워 주세요.</p>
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
    </Page>
  );
}
