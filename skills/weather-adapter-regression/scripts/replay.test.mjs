import {test} from "node:test";
import assert from "node:assert/strict";
import {cases} from "./cases.mjs";

function example({input, target}, fault) {
  const hit = input.comparisons.find(({observation:o}) =>
    (fault === "ignore-source" || o.source === target.source) &&
    (fault === "numeric-id" ? +o.station_id === +target.station_id : o.station_id === target.station_id));
  const o = hit?.observation;
  const c = fault === "truthy" ? o?.temperature_c || null : o?.temperature_c ?? null;
  const difference = c == null ? null : input.interpolated.temperature_c - c;
  const deltaC = fault === "absolute" && difference != null ? Math.abs(difference) : difference;
  const ageSeconds = o ? (Date.parse(input.analyzed_at) - Date.parse(o.observed_at))/1000 : null;
  return {found: Boolean(o), c, deltaC, ageSeconds};
}
for (const entry of cases) test(entry.name, () => {
  assert.deepEqual(example(entry), entry.expected);
  for (const r of entry.input.comparisons)
    if (r.observation.temperature_c != null)
      assert.equal(entry.input.interpolated.temperature_c - r.observation.temperature_c, r.model_minus_observation_c);
});
for (const [fault, name] of [["ignore-source","absent"],["numeric-id","baseline"],["truthy","baseline"],["absolute","warmer"]])
  test("detects " + fault, () => {
    const entry = cases.find(e => e.name === name);
    assert.notDeepEqual(example(entry, fault), entry.expected);
  });
