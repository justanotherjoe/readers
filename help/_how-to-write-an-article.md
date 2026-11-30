# How to write a Help article

Files that start with an underscore are ignored by the Help Center.

1. In GitHub, open the `help` folder and choose Add file, Create new file.
2. Name it like `pick-the-next-book.md`. The name becomes the link: readersbook.club/#help/pick-the-next-book
3. Start with the header block, then write.

```
---
title: Pick the next book for your club
topic: clubs
order: 3
popular: yes
summary: One line shown under the title in lists and search
keywords: other, ways, people, say, it
---
```

Topics available: getting-started, shelf, clubs, challenges, friends, account. Edit `topics.json` to add or rename them.

Writing: `##` heading, `**bold**`, `- ` or `1. ` lists, `[text](#help/other-slug)` to link to another article.
Pictures: save them in `help/img/` and write `![What it shows](img/name.png)`.
Video: put `video: https://youtu.be/...` on its own line.
Callouts: start a line with `> Tip:`, `> Note:` or `> Warning:`.

Save with Commit. The index rebuilds itself and the article is live in about a minute.
