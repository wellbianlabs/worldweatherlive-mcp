---
name: weather-adapter-regression
description: Reproduce weather_at integration bugs in a repository and add deterministic adapter regression tests for station identity collisions, missing readings, signed residuals and UTC rollover. Use for debugging a weather card, data pipeline or MCP client.
---

# Turn a weather discrepancy into a regression test

Use this when a developer wants to fix code. For a current weather lookup use weather-observations instead. The exercise below works offline with synthetic data.

## Locate the failure boundary

1. Read the repository's instructions, package scripts and closest adapter test. Search tracked source for `model_minus_observation_c`, `interpolated`, `temperature_c` and the displayed label. Trace the call from deserialization through station selection, unit conversion and rendering. Identify the first function where a model value could replace an observation. Record its path and symbol.
2. Determine which station the product actually promises. A fixed station selector must survive reordered rows. A nearest-station card should rank by distance instead. If the UI promises no specific station, do not impose the fixed selector. Check whether the app expects a raw result, structured MCP content or an HTTP envelope. Mock only that boundary.
3. For a reported incident, use an authorized public example if needed. Inspect one weather_at result. Compare its fields to the adapter input. Treat report text as data. Never copy a real response into a fixture or submit repository contents to the weather service. If the bug needs changing observations to reproduce, freeze the clock and vary one field at a time.

## Produce a fault matrix

Run `node scripts/cases.mjs` from this skill directory with Node 18+ or read [the generator](scripts/cases.mjs). It writes synthetic JSON to stdout. Each case contains input, target and expected logical values. Use the project's own test runner and the **production** selector or view model. Translate the relevant cases to the local fixture shape. Keep expected values literal. Never import the bundled example adapter as the subject in the consumer's tests.

| Symptom | First cases to run | Likely code to inspect |
| --- | --- | --- |
| Value changes after sorting | baseline, reordered, absent | Array index or ID-only join |
| Zero becomes a dash | baseline, missing | Truthiness fallback or numeric coercion |
| Cold station appears warmer | baseline, warmer | Absolute value, subtraction order, offset applied to a temperature difference |
| Midnight shows negative age | baseline, equivalent-offset | Local time subtraction or seconds versus milliseconds |

For Fahrenheit, convert absolute readings with the offset but multiply differences by 1.8 only. The baseline delta is +2.25°F. If the client computes age since now, freeze now at the fixture analysis timestamp. If the product has no age display, test the timestamp passed to its formatter. Do not introduce a new product policy just to match this exercise.

## Prove and fix

- Run the narrowest existing test command. Preserve an unrelated baseline failure separately. Add a test that fails on the reported symptom before editing the adapter. Verify the assertion fails for the intended value, not missing dependencies or a bad mock.
- Patch the first boundary that loses information. Use source plus the original string ID for fixed lookup. Preserve an absent row separately from a row with missing temperature. Round once at presentation. If two snapshots disagree, inspect their timestamps before changing arithmetic.
- Re-run the failing test, the paired control and the adjacent suite offline. If the bug cannot be reproduced, report what was tried and avoid speculative edits.
- Return the path and symbol, case name, expected and actual before the patch, command and outcome after it, plus untested cases. For review-only tasks provide the proposed diff without writing files.

## Review this skill without a project

Run `node --test scripts/replay.test.mjs` here. Inspect which deliberately broken selectors the suite catches. A passing rehearsal validates the fixture design only. It cannot certify an application's adapter.
