import { readFile, stat } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const markdownLinkPattern = /!?(?:\[[^\]]*\])\(([^)]+)\)/gu;
const externalTargetPattern = /^(?:[a-z][a-z\d+.-]*:|#)/iu;
const pendingMarkdownFiles = [resolve(projectRoot, "AGENTS.md")];
const visitedMarkdownFiles = new Set();
const failures = [];

const isInsideProject = (path) => {
  const projectRelativePath = relative(projectRoot, path);

  return (
    projectRelativePath === "" ||
    (!projectRelativePath.startsWith(`..${sep}`) &&
      projectRelativePath !== ".." &&
      !isAbsolute(projectRelativePath))
  );
};

const localTargetFrom = (sourceFile, rawTarget) => {
  const pathWithoutFragment = rawTarget.split("#", 1)[0];
  const pathWithoutTitle = pathWithoutFragment.split(/\s+/u, 1)[0];

  return resolve(dirname(sourceFile), decodeURIComponent(pathWithoutTitle));
};

while (pendingMarkdownFiles.length > 0) {
  const sourceFile = pendingMarkdownFiles.shift();

  if (sourceFile === undefined || visitedMarkdownFiles.has(sourceFile)) {
    continue;
  }

  visitedMarkdownFiles.add(sourceFile);

  const source = await readFile(sourceFile, "utf8");
  const targets = Array.from(source.matchAll(markdownLinkPattern), (match) =>
    match[1]?.trim(),
  ).filter((target) => target !== undefined && target !== "");

  await Promise.all(
    targets.map(async (target) => {
      if (externalTargetPattern.test(target)) {
        return;
      }

      const resolvedTarget = localTargetFrom(sourceFile, target);

      if (!isInsideProject(resolvedTarget)) {
        failures.push(
          `${relative(projectRoot, sourceFile)} links outside the project: ${target}`,
        );
        return;
      }

      const targetStat = await stat(resolvedTarget).catch(() => undefined);

      if (targetStat === undefined) {
        failures.push(
          `${relative(projectRoot, sourceFile)} has a broken link: ${target}`,
        );
        return;
      }

      if (targetStat.isFile() && resolvedTarget.endsWith(".md")) {
        pendingMarkdownFiles.push(resolvedTarget);
      }
    }),
  );
}

if (failures.length > 0) {
  throw new Error(failures.toSorted().join("\n"));
}

console.log(
  `Verified local links from ${visitedMarkdownFiles.size} guidance documents.`,
);
