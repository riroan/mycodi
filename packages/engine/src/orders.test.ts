import { describe, expect, it } from "vitest";
import { deliveryStatus, orderAlerts, type Order } from "./orders";

const o = (p: Partial<Order>): Order => ({ id: "o1", productId: "p", name: "코트", orderedOn: "2026-12-01", ...p });

describe("orders", () => {
  it("받기 전엔 기다리는 중, 받으면 7일 반품 마감", () => {
    expect(deliveryStatus(o({}), "2026-12-10").stage).toBe("waiting");
    expect(deliveryStatus(o({ arrivedOn: "2026-12-05" }), "2026-12-10")).toEqual({ stage: "arrived", returnBy: "2026-12-12", returnLeft: 2 });
  });
  it("반품 마감 2일 이내만 알림, 옷장에 넣었거나 반품했으면 없음", () => {
    expect(orderAlerts([o({ arrivedOn: "2026-12-05" })], "2026-12-10")[0]!.text).toBe("코트 반품 마감 D-2");
    expect(orderAlerts([o({ arrivedOn: "2026-12-09" })], "2026-12-10")).toEqual([]);
    expect(orderAlerts([o({ arrivedOn: "2026-12-05", closetOn: "2026-12-06" })], "2026-12-10")).toEqual([]);
    expect(orderAlerts([o({})], "2026-12-10")).toEqual([]);
  });
});
