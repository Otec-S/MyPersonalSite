---
name: add-post
description: Add one of Sergey's LinkedIn posts to the site's "Posts" section in Russian and English. Use when he says /add-post or asks to put a LinkedIn post on the site.
---

# Add a LinkedIn post to the site

Posts live in `src/content/posts/<YYYY-MM-DD-slug>/` as `ru.md` and `en.md`.
LinkedIn has no API for personal posts, so the text always comes from Sergey.

## 1. Collect the input

Ask for anything that is missing, one message at a time:

- the post's LinkedIn URL (`https://www.linkedin.com/feed/update/urn:li:activity:…/` or a `/posts/…activity-…` share link);
- the full post text, pasted as is;
- if the text is not obviously Russian or English, which language is the original.

Never invent post text. If the pasted text already has both a Russian and an
English version (LinkedIn posts often have a `---` separator or an
"English version:" heading), use his own English text for `en.md`
instead of translating.

## 2. Create the files

```bash
npm run new-post -- --url "<url>" --slug "<2–5 word English title>" --lang <ru|en>
```

The script takes the date from the post id (Asia/Samarkand time zone), makes
the slug and creates both files with an empty title and body. It refuses to
overwrite an existing post.

## 3. Fill them in

- `title`: the post's first sentence, exactly as on LinkedIn (emoji
  included). If the post opens with a bare greeting like "Всем привет!",
  use the first sentence after it. In the translated file, use the first
  sentence of the translation. The site shows it as the heading and doesn't
  repeat it at the start of the text. The tests check that the title is a
  sentence from the post.
- Body of the original file: the post text exactly as pasted. Only fix
  LinkedIn artifacts: remove `**` markers, "(edited)", "see more", and add a
  line break where two paragraphs were glued together. Keep emoji, hashtags
  and links.
- Body of the other file: a faithful translation in Sergey's voice, first
  person, same paragraphs and lists, same links and hashtags. No additions.
- Keep `original: true` only in the original language file.

## 4. Check

```bash
npm test
```

The post tests fail if a title or body is empty, the date or LinkedIn URL
differ between the files, or both/neither file is marked as original.

## 5. Show, don't commit

Show Sergey the two files (or the diff) and the translated title. Commit and
push only after he says so.
