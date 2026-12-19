---
title: A rental-picking service on the 2GIS MCP server
date: 2026-10-13
linkedinUrl: https://www.linkedin.com/feed/update/urn:li:activity:7515638136232861697/
---

The listing photos look perfect. Then the viewing: 50 minutes to the office in traffic, and the nearest supermarket is across a highway.

When you relocate, renting is problem number one. Kazakhstan had Krisha.kz; many countries have nothing like it. And a good rental is about more than size and price: it's the gym, the park, the pharmacy, the commute.

When 2GIS launched its MCP server, I designed a small service for choosing a rental.
Paste 2–5 addresses, mark what matters, get a 0–100 score and a verdict:
- Address A — 82/100: 15 min to the office, 3 supermarkets, tennis court 7 min away
- Address B — 54/100: $100 cheaper, but 45 min in traffic and no parks
(illustrative example).

Under the hood: 2GIS data via MCP, code calculates the scores (cheap and reproducible), Claude on top of MCP answers questions like "max 30 min to the office, gym nearby".

Architecture done. I open the API pricing calculator…
MCP server: $0
Geocoding, places, routing, isochrones, static map: ~$440/month

Too much for a pet project, and a paid service for renters would have to earn that back first.

Lesson learned: pricing page first, IDE second.

Next step: test it on the 30-day demo key, or rebuild on OpenStreetMap.
Which would you choose?

#MCP #AI #TypeScript #PetProject #Claude
