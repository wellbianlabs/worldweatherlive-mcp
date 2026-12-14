# WorldWeather Live MCP

[Live map](https://worldweatherlive.vercel.app/) · [Agent guide](https://worldweatherlive.vercel.app/agents.html) · [Station coverage and sources](https://worldweatherlive.vercel.app/sources.html#countrySection) · [OpenAPI](https://worldweatherlive.vercel.app/agent/openapi.json)

A public, read-only weather service for AI agents. Compare nearby stations, airport METARs and marine observations with an interpolated point estimate. Each comparison includes a signed difference and observation time. No account, API key or local installation is required.

This repository contains client configuration and metadata for the hosted service. The server implementation runs separately.

## Connect

Use Streamable HTTP at `https://worldweatherlive.vercel.app/mcp/`. Keep the trailing slash. For clients using an MCP servers configuration:

```json
{
  "mcpServers": {
    "worldweatherlive": {
      "type": "http",
      "url": "https://worldweatherlive.vercel.app/mcp/"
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

[Try the JSON API](https://worldweatherlive.vercel.app/agent/weather_at?lat=37.5665&lon=126.978). Analysis runs approximately every five minutes. Reports may be up to three hours old at analysis time. Check `observed_at`, `analyzed_at` and network status. Missing values are null. Humidity can be derived. Cite the provider and station ID. This service supplies current conditions, not official forecasts or warnings. Submit only public place names or coordinates you are comfortable sending to the hosted service.

For issues, include a public example query, expected result and UTC timestamp. Do not include private locations or credentials.
