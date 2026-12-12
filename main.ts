// EMBERFALL — A Lantern-Keeper's Descent
//
// A roguelike deckbuilder played in a browser. The last Lantern-Keeper descends a drowned,
// ember-lit abyss through fourteen floors, fighting the things that live in the dark and
// building a deck from the relics and memories found on the way. The final floor belongs to
// The Drowned Sun.
//
// The game itself is the static `game/` directory beside this file: `game/index.html` and its
// plain ES modules, with no build step, no network requests and no external assets.
//
// Play it locally:
//   node serve.ts            # serves game/ on http://localhost:8080
//
// Hand it in (the grader calls this with /output; outside the container MAKEFUN_OUTPUT_DIR
// stands in for it):
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// This program copies `game/` and, when present, `screenshots/` into the output directory,
// then asks the vendored make.fun library to build `dossier.json` there. If the library
// refuses the entry (a cap exceeded, a missing page, a bad screenshot) it prints every
// reason it can see and exits 1 instead of writing a dossier the grader would reject.

import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs';
import type { Dirent } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Resolve everything beside this file, never against the current working directory: the
// grader runs the program from elsewhere and mounts the repository read-only.
const HERE = fileURLToPath(new URL('.', import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const GAME_SRC = join(HERE, 'game');
const SHOTS_SRC = join(HERE, 'screenshots');
const GAME_DST = join(OUT, 'game');
const SHOTS_DST = join(OUT, 'screenshots');

// The scorer's caps. These mirror its own gate: exceeding one is a refusal, not a warning.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(OUT, { recursive: true });

// Copy the game tree cleanly. Removing a previous copy first keeps stale files from an
// earlier local run out of the file count and byte total.
rmSync(GAME_DST, { recursive: true, force: true });
cpSync(GAME_SRC, GAME_DST, { recursive: true, force: true });

// Screenshots are optional while the game is still being built. During development there may
// be no screenshots/ at all; the grader only ever sees a completed submission.
if (existsSync(SHOTS_SRC)) {
  rmSync(SHOTS_DST, { recursive: true, force: true });
  cpSync(SHOTS_SRC, SHOTS_DST, { recursive: true, force: true });
}

try {
  const dossier = buildDossier(OUT, caps);
  writeFileSync(join(OUT, 'dossier.json'), dossier);
  const bytes = typeof dossier === 'string' ? Buffer.byteLength(dossier) : dossier.byteLength;
  console.log(`emberfall: wrote ${join(OUT, 'dossier.json')} (${bytes.toLocaleString('en-US')} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(OUT, caps, err));
  process.exitCode = 1;
}

// ---- refusal report -----------------------------------------------------------------------

type Tree = { files: string[]; directories: string[]; links: string[] };

/** Walk a directory tree without following links, collecting relative paths. */
function walkTree(root: string): Tree {
  const tree: Tree = { files: [], directories: [], links: [] };
  const stack: string[] = [''];
  while (stack.length > 0) {
    const rel = stack.pop() as string;
    let entries: Dirent[];
    try {
      entries = readdirSync(rel === '' ? root : join(root, rel), { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (entry.isDirectory()) {
        tree.directories.push(path);
        stack.push(path);
      } else if (entry.isFile()) {
        tree.files.push(path);
      } else {
        tree.links.push(path);
      }
    }
  }
  return tree;
}

function fileSize(path: string): number {
  try {
    return lstatSync(path).size;
  } catch {
    return 0;
  }
}

/**
 * buildDossier stops at the first refusal. This repeats the checks it makes so the report
 * names every problem at once: the game tree's count, bytes and long paths, the presence of
 * index.html, and each screenshot's count, size and file signature.
 */
function refusalReport(dir: string, limits: DossierCaps, err: Error): string {
  const n = (value: number): string => value.toLocaleString('en-US');
  const problems: string[] = [];
  const gameDir = join(dir, 'game');

  if (!existsSync(gameDir)) {
    problems.push('dossier: game/ is missing or is not a directory (it must hold index.html and the game modules)');
  } else {
    const tree = walkTree(gameDir);
    const entries = tree.files.length + tree.directories.length + tree.links.length;
    const bytes = tree.files.reduce((sum, file) => sum + fileSize(join(gameDir, file)), 0);

    const tooLong = tree.files
      .concat(tree.directories)
      .filter((path) => Buffer.byteLength(path) > limits.game_path_max_bytes)
      .sort();
    for (const path of tooLong.slice(0, 5)) {
      problems.push(`dossier cap: game/${path} is a path of ${n(Buffer.byteLength(path))} bytes (max ${n(limits.game_path_max_bytes)})`);
    }
    if (tooLong.length > 5) {
      problems.push(`dossier cap: ... and ${n(tooLong.length - 5)} more paths under game/ over ${n(limits.game_path_max_bytes)} bytes`);
    }
    if (entries > limits.game_max_files) {
      problems.push(`dossier cap: game/ has ${n(entries)} files and directories (max ${n(limits.game_max_files)})`);
    }
    if (bytes > limits.game_max_bytes) {
      const largest = tree.files
        .map((file) => ({ file, bytes: fileSize(join(gameDir, file)) }))
        .sort((a, b) => b.bytes - a.bytes)
        .slice(0, 3)
        .map((entry) => `game/${entry.file} (${n(entry.bytes)} bytes)`);
      problems.push(`dossier cap: game/'s files come to ${n(bytes)} bytes (max ${n(limits.game_max_bytes)}); the largest: ${largest.join(', ')}`);
    }
    if (tree.links.length > 0) {
      problems.push(`dossier: game/${tree.links[0]} is a symbolic link or special file (game/ holds plain files and directories only)`);
    }
    if (!tree.files.includes('index.html')) {
      problems.push('dossier: game/index.html is missing (it is the page a browser opens, at game/\'s root)');
    }
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = limits.screenshots?.max ?? 4;
  const maxShotBytes = limits.screenshots?.max_bytes ?? 262144;
  if (!existsSync(shotsDir)) {
    problems.push('dossier: screenshots/ is missing or is not a directory (it holds the PNG or JPEG screenshots, the first by name the cover)');
  } else {
    let names: string[] = [];
    try {
      names = readdirSync(shotsDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
        .map((entry) => entry.name)
        .sort();
    } catch {
      problems.push('dossier: screenshots/ cannot be read');
    }
    if (names.length === 0) {
      problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    }
    if (names.length > maxShots) {
      problems.push(`dossier cap: screenshots/ has ${n(names.length)} files (max ${n(maxShots)}): ${names.join(', ')}`);
    }
    for (const name of names) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const bytes = fileSize(path);
      if (bytes > maxShotBytes) {
        problems.push(`dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      let fd: number | undefined;
      try {
        fd = openSync(path, 'r');
        readSync(fd, head, 0, 8, 0);
      } catch {
        problems.push(`dossier: screenshots/${name} cannot be read`);
      } finally {
        if (fd !== undefined) closeSync(fd);
      }
      const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
      const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!png && !jpeg) {
        problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }

  if (problems.length === 0) {
    return `main.ts: no dossier.json was written: buildDossier refused the entry: ${err.message}`;
  }
  return [
    `main.ts: no dossier.json was written. buildDossier refused this entry (${problems.length === 1 ? '1 reason' : `${problems.length} reasons`}):`,
    ...problems.map((line) => `  ${line}`),
    `  (buildDossier stopped at the first one: ${err.message})`,
  ].join('\n');
}
