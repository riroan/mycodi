import { describe, expect, it } from "vitest";
import { HealthXmlReader, applyHealthDay, mergeHealth } from "./healthxml";

const XML = `<?xml version="1.0" encoding="UTF-8"?>
<HealthData locale="ko_KR">
 <Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" unit="count" startDate="2026-12-14 08:00:00 +0900" endDate="2026-12-14 08:10:00 +0900" value="1200"/>
 <Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" unit="count" startDate="2026-12-14 12:00:00 +0900" endDate="2026-12-14 12:10:00 +0900" value="800"/>
 <Record type="HKQuantityTypeIdentifierStepCount" sourceName="Apple Watch" unit="count" startDate="2026-12-14 08:00:00 +0900" endDate="2026-12-14 08:10:00 +0900" value="2500"/>
 <Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" unit="count" startDate="2025-01-01 08:00:00 +0900" endDate="2025-01-01 08:10:00 +0900" value="99"/>
 <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Apple Watch" startDate="2026-12-13 23:40:00 +0900" endDate="2026-12-14 02:00:00 +0900" value="HKCategoryValueSleepAnalysisAsleepCore"/>
 <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Apple Watch" startDate="2026-12-14 02:00:00 +0900" endDate="2026-12-14 07:05:00 +0900" value="HKCategoryValueSleepAnalysisAsleepDeep"/>
 <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Apple Watch" startDate="2026-12-13 23:00:00 +0900" endDate="2026-12-14 07:30:00 +0900" value="HKCategoryValueSleepAnalysisInBed"/>
 <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Apple Watch" startDate="2026-12-14 15:00:00 +0900" endDate="2026-12-14 15:40:00 +0900" value="HKCategoryValueSleepAnalysisAsleepCore"/>
 <Record type="HKQuantityTypeIdentifierBodyMass" sourceName="Scale" unit="kg" startDate="2026-12-14 07:20:00 +0900" endDate="2026-12-14 07:20:00 +0900" value="72.34"/>
 <Record type="HKQuantityTypeIdentifierBodyFatPercentage" sourceName="Scale" unit="%" startDate="2026-12-14 07:20:00 +0900" endDate="2026-12-14 07:20:00 +0900" value="0.183">
  <MetadataEntry key="HKWasUserEntered" value="0"/>
 </Record>
 <Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="31.5" durationUnit="min" sourceName="Apple Watch" startDate="2026-12-14 19:00:00 +0900" endDate="2026-12-14 19:31:30 +0900">
  <MetadataEntry key="HKIndoorWorkout" value="0"/>
  <WorkoutStatistics type="HKQuantityTypeIdentifierActiveEnergyBurned" startDate="2026-12-14 19:00:00 +0900" endDate="2026-12-14 19:31:30 +0900" sum="356.2" unit="kcal"/>
  <WorkoutStatistics type="HKQuantityTypeIdentifierDistanceWalkingRunning" startDate="2026-12-14 19:00:00 +0900" endDate="2026-12-14 19:31:30 +0900" sum="5.02" unit="km"/>
  <WorkoutStatistics type="HKQuantityTypeIdentifierHeartRate" startDate="2026-12-14 19:00:00 +0900" endDate="2026-12-14 19:31:30 +0900" average="158.4" minimum="120" maximum="176" unit="count/min"/>
 </Workout>
 <Workout workoutActivityType="HKWorkoutActivityTypeWalking" duration="20" durationUnit="min" totalDistance="1.5" totalDistanceUnit="km" startDate="2026-12-14 20:00:00 +0900" endDate="2026-12-14 20:20:00 +0900"/>
</HealthData>`;

function read(xml: string, since?: string, size = 37) {
  const r = new HealthXmlReader(since);
  // 일부러 잘게 쪼개 넣어 태그가 조각 경계에 걸려도 되는지 본다
  for (let i = 0; i < xml.length; i += size) r.feed(xml.slice(i, i + size));
  return r.result();
}

