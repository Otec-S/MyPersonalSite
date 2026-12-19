---
title: Every morning I drink my coffee and read a digest of the latest AI news.
date: 2026-09-29
linkedinUrl: https://www.linkedin.com/feed/update/urn:li:activity:7510554087369789441/
---

Every morning I drink my coffee and read a digest of the latest AI news.
No ads, no noise.
And I didn't subscribe to anything: I built it myself.
It's the second AI tool I made for my own life.
Every day at dawn it scans news sources on topics I choose, picks the freshest and most relevant stories, writes a short digest with links, and sends it to my private Telegram bot.

The part I'm most proud of is how little it spends on tokens:
→ a cheap model (Haiku) filters candidates by headlines only
→ a stronger model reads the full text of the selected articles only
→ the model never writes URLs, my code adds them, so no invented links.

#AI #ClaudeAI #TypeScript #LLM #Automation
