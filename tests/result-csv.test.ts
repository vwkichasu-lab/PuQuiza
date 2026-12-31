import test from "node:test";
import assert from "node:assert/strict";
import { serializeResultsToCsv } from "../src/lib/result-csv.ts";

test("serializes result rows to CSV with quoting and per-question answers", () => {
  const csv = serializeResultsToCsv([
    {
      studentId: "PUIT/12345678",
      group: 'Group "A", Morning',
      status: "submitted",
      result: { earned: 8, possible: 10, percentage: 80 },
      answers: {
        q1: "printf",
        q2: ["a", "c"],
        q3: 'He said "hello"\nthen left',
      },
    },
    {
      studentId: "PUIT/87654321",
      group: "Group B",
      status: "active",
      result: null,
      answers: { q2: "b" },
    },
  ], ["q1", "q2", "q3"]);

  const expected = [
    "studentId,group,score,percentage,status,q1,q2,q3",
    'PUIT/12345678,"Group ""A"", Morning",8/10,80,submitted,printf,a; c,"He said ""hello""',
    'then left"',
    "PUIT/87654321,Group B,,,active,,b,",
  ].join("\n");
  assert.equal(csv, expected);
});

test("derives question columns from rows when not provided", () => {
  const csv = serializeResultsToCsv([
    { studentId: "S1", group: "G1", status: "submitted", result: { earned: 1, possible: 2, percentage: 50 }, answers: { q2: "x" } },
    { studentId: "S2", group: "G1", status: "submitted", result: { earned: 2, possible: 2, percentage: 100 }, answers: { q1: "y" } },
  ]);
  assert.equal(csv.split("\n")[0], "studentId,group,score,percentage,status,q2,q1");
});