describe("HealthXmlReader", () => {
  it("reads steps, sleep, body and runs across chunk boundaries", () => {
    const h = read(XML, "2026-01-01");
    // 아이폰 2,000 vs 워치 2,500 → 큰 쪽
    expect(h.steps).toEqual({ "2026-12-14": 2500 });
    // 누워 있던 시간(InBed)과 낮잠은 빼고 잠든 구간만
    expect(h.sleep).toEqual({ "2026-12-14": { bed: "23:40", wake: "07:05" } });
    expect(h.body["2026-12-14"]).toEqual({ weight: 72.3, fat: 18.3 });
    expect(h.runs).toEqual([{ start: "2026-12-14T19:00:00+09:00", date: "2026-12-14", min: 31.5, km: 5.02, kcal: 356, hr: 158 }]);
  });

  it("same result regardless of chunk size, and since filters old data", () => {
    expect(read(XML, "2026-01-01", 4096)).toEqual(read(XML, "2026-01-01", 7));
    expect(read(XML).steps["2025-01-01"]).toBe(99);
  });

  it("reads old-style workouts with totalDistance in miles", () => {
    const h = read(
      `<Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="1800" durationUnit="s" totalDistance="3.1" totalDistanceUnit="mi" totalEnergyBurned="300" startDate="2026-11-01 07:00:00 +0900" endDate="2026-11-01 07:30:00 +0900"/>`,
    );
    expect(h.runs[0]).toMatchObject({ min: 30, km: 4.99, kcal: 300 });
  });
});

describe("mergeHealth", () => {
  it("keeps manual sleep, fills body gaps and dedupes runs", () => {
    const imp = read(XML, "2026-01-01");
    const m = mergeHealth(
      {
        steps: { "2026-12-14": 100 },
        sleep: { "2026-12-14": { bed: "00:10", wake: "07:00", feel: 3 } },
        body: { "2026-12-14": { waist: 80 } },
        runs: [{ start: "2026-12-14T19:00:12+09:00", date: "2026-12-14", min: 31, km: 5 }],
      },
      imp,
    );
    expect(m.steps["2026-12-14"]).toBe(2500);
    expect(m.sleep["2026-12-14"]!.feel).toBe(3);
    expect(m.body["2026-12-14"]).toEqual({ weight: 72.3, fat: 18.3, waist: 80 });
    expect(m.runs.length).toBe(1);
    expect(m.added).toEqual({ steps: 1, sleep: 0, body: 1, runs: 0 });
  });
});

describe("applyHealthDay", () => {
  const cur = { steps: { "2026-12-14": 10 }, sleep: { "2026-12-15": { bed: "01:00", wake: "08:00", feel: 2 as const } }, body: { "2026-12-15": { waist: 81 } } };
  it("merges a day from Shortcuts, accepting numbers as text", () => {
    const r = applyHealthDay(cur, { date: "2026-12-15", steps: "8,123", bed: "23:40", wake: "7:05", weight: "72.34 kg", fat: 0.181 }, "2026-12-16");
    expect(r.date).toBe("2026-12-15");
    expect(r.steps).toEqual({ "2026-12-14": 10, "2026-12-15": 8123 });
    expect(r.sleep!["2026-12-15"]).toEqual({ bed: "23:40", wake: "07:05", feel: 2 });
    expect(r.body!["2026-12-15"]).toEqual({ waist: 81, weight: 72.3, fat: 18.1 });
    expect(r.saved).toEqual(["steps", "sleep", "body"]);
  });
  it("skips missing or bad values and defaults to today", () => {
    const r = applyHealthDay(cur, { steps: "", weight: "abc", bed: "23:00" }, "2026-12-16");
    expect(r.date).toBe("2026-12-16");
    expect(r.saved).toEqual([]);
    expect(r.steps ?? r.sleep ?? r.body).toBeUndefined();
  });
});

describe("sleep nights split before midnight", () => {
  it("keeps the part of the night that ended before midnight", () => {
    const seg = (a: string, b: string) => ` <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Watch" startDate="${a} +0900" endDate="${b} +0900" value="HKCategoryValueSleepAnalysisAsleepCore"/>\n`;
    const xml =
      seg("2026-12-13 22:40:00", "2026-12-13 23:30:00") +
      seg("2026-12-13 23:30:00", "2026-12-13 23:55:00") +
      seg("2026-12-13 23:55:00", "2026-12-14 03:00:00") +
      seg("2026-12-14 03:00:00", "2026-12-14 06:50:00") +
      seg("2026-12-14 15:00:00", "2026-12-14 15:40:00");
    expect(read(xml).sleep).toEqual({ "2026-12-14": { bed: "22:40", wake: "06:50" } });
  });
});
