// Loads courses from content/courses/<course>/ folders. Layout (see content/README.md):
//
//   content/courses/03-03-docker/
//     course.md                  front matter + # Overview | # Versions | # Lifecycle | # Tools
//     interview.md               ## [Level|Priority] <question>   answer follows
//     cheatsheet.md              ## <section title>               body follows
//     01-<module>/module.md      front matter: title
//     01-<module>/01-<lesson>/lesson.md   front matter: title, slug, grade, priority; body = the lesson
//     01-<module>/01-<lesson>/images/     screenshots used by that lesson
//
// Modules and lessons are ordered by their folder name (01-, 02-, ... ; "03b-" sorts between 03- and 04-).
// Grade    = Basic | Intermediate | Advanced
// Level    = Beginner | Intermediate | Advanced | Scenario
// Priority = High | Medium | Low   (how often it comes up in interviews)
// Headings inside fenced code blocks are ignored.
import fs from "node:fs";
import path from "node:path";

export const GRADES = ["Basic", "Intermediate", "Advanced"];
export const LEVELS = ["Beginner", "Intermediate", "Advanced", "Scenario"];
export const PRIORITIES = ["High", "Medium", "Low"];
export const COURSE_KEYS = ["slug", "title", "track", "order"];
const FREE_SECTIONS = ["overview", "versions", "lifecycle", "tools"];
const ORDERED = /^\d+[a-z]?-/;

export function slugify(s) {
  return s.toLowerCase().replace(/c#/g, "csharp").replace(/\.net/g, "dotnet").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

const byName = (a, b) => a.localeCompare(b, "en", { numeric: true });

// "---\nkey: value\n---\nbody" -> { meta, body, bodyLine } (bodyLine = 1-based line where the body starts).
export function frontMatter(text, file) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const meta = {};
  if (lines[0].trim() !== "---") return { meta, body: lines.join("\n"), bodyLine: 1 };
  let i = 1;
  for (; i < lines.length && lines[i].trim() !== "---"; i++) {
    if (!lines[i].trim()) continue;
    const m = lines[i].match(/^(\w+):\s*(.*)$/);
    if (!m) throw new Error(`${file}:${i + 1}: front matter lines must be "key: value"`);
    meta[m[1]] = m[2].trim();
  }
  if (i >= lines.length) throw new Error(`${file}: front matter is not closed with "---"`);
  return { meta, body: lines.slice(i + 1).join("\n"), bodyLine: i + 2 };
}

// Splits text at headings of the given depth ("#" or "##"), ignoring headings inside code fences.
// Returns { pre, items: [{ title, body, line }] }; pre = text before the first heading.
export function splitHeadings(text, marker, file = "", firstLine = 1) {
  const lines = text.split("\n");
  const re = new RegExp(`^${marker} (.+)$`);
  const pre = [];
  const items = [];
  let fence = null;
  lines.forEach((line, i) => {
    const f = line.match(/^\s*(```+|~~~+)/);
    if (f) {
      if (!fence) fence = f[1];
      else if (line.trim().replace(/[`~]/g, "") === "" && line.trim().length >= fence.length) fence = null;
    } else if (!fence) {
      const h = line.match(re);
      if (h) { items.push({ title: h[1].trim(), body: [], line: firstLine + i }); return; }
    }
    (items.length ? items[items.length - 1].body : pre).push(line);
  });
  if (fence) throw new Error(`${file}: unclosed code fence`);
  return { pre: pre.join("\n").trim(), items: items.map((it) => ({ ...it, body: it.body.join("\n").trim() })) };
}

export function tags(raw, allowed, where) {
  const [a, b = "Medium"] = raw.split("|").map((s) => s.trim());
  if (!allowed.includes(a)) throw new Error(`${where}: "${a}" must be one of ${allowed.join(", ")}`);
  if (!PRIORITIES.includes(b)) throw new Error(`${where}: priority "${b}" must be High, Medium or Low`);
  return [a, b];
}

const read = (file) => fs.readFileSync(file, "utf8");
const rel = (file, root) => path.relative(root, file).replaceAll("\\", "/");

