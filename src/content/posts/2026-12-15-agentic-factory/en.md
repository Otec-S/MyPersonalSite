---
title: Who needs your agentic factory when a good model can write an app from a single prompt?
date: 2026-12-15
linkedinUrl: https://www.linkedin.com/feed/update/urn:li:activity:7538464845373984768/
---

Who needs your agentic factory when a good model can write an app from a single prompt?

Colleagues from other companies ask me this a lot. The answer is simple: inside the factory it's the same model, but the right questions come from the process, not from my memory.

An agentic factory is a process in which AI agents move from research and a spec to a plan, code and a separate review, while a human approves the key stages.

You really can build apps with plain prompting (have you heard that Fable built a Minecraft lookalike from a single prompt?). For a prototype it's enough, and I do it myself. But the model solves the task it was given. If you didn't ask about authentication, secrets, logs and rate limits, it will most likely stay silent about them. The app still works and looks great.

You can add all of this to the prompt. But you have to keep that checklist in your head all the time, and when you're excited about an idea, it's easy to forget. The factory goes through it on its own.

A fresh example from my pet project, which will get a post of its own. My initial prompt said nothing about security, because all I was thinking about was features.

Yet the factory limited login attempts on its own, found the right place for the model's API key, caught a blocking bug at the review stage and wouldn't let the code through without a fix and a test, and did plenty of other useful things.

Otherwise you end up like Lovable. In February a researcher found 16 vulnerabilities in an app from the platform's showcase: the data of more than 18,000 users was available without a login. My scale is more modest, but the audit of my Telegram bot also found things to fix. That was my previous post.

The factory has a downside too: by my estimate, it spends about twice as many tokens. So these days I answer colleagues like this: testing an idea, use a prompt. If people are going to use the app, use a process.

Which factory I used and how I worked with it, I'll tell you in a separate post.
Where is the line for you: when is one prompt no longer enough?

#AgenticAI #VibeCoding #ClaudeCode #SoftwareDevelopment
