---
title: The only app of mine with no AI inside is the one I open more often than any other.
date: 2026-10-06
linkedinUrl: https://www.linkedin.com/feed/update/urn:li:activity:7513098685254119424/
---

The only app of mine with no AI inside is the one I open more often than any other.

It's a private vault for my passport, residence registration (hello, Uzbekistan 🙂) and other documents I need at hand.

Dropbox went downhill, and I sleep better when sensitive files are under my own control.

Security was the priority:
🔐 Files never touch my server: the API issues short-lived presigned URLs, and the browser talks directly to a private S3 bucket. Postgres holds metadata only.
🔐 httpOnly cookies with SameSite=Strict; single-use refresh tokens stored only as hashes.
🔐 Registration limited to an email allowlist.
🔐 Rate-limited login, constant response time for unknown accounts, email alerts on failed logins and password changes.
🔐 File size and quota verified against what S3 actually received.
🔐 Strict CSP, helmet, input validation, Swagger off in production.

Stack: React + Vite, NestJS, PostgreSQL + Prisma, AWS S3, nginx on a VPS, Terraform.

Where do you keep documents you need right now? Telegram, or something else?

#TypeScript #NestJS #React
