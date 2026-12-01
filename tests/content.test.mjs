// Content and database checks. Run: npm test (builds the DB first if missing).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import Database from "better-sqlite3";
import { loadCourse, loadCourses, splitHeadings, LEVELS, GRADES, PRIORITIES } from "../scripts/content.mjs";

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
