// Content and database checks. Run: npm test (builds the DB first if missing).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import Database from "better-sqlite3";
import { loadCourse, loadCourses, splitHeadings, LEVELS, GRADES, PRIORITIES } from "../scripts/content.mjs";
import { imageSize, prepareLessonImages } from "../scripts/images.mjs";

const root = path.resolve(import.meta.dirname, "..");
const coursesDir = path.join(root, "content", "courses");
const dbPath = path.join(root, "data", "academy.db");
if (!fs.existsSync(dbPath)) execFileSync(process.execPath, [path.join(root, "scripts", "build-db.mjs")], { stdio: "inherit" });

const courses = loadCourses(coursesDir);

// Writes a small course folder into a temp dir: { "course.md": "...", "01-m/module.md": "...", ... }.
function tempCourse(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dl-course-"));
  for (const [f, s] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), s);
  }
  return dir;
}
const COURSE = "---\nslug: t\ntitle: T\ntrack: foundations\norder: 1\n---\n# Overview\nIntro\n";
const lesson = (title, extra = "") => `---\ntitle: ${title}\ngrade: Basic\npriority: High\n${extra}---\nBody\n`;

test("loader reads course, modules, lessons (in folder order), questions and cheat sheets", () => {
  const dir = tempCourse({
    "course.md": COURSE,
    "interview.md": "## [Scenario|Low] Q1?\nAnswer\n```bash\n## not a question\n```\n",
    "cheatsheet.md": "## S1\nItem\n",
    "01-m/module.md": "---\ntitle: M1\n---\n",
    "01-m/10-later/lesson.md": lesson("Later"),
    "01-m/02-first/lesson.md": lesson("First: intro", "slug: custom-slug\n"),
    "01-m/02b-between/lesson.md": "---\ntitle: Between\ngrade: Advanced\npriority: Low\n---\n# Any heading\n## is fine here\n",
  });
  const c = loadCourse(dir);
  assert.equal(c.overview, "Intro");
  assert.deepEqual(c.modules[0].lessons.map((l) => l.slug), ["custom-slug", "between", "later"]);
  assert.equal(c.modules[0].lessons[0].title, "First: intro");
  assert.match(c.modules[0].lessons[1].body, /## is fine here/);
  assert.deepEqual(c.questions.map((q) => [q.level, q.priority]), [["Scenario", "Low"]]);
  assert.match(c.questions[0].answer, /## not a question/);
  assert.equal(c.cheats[0].title, "S1");
});

test("loader rejects bad content with the file name", () => {
  const base = { "course.md": COURSE, "01-m/module.md": "---\ntitle: M\n---\n", "01-m/01-a/lesson.md": lesson("A") };
  assert.throws(() => loadCourse(tempCourse({ ...base, "interview.md": "## [Expert|High] Q\nA\n" })), /Expert/);
  assert.throws(() => loadCourse(tempCourse({ ...base, "01-m/02-b/lesson.md": lesson("A") })), /duplicate lesson slug/);
  assert.throws(() => loadCourse(tempCourse({ ...base, "01-m/b/lesson.md": lesson("B") })), /must start with a number/);
  assert.throws(() => loadCourse(tempCourse({ ...base, "notes.md": "x" })), /unexpected file/);
  assert.throws(() => loadCourse(tempCourse({ ...base, "01-m/02-b/lesson.md": "---\ntitle: B\ngrade: Basic\npriority: High\n---\n" })), /empty lesson/);
  assert.throws(() => loadCourse(tempCourse({ ...base, "01-m/02-b/lesson.md": "---\ntitle: B\ngrade: Basic\n---\nx" })), /priority/);
  assert.throws(() => splitHeadings("## a\n```\nopen", "##", "f.md"), /unclosed code fence/);
});

test("lesson images are copied, linked and sized; missing or huge images fail", () => {
  // 3x2 PNG header
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000030000000208060000000000000000", "hex");
  assert.deepEqual(imageSize(png, ".png"), { w: 3, h: 2 });
  assert.deepEqual(imageSize(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">'), ".svg"), { w: 640, h: 480 });
  const dir = tempCourse({ "lesson.md": "x" });
  fs.mkdirSync(path.join(dir, "images"));
  fs.writeFileSync(path.join(dir, "images", "step-01.png"), png);
  const pub = fs.mkdtempSync(path.join(os.tmpdir(), "dl-pub-"));
  const { rewrite, sizes } = prepareLessonImages({ lessonDir: dir, where: "t", publicDir: pub, urlBase: "/lesson-images/c/l" });
  assert.equal(rewrite("![Step 1](images/step-01.png) and ![x](./images/step-01.png)"),
    "![Step 1](/lesson-images/c/l/step-01.png) and ![x](/lesson-images/c/l/step-01.png)");
  assert.ok(fs.existsSync(path.join(pub, "lesson-images", "c", "l", "step-01.png")));
  assert.deepEqual(sizes.get("/lesson-images/c/l/step-01.png"), { w: 3, h: 2 });
  assert.throws(() => rewrite("![a](images/missing.png)"), /does not exist/);
  fs.writeFileSync(path.join(dir, "images", "big.png"), Buffer.alloc(2 * 1024 * 1024));
  assert.throws(() => prepareLessonImages({ lessonDir: dir, where: "t", publicDir: pub, urlBase: "/x" }), /max 1 MB/);
});

test("every course has the required sections and enough content", () => {
  for (const c of courses) {
    assert.ok(c.overview && c.versions && c.lifecycle && c.tools, `${c.file}: overview/versions/lifecycle/tools`);
    const lessons = c.modules.flatMap((m) => m.lessons);
    assert.ok(lessons.length >= 8, `${c.file}: only ${lessons.length} lessons`);
    assert.ok(c.questions.length >= 15, `${c.file}: only ${c.questions.length} questions`);
    assert.ok(c.questions.some((q) => q.level === "Scenario"), `${c.file}: no scenario questions`);
    assert.ok(c.cheats.length >= 5, `${c.file}: only ${c.cheats.length} cheat-sheet sections`);
    for (const l of lessons) assert.ok(GRADES.includes(l.grade) && PRIORITIES.includes(l.priority));
    for (const q of c.questions) assert.ok(LEVELS.includes(q.level) && PRIORITIES.includes(q.priority));
  }
});

// A "|" inside a table cell (even inside `code`) starts a new column unless written as "\|".
function brokenTableRows(markdown) {
  const cells = (l) => l.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "").split(/(?<!\\)\|/).length;
  const isRule = (l) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(l);
  const lines = markdown.split("\n");
  const bad = [];
  let fence = false, header = 0;
  lines.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) fence = !fence;
    if (fence || !/^\s*\|/.test(l)) { header = 0; return; }
    if (lines[i + 1] && isRule(lines[i + 1]) && !header) { header = cells(l); return; }
    if (header && !isRule(l) && cells(l) !== header) bad.push(l.trim().slice(0, 120));
  });
  return bad;
}

