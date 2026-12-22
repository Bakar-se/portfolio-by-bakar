# How to add posts and projects

A step-by-step guide to writing a blog post or adding a project in Obsidian and publishing it to the site.

This note lives in the vault so it's always here when you open Obsidian. The site never publishes it: it only reads the `posts/` and `projects/` folders.

---

## One-time setup (per computer)

1. **Install Obsidian** from <https://obsidian.md/download>.
2. **Open the vault.** In Obsidian choose **Open folder as vault** and pick:
   `C:\Projects\portfolio-by-bakar\content`
   Pick the `content` folder, not the whole repo.
3. **Trust the vault.** When Obsidian asks whether you trust the author of this vault, choose **Trust author and enable plugins**. That turns on **Obsidian Git**, which is already included in the vault.
4. **Check you're on `main`.** In a terminal in the repo, run `git checkout main`. Obsidian Git commits to whatever branch the repo is on, and the site only deploys `main`.

Everything else is already set up: pasted images are saved next to the note, links are normal Markdown links, and the templates live in `_templates/`.

---

## Write a blog post

### 1. Create the post's folder

Right-click **posts** → **New folder**. Name it after the URL you want, in lowercase with hyphens, for example `my-new-post`.

The post will be published at `/blog/post/my-new-post`.

### 2. Create the note

Inside that folder, create a new note called **`index`**. It must be called `index`.

### 3. Insert the template

Open the command palette (`Ctrl + P`), run **Templates: Insert template**, and choose **post**. Fill in the properties at the top:

| Property      | What to put                                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title`       | The post's title.                                                                                                                                |
| `seoTitle`    | _(Optional)_ The full title in Google results, 50–60 characters, if `title` plus " · Bakar" comes out short.                              |
| `description` | One or two sentences. Shown on the blog list, in Google results and when the link is shared.                                                     |
| `image`       | _(Optional)_ The cover image's file name, for example `cover.jpg`, in the same folder. Leave it empty to use the post's generated Share Card.    |
| `date`        | Filled in automatically (`YYYY-MM-DD`).                                                                                                          |
| `category`    | One topic, for example `Next.js` or `Workflow`.                                                                                                  |
| `tags`        | A few keywords.                                                                                                                                  |
| `draft`       | Leave it as `true` while writing.                                                                                                                |
| `noindex`     | `false` by default. Set it to `true` to keep the post out of Google; it stays on the blog and in the RSS feed.                                   |
| `project`     | _(Optional)_ The folder name of a project this post is about, for example `brain-wave`. The post then appears on that project's Case Study page. |
| `updated`     | _(Optional)_ If you substantially revise a post after publishing, add the date.                                                                  |

### 4. Add a cover image (optional)

You don't need one. With `image:` left empty, the post uses its generated Share Card (title, category and tags on a dark card), which always matches the current title.

For your own cover instead, drag an image into the post's folder (a 1200 × 630 image looks best) and put its file name in `image:`. Don't use a screenshot of the Share Card: it won't update when the title changes.

### 5. Write

- Don't start with `# Title`. The page already shows the title. Use `##` for sections.
- **Screenshots:** paste them straight in (`Ctrl + V`). Obsidian saves them next to the note and links them correctly.
- **Code:** use fenced code blocks with a language, for example three backticks followed by `ts`.
- **Watch out for `{` and `<` in normal text.** The site compiles posts with MDX, which treats them as code. Inside `` `inline code` `` or code blocks they're fine. Elsewhere, write `\{` and `\<`. If you forget, the deploy fails and tells you which file to fix, so nothing broken goes live.

---

## Add a project

### 1. Create the folder and note

Right-click **projects** → **New folder**, named after the project, for example `my-project`. Inside it, create a note called **`index`** and insert the **project** template.

### 2. Fill in the properties

