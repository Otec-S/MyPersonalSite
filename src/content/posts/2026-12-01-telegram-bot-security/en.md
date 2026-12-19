---
title: My Telegram bot on a VPS was minutes away from losing my account.
date: 2026-12-01
linkedinUrl: https://www.linkedin.com/feed/update/urn:li:activity:7533419042565660672/
---

My Telegram bot on a VPS was minutes away from losing my account. I didn't learn this from a hacker, but from Opus 5.5.

I don't remember whether I've written here about my small pet project: it scans Telegram channels for keywords and sends what it finds to my bot. I use it for lots of things, even to track announcements about upcoming utility outages (yes, in Uzbekistan those are posted on Telegram).

Like my other home projects, it runs on a rented VPS at Hetzner. Updating the code was simple: push to GitHub, and two minutes later the code is on the server. Convenient.

But the same server holds a Telegram session, and that means full access to my account.

After reading one too many stories about apps getting hacked, I asked Opus 5.5 to review the code for security.

The main finding: anyone who gets write access to GitHub (a stolen token, someone else's browser session) could run their own code on the server next to that session within a minute. On top of that, the process itself could rewrite its own code and .git.

What I did:
→ split the permissions: the monitor, the deploy and the secrets now live under different users;
→ auto-deploy only accepts commits signed with my key and rolls back on failure;
→ tightened the systemd sandbox, removed the token from the logs, added a Telegram alert on failure;
→ added tests and hash-checked dependencies.

Now, if someone steals my GitHub access, nothing reaches the server without my key anyway.

The result: out of 13 findings, all the critical ones and almost all the rest are fixed, and a single stolen GitHub token is no longer enough to take over the server. All of it took a couple of hours.

My takeaway: even if your app is small and was also written by an LLM (in my case Sonnet 5), that doesn't mean its security problems are covered. Better to play it safe and double-check. And don't skimp on tokens for a premium model to do it!

PS During the check I saw that on one day in November someone tried about 35,000 SSH passwords. Pointless: password login is off on my server, keys only. That's background noise for any VPS, but it's worth checking that this door is closed.

Do you check the security of your pet projects, and with what?

#ClaudeCode #DevSecOps #AI #Telegram
