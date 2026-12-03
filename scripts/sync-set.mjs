/*
 * Copies the Set artifacts this project keeps outside node_modules, so a
 * fresh clone or a Set upgrade refreshes them. Runs from `prepare`.
 */
import { cpSync, readdirSync, rmSync } from "node:fs";

const from = (path) => new URL(`../node_modules/${path}`, import.meta.url);
const to = (path) => new URL(`../${path}`, import.meta.url);

const copy = (source, target) => {
  rmSync(target, { force: true, recursive: true });
  cpSync(source, target, { recursive: true });
};

// Token catalog for editor autocomplete.
copy(
  from("@monospaced/set-config/set.catalog.css"),
  to(".vscode/set.catalog.css"),
);

// Guardrails for coding agents: the set skill and one skill per mode.
// CLAUDE.md names the default mode. Copied skill by skill, so the project's
// own skills can sit beside them.
const skills = from("@monospaced/set-skills/src/");
for (const skill of readdirSync(skills)) {
  copy(new URL(skill, skills), to(`.claude/skills/${skill}`));
}

// The visual brand identity every mode judges the work against.
copy(from("@monospaced/set-skills/DESIGN.md"), to("DESIGN.md"));
