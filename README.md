# WorldWeather Live MCP

**5,350,640 distinct location coordinates across 246 countries and territories.** Search from cities to villages and compare local weather estimates with time-stamped station readings. Nearby places may share a grid cell. [See how coverage is counted](https://worldweatherlive.io/about.html).

**Which model came closest?** The [daily forecast benchmark](https://worldweatherlive.io/benchmark.html) matches predictions to observations at the same coordinates and time. Compare hit rates, mean absolute errors and sample counts across 288 verification sites, five weather variables and nine forecast horizons. Regional coverage and available samples vary.

The hosted MCP tools provide current conditions and station reports. Explore [forecasts up to 15 days](https://worldweatherlive.io/#forecast) and daily model scores on the website. The offline verification skill also scores forecasts from your own files.

[Live map](https://worldweatherlive.io/) · [Agent guide](https://worldweatherlive.io/agents.html) · [Station coverage and sources](https://worldweatherlive.io/sources.html#countrySection) · [OpenAPI](https://worldweatherlive.io/agent/openapi.json)

A public, read-only weather service for AI agents. Compare nearby stations, airport METARs and marine observations with an interpolated point estimate. Each comparison includes a signed difference and observation time. No account, API key or local installation is required.

This repository contains client configuration and metadata for the hosted service. The server implementation runs separately.

## Compare forecasts offline in CI

Ask Copilot to use [weather-verification](skills/weather-verification/SKILL.md) to compare two archived forecast providers against station observations by lead time. Ask which samples were excluded and whether fewer rain false alarms came at the cost of more missed events. The scripts require only Node 18+ and saved files. The hosted service is optional.

Run the synthetic example from the repository root.

```sh
node skills/weather-verification/scripts/import.mjs skills/weather-verification/example.json | node skills/weather-verification/scripts/verify.mjs
```

## Publisher and privacy

[Wellbian Labs](https://wellbianlabs.io/) publishes this plugin. Review the [Terms of Service](https://wellbianlabs.io/legal/terms-of-service) and [Privacy Policy](https://wellbianlabs.io/legal/privacy-policy). For support, contact [Wellbian Labs](mailto:contact@wellbianlabs.io).

Queries send the requested place name, coordinates, or station and network filters to WorldWeather Live over HTTPS. Use a public landmark or city center when a precise location is unnecessary. Do not include credentials or private addresses in a query.

## Reproduce an integration bug in Copilot

Try this prompt in a project with a weather adapter.

> Use weather-adapter-regression to trace the weather card selector. Reproduce a missing 0°C reading and a cross-provider ID collision using synthetic data. Show the failing assertion before patching the selector, then run its existing suite. Do not call a live service.

[Follow the debugging workflow](skills/weather-adapter-regression/SKILL.md). From the repository root with Node 18 or later, run this optional offline rehearsal. No dependencies or setup scripts are needed.

```sh
node skills/weather-adapter-regression/scripts/cases.mjs
node --test skills/weather-adapter-regression/scripts/replay.test.mjs
```

The first command prints six synthetic input/expected pairs. The second checks the examples and demonstrates four detectable implementation mistakes. Use your own production adapter in project tests. These scripts do not run on installation.

## Connect

Use Streamable HTTP at `https://worldweatherlive.io/mcp/`. Keep the trailing slash. For clients using an MCP servers configuration:

```json
{
  "mcpServers": {
    "worldweatherlive": {
      "type": "http",
      "url": "https://worldweatherlive.io/mcp/"
    }
  }
}
```

## Tools

| Tool | Example input | Result |
| --- | --- | --- |
| search_places | `{"q":"Seoul"}` | City and district coordinates |
| station_coverage | `{"country":"JP"}` | Network counts, provider URLs and fetch status |
| station_reports | `{"source":"KMA","station_id":"108"}` | Latest Seoul station report |
| weather_at | `{"lat":37.5665,"lon":126.978}` | Interpolated conditions and model minus observation by station |

Try asking “Compare Seoul City Hall with station KMA 108. Include UTC observation times and the signed temperature difference.”

## Data quality

[Try the JSON API](https://worldweatherlive.io/agent/weather_at?lat=37.5665&lon=126.978). Analysis runs approximately every five minutes. Reports may be up to three hours old at analysis time. Check `observed_at`, `analyzed_at` and network status. Missing values are null. Humidity can be derived. Cite the provider and station ID. This service supplies current conditions, not official forecasts or warnings. Submit only public place names or coordinates you are comfortable sending to the hosted service.

For issues, include a public example query, expected result and UTC timestamp. Do not include private locations or credentials.

## Gemini CLI

Install from this public repository with `gemini extensions install https://github.com/wellbianlabs/worldweatherlive-mcp`. Review the server address before enabling it.

## Agent Plugins

This repository includes a portable Agent Plugins manifest, a remote HTTP MCP connection and two skills for checking observations and debugging adapters. In GitHub Copilot CLI, use `copilot plugin install wellbianlabs/worldweatherlive-mcp`. No local server, credential or environment variable is required. Use one connection method per client.

The [station receipt log](https://worldweatherlive.io/sources.html?lang=en#stationAudit) shows current report status and 24-hour coverage. The [public JSON endpoint](https://worldweatherlive.io/api/station-health) includes individual checks. Coverage describes availability of recent observations in analysis, not hardware uptime.
