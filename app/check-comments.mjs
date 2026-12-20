import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const ts = createRequire(import.meta.url)('typescript');
const ROOT = resolve(import.meta.dirname, '..');
const SKIP = ['.claude/skills/skill-creator/', '.claude/hooks/', 'app/src/game/Game.ts', 'app/src/perf/PerfMonitor.ts'];
const ALLOWED = /^#!|^\/\/\/\s*<|@ts-(expect-error|ignore|nocheck|check)|eslint-(disable|enable)|@vite-ignore|[#@]__PURE__|@license|@preserve|(istanbul|c8|v8) ignore|@vitest-environment/;
const TEXT_COMMENTS = {
  css: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\)|(?<comment>\/\*[\s\S]*?\*\/)/g,
  html: /(?<comment><!--[\s\S]*?-->|(?<=^|\s)\/\*[\s\S]*?\*\/)/g,
  sh: /\\.|"(?:\\.|[^"\\])*"|'[^']*'|(?<=^|\s)(?<comment>#(?!!|\s*(?:syntax|escape)=).*)/gm,
  bat: /^[ \t]*(?<comment>(?:::|rem\b).*)/gim,
};
const LANGUAGE = { cmd: 'bat', bat: 'bat', sh: 'sh', css: 'css', html: 'html', Dockerfile: 'sh' };

function scriptComments(file, text) {
  const kind = { tsx: ts.ScriptKind.TSX, jsx: ts.ScriptKind.JSX, ts: ts.ScriptKind.TS }[file.split('.').at(-1)] ?? ts.ScriptKind.JS;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const found = new Map();
  const collect = (ranges) => ranges?.forEach((r) => found.set(r.pos, text.slice(r.pos, r.end)));
  const visit = (node) => {
    const children = node.getChildren(source);
    if (!children.length && node.kind !== ts.SyntaxKind.JsxText) {
      collect(ts.getLeadingCommentRanges(text, node.getFullStart()));
      collect(ts.getTrailingCommentRanges(text, node.end));
    }
    children.forEach(visit);
  };
  visit(source);
  return [...found];
}

const failures = [];
for (const file of execSync('git ls-files --cached --others --exclude-standard', { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n')) {
  if (SKIP.some((prefix) => file.startsWith(prefix))) continue;
  const extension = file.split(/[./]/).at(-1);
  const isScript = /^[cm]?[jt]sx?$/.test(extension);
  if (!isScript && !LANGUAGE[extension]) continue;
  let text;
  try {
    text = readFileSync(resolve(ROOT, file), 'utf8');
  } catch {
    continue;
  }
  const comments = isScript
    ? scriptComments(file, text)
    : [...text.matchAll(TEXT_COMMENTS[LANGUAGE[extension]])].filter((m) => m.groups.comment).map((m) => [m.index, m.groups.comment]);
  for (const [at, comment] of comments)
    if (!ALLOWED.test(comment)) failures.push(`${file}:${text.slice(0, at).split('\n').length} ${comment.split('\n')[0].slice(0, 80)}`);
}
if (failures.length) {
  console.error(`No code comments; put the fact in a name or docs/.\n${failures.join('\n')}`);
  process.exit(1);
}