// One course folder -> { file, dir, meta, overview, versions, lifecycle, tools, modules, questions, cheats }.
export function loadCourse(dir, root = path.dirname(dir)) {
  const name = path.basename(dir);
  const courseFile = path.join(dir, "course.md");
  if (!fs.existsSync(courseFile)) throw new Error(`${name}: missing course.md`);
  const { meta, body, bodyLine } = frontMatter(read(courseFile), rel(courseFile, root));
  for (const k of COURSE_KEYS) if (!meta[k]) throw new Error(`${rel(courseFile, root)}: missing front matter "${k}"`);

  const out = { file: name, dir, meta, overview: "", versions: "", lifecycle: "", tools: "", modules: [], questions: [], cheats: [] };
  const top = splitHeadings(body, "#", rel(courseFile, root), bodyLine);
  if (top.pre) throw new Error(`${rel(courseFile, root)}: text before the first "# " section`);
  for (const s of top.items) {
    const key = s.title.toLowerCase().replace(/[^a-z]/g, "");
    if (!FREE_SECTIONS.includes(key)) throw new Error(`${rel(courseFile, root)}:${s.line}: unknown section "# ${s.title}" (allowed: Overview, Versions, Lifecycle, Tools)`);
    out[key] = s.body;
  }

  const qFile = path.join(dir, "interview.md");
  if (fs.existsSync(qFile)) {
    const q = splitHeadings(read(qFile).replace(/\r\n/g, "\n"), "##", rel(qFile, root));
    if (q.pre) throw new Error(`${rel(qFile, root)}: text before the first question`);
    for (const it of q.items) {
      const m = it.title.match(/^\[([^\]]+)\]\s*(.+)$/);
      if (!m) throw new Error(`${rel(qFile, root)}:${it.line}: expected "## [Level|Priority] question"`);
      const [level, priority] = tags(m[1], LEVELS, `${rel(qFile, root)}:${it.line}`);
      if (!it.body) throw new Error(`${rel(qFile, root)}:${it.line}: question without answer`);
      out.questions.push({ level, priority, question: m[2].trim(), answer: it.body });
    }
  }

  const cFile = path.join(dir, "cheatsheet.md");
  if (fs.existsSync(cFile)) {
    const c = splitHeadings(read(cFile).replace(/\r\n/g, "\n"), "##", rel(cFile, root));
    if (c.pre) throw new Error(`${rel(cFile, root)}: text before the first section`);
    out.cheats = c.items.map((it) => ({ title: it.title, body: it.body }));
  }

  const lessonSlugs = new Set();
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => byName(a.name, b.name))) {
    if (!ent.isDirectory()) {
      if (!["course.md", "interview.md", "cheatsheet.md"].includes(ent.name)) throw new Error(`${name}/${ent.name}: unexpected file (modules are numbered folders)`);
      continue;
    }
    if (!ORDERED.test(ent.name)) throw new Error(`${name}/${ent.name}: module folders must start with a number, e.g. 01-basics`);
    const modDir = path.join(dir, ent.name);
    const modFile = path.join(modDir, "module.md");
    if (!fs.existsSync(modFile)) throw new Error(`${rel(modDir, root)}: missing module.md`);
    const mod = frontMatter(read(modFile), rel(modFile, root));
    if (!mod.meta.title) throw new Error(`${rel(modFile, root)}: missing front matter "title"`);
    const module = { title: mod.meta.title, folder: ent.name, lessons: [] };

    for (const le of fs.readdirSync(modDir, { withFileTypes: true }).sort((a, b) => byName(a.name, b.name))) {
      if (!le.isDirectory()) {
        if (le.name !== "module.md") throw new Error(`${rel(modDir, root)}/${le.name}: unexpected file (lessons are numbered folders with lesson.md)`);
        continue;
      }
      if (!ORDERED.test(le.name)) throw new Error(`${rel(modDir, root)}/${le.name}: lesson folders must start with a number, e.g. 03-variables`);
      const lessonDir = path.join(modDir, le.name);
      const lFile = path.join(lessonDir, "lesson.md");
      const where = rel(lFile, root);
      if (!fs.existsSync(lFile)) throw new Error(`${rel(lessonDir, root)}: missing lesson.md`);
      const l = frontMatter(read(lFile), where);
      if (!l.meta.title) throw new Error(`${where}: missing front matter "title"`);
      const [grade, priority] = tags(`${l.meta.grade || ""}|${l.meta.priority || ""}`, GRADES, `${where} grade/priority`);
      const slug = l.meta.slug || slugify(l.meta.title);
      if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`${where}: slug "${slug}" may only use a-z, 0-9 and -`);
      if (lessonSlugs.has(slug)) throw new Error(`${where}: duplicate lesson slug "${slug}" in this course`);
      lessonSlugs.add(slug);
      const lessonBody = l.body.trim();
      if (!lessonBody) throw new Error(`${where}: empty lesson`);
      module.lessons.push({ title: l.meta.title, slug, grade, priority, body: lessonBody, dir: lessonDir, folder: le.name });
    }
    if (!module.lessons.length) throw new Error(`${rel(modDir, root)}: module has no lessons`);
    out.modules.push(module);
  }
  return out;
}

// All courses, in folder order. Every sub-folder of content/courses is a course.
export function loadCourses(coursesDir) {
  return fs.readdirSync(coursesDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort(byName)
    .map((n) => loadCourse(path.join(coursesDir, n), coursesDir));
}