test("every table row has as many cells as its header", () => {
  assert.deepEqual(brokenTableRows("| a | b |\n|---|---|\n| `x\\|y` | z |"), []);
  assert.equal(brokenTableRows("| a | b |\n|---|---|\n| `x|y` | z |").length, 1);
  const problems = [];
  for (const c of courses) {
    const parts = [["overview", c.overview], ["versions", c.versions], ["lifecycle", c.lifecycle], ["tools", c.tools],
      ...c.modules.flatMap((m) => m.lessons.map((l) => [`${m.folder}/${l.folder}`, l.body])),
      ...c.questions.map((q) => [`interview: ${q.question.slice(0, 50)}`, q.answer]),
      ...c.cheats.map((s) => [`cheatsheet: ${s.title}`, s.body])];
    for (const [where, md] of parts) for (const row of brokenTableRows(md || "")) problems.push(`${c.file} ${where}: ${row}`);
  }
  assert.deepEqual(problems, [], `Escape "|" inside table cells as "\\|":\n${problems.join("\n")}`);
});

test("database matches the content folders", () => {
  const db = new Database(dbPath, { readonly: true });
  const n = (sql) => db.prepare(sql).get().n;
  assert.equal(n("SELECT COUNT(*) AS n FROM courses"), courses.length);
  assert.equal(n("SELECT COUNT(*) AS n FROM lessons"), courses.reduce((s, c) => s + c.modules.flatMap((m) => m.lessons).length, 0));
  assert.equal(n("SELECT COUNT(*) AS n FROM questions"), courses.reduce((s, c) => s + c.questions.length, 0));
  assert.equal(n("SELECT COUNT(*) AS n FROM lessons WHERE body_html = ''"), 0);
  assert.equal(n("SELECT COUNT(DISTINCT seq) AS n FROM courses"), courses.length, "course sequence numbers unique");
  const hits = db.prepare("SELECT COUNT(*) AS n FROM search WHERE search MATCH ?").get('"deadlock"').n;
  assert.ok(hits > 0, "full-text search finds content");
  db.close();
});
