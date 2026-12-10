import { describe, it, expect } from "vitest";
import { deliveryStatus, orderAlerts, type Order } from "./orders";

const o = (id: string, orderedOn: string, x: Partial<Order> = {}): Order => ({ id, productId: "p", name: "셔츠", orderedOn, ...x });

describe("orders", () => {
  it("주문 후 1~3일에 도착하고 단계가 앞으로만 간다", () => {
    for (const id of "abcdefghijklmnop".split("")) {
      const order = o(id, "2026-12-01");
      const arrive = deliveryStatus(order, "2026-12-01").arriveOn;
      expect(arrive >= "2026-12-02" && arrive <= "2026-12-04").toBe(true);
      const order_ = ["paid", "preparing", "shipping", "out", "arrived"];
      let last = 0;
      for (let d = 1; d <= 12; d++) {
        const st = deliveryStatus(order, `2026-12-${String(d).padStart(2, "0")}`).stage;
        expect(order_.indexOf(st)).toBeGreaterThanOrEqual(last);
        last = order_.indexOf(st);
      }
      expect(deliveryStatus(order, arrive).stage).toBe("out");
      expect(deliveryStatus(order, "2026-12-01").stage).toBe("paid");
    }
  });
  it("반품 마감은 도착 + 7일", () => {
    const order = o("a", "2026-12-01");
    const s = deliveryStatus(order, "2026-12-20");
    expect(s.stage).toBe("arrived");
    const a = new Date(s.arriveOn + "T00:00:00Z");
    a.setUTCDate(a.getUTCDate() + 7);
    expect(s.returnBy).toBe(a.toISOString().slice(0, 10));
    expect(s.returnLeft!).toBeLessThan(0);
  });
  it("알림: 도착 당일, 도착 직후, 반품 임박. 옷장에 넣었거나 반품했으면 없음", () => {
    const order = o("a", "2026-12-01");
    const arrive = deliveryStatus(order, "2026-12-01").arriveOn;
    expect(orderAlerts([order], arrive)[0]!.kind).toBe("arriving");
    const by = deliveryStatus(order, arrive).returnBy;
    const twoBefore = new Date(by + "T00:00:00Z");
    twoBefore.setUTCDate(twoBefore.getUTCDate() - 2);
    const d2 = twoBefore.toISOString().slice(0, 10);
    expect(orderAlerts([order], d2)[0]).toMatchObject({ kind: "return", text: "셔츠 반품 마감 D-2" });
    expect(orderAlerts([{ ...order, closetOn: arrive }], d2)).toEqual([]);
    expect(orderAlerts([{ ...order, returnedOn: arrive }], arrive)).toEqual([]);
  });
});