| Property      | What to put                                                                        |
| ------------- | ---------------------------------------------------------------------------------- |
| `title`       | The project's name.                                                                |
| `seoTitle`    | _(Optional)_ The full title in Google results, 50–60 characters, for example `Kettlio: My Gym Management SaaS · Muhammad Abu Bakar`. |
| `description` | One sentence about what it is.                                                     |
| `stack`       | The technologies it uses, for example `["Next.js", "TypeScript", "Tailwind CSS"]`. |
| `date`        | When you built it. Projects are listed newest first, so make it accurate.          |
| `updated`     | _(Optional)_ If you substantially revise the project or its Case Study, add the date. It tells Google to recrawl the page. |
| `image`       | _(Optional)_ A screenshot's file name, for example `cover.png`, in the same folder. Leave it empty to show a generated card with the title and stack. |
| `featured`    | `true` to show it on the home page and in the Projects menu.                       |
| `noindex`     | `false` by default. Set it to `true` to keep the project out of Google, for example a small practice build; it stays on the site. |
| `webUrl`      | The live site, or `null`.                                                          |
| `githubUrl`   | The code, or `null`.                                                               |
| `youtubeUrl`  | A demo video, or `null`.                                                           |
| `draft`       | Leave it as `true` until it's ready.                                               |

### 3. Write a Case Study (optional)

Every project gets its own page at `/projects/my-project`, linked from its card, showing its screenshot, stack and links.

- **Leave the body empty:** that page is all it shows.
- **Write a body:** it becomes the project's **Case Study**, shown on the same page. A good Case Study covers the problem, your role, the decisions you made and the result, with screenshots.

---

## Preview before publishing

In a terminal in the repo, run:

```
pnpm dev
```

Then open <http://localhost:3000/blog> or <http://localhost:3000/projects>. Drafts show up locally with a yellow **Draft** badge. They never appear on the live site.

---

## Publish

1. Change `draft: true` to `draft: false`.
2. Open the command palette (`Ctrl + P`) and run **Obsidian Git: Commit-and-sync**. It commits your changes, pulls anything new, and pushes, all in one step.
3. Vercel deploys `main` automatically. The post is live a couple of minutes later.

Run **Commit-and-sync**, not **Push** on its own. Push only sends changes that are already committed, so with nothing committed it sends nothing.

Obsidian Git only commits files **inside the vault** (the `content` folder). If files outside it have changed too, such as `README.md` or code, it mentions them as "outside the vault" and leaves them out. Commit those from a terminal in the repo:

```
git add -A
git commit -m "Describe the change"
git push
```

---

## After publishing a post

1. Open the post on the live site and check its preview with the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).
2. In [Google Search Console](https://search.google.com/search-console), paste the post's URL into **URL Inspection** and click **Request indexing**.
3. On dev.to, publish the draft that the RSS import created.
4. For tutorials, cross-post to Hashnode and set the canonical URL to the post on the site.
5. Share it on LinkedIn, X and daily.dev Squads, adding `?utm_source=linkedin`, `?utm_source=x` or `?utm_source=dailydev` to the link.

---

## Troubleshooting

**The post isn't on the live site.**

- Is it still `draft: true`?
- Did the push go to `main`? Run `git branch --show-current` in the repo.
- Are you looking at the right address? Use `www.itsbakar.com` (or `itsbakar.vercel.app` until that domain works), not a per-deployment link, which asks you to log in to Vercel.
- Hard-refresh with `Ctrl + Shift + R`.

**Obsidian Git says something is "outside the vault".** That's a notice, not an error. Some changed files are outside `content/`, and Obsidian Git doesn't commit those. Commit them from a terminal (see **Publish** above).

**Push does nothing.** You need to commit first. Use **Commit-and-sync**, which does both.

**The deploy failed.** Open the failed deployment in Vercel. The build log names the file and the problem, usually missing frontmatter or a stray `{` or `<` in the text. Fix it, commit and push again.

**An image shows as broken.** Check the image file is in the same folder as `index.md`, and that the link is a normal Markdown link like `![](screenshot.png)`, not `![[screenshot.png]]`.

**Merge conflicts in `.obsidian/workspace.json`.** That file only records which notes you have open, and it isn't meant to be committed. This happens when you write on a branch other than `main`. Switch to `main` and keep writing there.
