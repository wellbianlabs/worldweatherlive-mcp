// Fictional observations with a fixed clock. No network or filesystem writes.
import { pathToFileURL } from "node:url";

const target = {source: "TEST", station_id: "007"};
const row = (source, station_id, temperature_c, observed_at, delta) => ({
  observation: {source, station_id, temperature_c, observed_at},
  model_minus_observation_c: delta
});
const midnight = "2026-01-31T23:58:00Z";
const other = row("OTHER", "007", 8, midnight, -6.75);
const near = row("TEST", "7", 3, midnight, -1.75);
const zero = row("TEST", "007", 0, midnight, 1.25);
function fixture(name, comparisons, found, c, deltaC, ageSeconds) {
  return {name, target, input: {
    analyzed_at: "2026-02-01T00:03:00Z",
    interpolated: {temperature_c: 1.25}, comparisons
  }, expected: {found, c, deltaC, ageSeconds}};
}
export const cases = [
  fixture("baseline", [other, near, zero], true, 0, 1.25, 300),
  fixture("reordered", [zero, near, other], true, 0, 1.25, 300),
  fixture("absent", [other, near], false, null, null, null),
  fixture("missing", [row("TEST","007",null,midnight,null)], true, null, null, 300),
  fixture("warmer", [row("TEST","007",2,midnight,-0.75)], true, 2, -0.75, 300),
  fixture("equivalent-offset", [row("TEST","007",0,"2026-02-01T08:58:00+09:00",1.25)], true, 0, 1.25, 300)
];
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(cases, null, 2));
