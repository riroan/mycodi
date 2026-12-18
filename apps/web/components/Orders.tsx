"use client";
import { CATALOG, STAGE_LABEL, deliveryStatus, productToItem, type Order } from "@mycodi/engine";
import { useCloset, useOrders } from "@/lib/data";
import { catalogToProduct } from "@/lib/shop-types";
import { useToast } from "@/components/Toast";
import { todayStr, uid } from "@/lib/store";
import { restoreById } from "@/lib/undo";

const md = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일`;

/** 진행 중 주문: 받았는데 옷장에 안 넣었고 반품도 안 한 것 */
export const isOpenOrder = (o: Order) => !o.closetOn && !o.returnedOn;

/** 주문 기록. 받았어요를 누르면 반품 마감을 세고, 옷장에 넣거나 반품 기록 */
export function OrdersPanel() {
  const [orders, setOrders] = useOrders();
  const [, setCloset] = useCloset();
  const toast = useToast();
  const today = todayStr();
  const open = orders.filter(isOpenOrder);
  const done = orders.filter((o) => !isOpenOrder(o)).slice(0, 5);

  function update(id: string, patch: Partial<Order>) {
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }
  function toCloset(o: Order) {
    const c = CATALOG.find((x) => x.id === o.productId);
    if (!c) return;
    const prev = orders.filter((x) => x.id === o.id);
    const p = catalogToProduct(c);
    const it = { ...productToItem(c, uid(), new Date().toISOString()), source: { price: o.price, mall: c.shop ?? "musinsa", url: p.url } };
    setCloset((cl) => [it, ...cl]);
    update(o.id, { closetOn: today });
    toast("옷장에 넣었어요", {
      label: "되돌리기",
      run: () => {
        setCloset((cl) => cl.filter((i) => i.id !== it.id));
        setOrders(restoreById(prev));
      },
    });
  }
  function returned(o: Order) {
    update(o.id, { returnedOn: today });
    toast("반품으로 기록했어요", { label: "되돌리기", run: () => setOrders(restoreById([o])) });
  }

  if (!orders.length) return <p className="rounded-2xl bg-panel p-3 text-[0.8125rem] text-mute">아직 주문이 없어요.</p>;

  return (
    <div className="space-y-5">
      {open.length > 0 && (
        <ul className="space-y-3">
          {open.map((o) => {
            const s = deliveryStatus(o, today);
            const arrived = s.stage === "arrived";
            return (
              <li key={o.id} className="rounded-2xl border border-line p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="min-w-0 truncate text-[0.9375rem] font-semibold">{o.name}</p>
                  <p className="shrink-0 text-[0.8125rem] font-semibold text-ac">{STAGE_LABEL[s.stage]}</p>
                </div>
                <p className="mt-0.5 text-[0.75rem] text-mute tabular-nums">
                  {o.size ? `${o.size} · ` : ""}
                  {md(o.orderedOn)} 주문{arrived ? ` · ${md(o.arrivedOn!)} 받음` : ""}
                </p>
                {!arrived && (
                  <button onClick={() => update(o.id, { arrivedOn: today })} className="mt-2.5 min-h-10 w-full rounded-full bg-ink text-[0.8125rem] font-semibold text-bg">
                    받았어요
                  </button>
                )}
                {arrived && (
                  <>
                    <p className={`mt-3 text-[0.8125rem] ${(s.returnLeft ?? 0) <= 2 ? "font-semibold" : ""}`}>
                      {s.returnLeft! >= 0
                        ? `반품은 ${md(s.returnBy!)}까지 (${s.returnLeft === 0 ? "오늘 마감" : `${s.returnLeft}일 남음`}). 입어 보고 정하세요.`
                        : "반품 기간이 지났어요."}
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <button onClick={() => toCloset(o)} className="min-h-10 flex-1 rounded-full bg-ink text-[0.8125rem] font-semibold text-bg">
                        옷장에 넣기
                      </button>
                      {s.returnLeft! >= 0 && (
                        <button onClick={() => returned(o)} className="min-h-10 flex-1 rounded-full border border-line text-[0.8125rem] font-semibold">
                          반품했어요
                        </button>
                      )}
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {done.length > 0 && (
        <section>
          <h3 className="mb-1.5 text-[0.875rem] font-bold">지난 주문</h3>
          <ul className="divide-y divide-line text-[0.8125rem]">
            {done.map((o) => (
              <li key={o.id} className="flex justify-between gap-2 py-2">
                <span className="min-w-0 truncate">{o.name}</span>
                <span className="shrink-0 text-mute tabular-nums">{o.returnedOn ? `${md(o.returnedOn)} 반품` : `${md(o.closetOn!)} 옷장에 넣음`}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
