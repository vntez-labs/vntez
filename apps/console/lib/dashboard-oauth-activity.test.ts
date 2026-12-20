import { test } from "node:test"
import assert from "node:assert/strict"
import { summarizeOAuthActivity } from "../features/dashboard/data/oauth-activity"

const now = new Date("2026-12-01T12:00:00Z")
const since = new Date("2026-11-24T12:00:00Z")
const base = {
  client_id: "example",
  user_id: "user",
  redirect_uri: "https://example.com/callback",
  created_at: "2026-12-01T01:00:00Z",
  expires_at: "2026-12-02T01:00:00Z",
}

test("counts consumed, expired and pending codes without exposing code values", () => {
  const result = summarizeOAuthActivity(
    [
      { ...base, code: "never-expose-this-secret", used: true },
      { ...base, code: "another-secret", used: false },
      { ...base, used: false, expires_at: "2026-12-01T02:00:00Z" },
    ],
    now,
    since
  )
  assert.equal(result.totalRequests, 3)
  assert.equal(result.successfulCodes, 1)
  assert.equal(result.failedCodes, 1)
  assert.equal(result.successRate, "33%")
  assert.equal(result.sevenDayTrend.at(-1)?.date, "2026-12-01")
  assert.equal(result.sevenDayTrend.at(-1)?.total, 3)
  assert.ok(!JSON.stringify(result).includes("secret"))
  assert.equal(result.recentEvents[0]?.codePrefix, "[redacted]")
})

test("empty data does not claim a successful exchange", () => {
  const result = summarizeOAuthActivity([], now, since)
  assert.equal(result.successRate, "0%")
  assert.equal(result.totalRequests, 0)
  assert.equal(result.sevenDayTrend.length, 7)
  assert.ok(result.sevenDayTrend.every((day) => day.total === 0))
})
