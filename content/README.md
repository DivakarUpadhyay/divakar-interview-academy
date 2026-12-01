# Adding and editing content

Every course is a folder in `content/courses/`. Every module and every lesson is its own folder, so you can add or change one lesson without touching the rest.

```
content/courses/03-03-docker/
  course.md                         course details + Overview, Versions, Lifecycle, Tools
  interview.md                      interview questions for this course
  cheatsheet.md                     cheat-sheet sections
  01-core-concepts/
    module.md                       module title
    01-images-containers-layers-and-registries/
      lesson.md                     the lesson
      images/                       screenshots for this lesson (coming in step 2)
    02-dockerfile-instructions/
      lesson.md
  02-docker-compose/
    ...
```

## Order

Folders are shown in name order: `01-`, `02-`, `03-` ... To put a new lesson between `03-` and `04-`, name it `03b-my-lesson`. The number only sets the order; it is not part of the web address.

## Add a lesson

1. Create a folder in the module, for example `01-core-concepts/05-docker-init/`.
2. Add `lesson.md`:

```markdown
---
title: docker init for .NET projects
slug: docker-init-for-dotnet-projects
grade: Basic
priority: High
---

Lesson text in Markdown. Any heading level (#, ##, ###) is fine here.
```

- `title`: shown on the page and in menus.
- `slug`: the web address `/courses/docker/lessons/<slug>`. Optional (made from the title if missing), but once a lesson is live **never change it**, or Google loses the page. You can change the title freely.
- `grade`: `Basic`, `Intermediate` or `Advanced`.
- `priority`: `High`, `Medium` or `Low` (how often it comes up in interviews).

## Add a module

Create a numbered folder with a `module.md`:

```markdown
---
title: Deploying to Azure
---
```

then add lesson folders inside it.

## Add a course

Copy an existing course folder, rename it (the `00-00-` prefix only sorts folders), and edit the front matter in `course.md`: `slug`, `title`, `track` (a slug from `tracks.json`), `order` (position inside the track), `group` (menu column), `icon`, `color`, `summary`.

## Interview questions and cheat sheet

`interview.md`: each question is `## [Level|Priority] Question text`, the answer follows. Level = `Beginner`, `Intermediate`, `Advanced` or `Scenario`.

`cheatsheet.md`: each section is `## Section title`, the content follows.

## Check and publish

```
npm test                    # checks every course folder; errors name the exact file
npm run deploy:cloudflare   # build + upload + tell search engines about changed pages
```

The build stops with a clear message for: missing `lesson.md`/`module.md`, unnumbered folders, unknown files, duplicate slugs, empty lessons, wrong grade/priority/level, unclosed code blocks.
