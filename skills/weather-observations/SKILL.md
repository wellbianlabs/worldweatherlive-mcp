---
name: weather-observations
description: Compare current conditions at a public place with nearby weather stations when a user asks for observed weather, reporting coverage, or differences between station and point temperatures.
---

# Compare current weather observations

1. Use the place or coordinates the user specifies. Ask before sending a precise private location. Use search_places for public place names and clarify ambiguous matches.
2. Call weather_at with latitude and longitude. Identify the point estimate separately from each direct measurement. Include units, source, station ID and the observation and analysis times in the requested time zone.
3. For a specific station, check station_reports. Use station_coverage for network counts and source status. Show missing fields and failed feeds explicitly.
4. Report the signed difference as estimate minus observation. Do not use a point estimate to fill missing station data or infer that every station reported from network status.
5. For a forecast or safety warning, refer to the relevant official weather authority. These tools report current conditions.
