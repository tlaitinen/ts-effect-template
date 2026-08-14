const { readdirSync } = require("node:fs");
const { join } = require("node:path");

const modulesDirectory = join(__dirname, "src", "modules");
const modules = readdirSync(modulesDirectory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort((left, right) => left.localeCompare(right));

// Register each module's externally consumable leaf files explicitly. Barrel
// files are forbidden so ownership and dependency direction stay visible.
const publicModuleFiles = Object.freeze({
  example: Object.freeze(["domain/example.ts", "example.ts"]),
});

// Add a target here only after reviewing the dependency direction. An omitted
// target is an intentional architectural prohibition.
const approvedCrossModuleDependencies = Object.freeze({
  example: Object.freeze([]),
});

const configuredModules = Object.keys(approvedCrossModuleDependencies).sort(
  (left, right) => left.localeCompare(right),
);
const configuredPublicModules = Object.keys(publicModuleFiles).sort((left, right) =>
  left.localeCompare(right),
);

if (
  JSON.stringify(modules) !== JSON.stringify(configuredModules) ||
  JSON.stringify(modules) !== JSON.stringify(configuredPublicModules)
) {
  throw new Error(
    "Every src/modules directory must appear in both architecture registries.",
  );
}

const findIndexFiles = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return findIndexFiles(path);
    }

    return entry.name === "index.ts" ? [path] : [];
  });

const sourceIndexFiles = findIndexFiles(join(__dirname, "src"));

if (sourceIndexFiles.length > 0) {
  throw new Error(`Barrel files are forbidden: ${sourceIndexFiles.join(", ")}`);
}

const publicModulePattern = (moduleName) =>
  `^src/modules/${moduleName}/(?:${publicModuleFiles[moduleName]
    .map((file) => file.replace(".", "\\."))
    .join("|")})$`;

const crossModuleRules = modules.flatMap((sourceModule) =>
  modules
    .filter((targetModule) => targetModule !== sourceModule)
    .flatMap((targetModule) => {
      const approvedTargets = approvedCrossModuleDependencies[sourceModule];
      const isApproved = approvedTargets.includes(targetModule);

      if (!isApproved) {
        return [
          {
            name: `module-${sourceModule}-cannot-import-${targetModule}`,
            comment:
              "Add the dependency to approvedCrossModuleDependencies after architectural review.",
            severity: "error",
            from: { path: `^src/modules/${sourceModule}/` },
            to: { path: `^src/modules/${targetModule}/` },
          },
        ];
      }

      return [
        {
          name: `module-${sourceModule}-uses-${targetModule}-public-leaves-only`,
          comment:
            "Approved cross-module imports must name a registered target leaf file.",
          severity: "error",
          from: { path: `^src/modules/${sourceModule}/` },
          to: {
            path: `^src/modules/${targetModule}/`,
            pathNot: publicModulePattern(targetModule),
          },
        },
      ];
    }),
);

const moduleEncapsulationRules = modules.map((targetModule) => ({
  name: `module-${targetModule}-private-implementation`,
  comment: "Code outside a module must import a registered public leaf file.",
  severity: "error",
  from: {
    path: "^(src|test)/",
    pathNot: `^src/modules/${targetModule}/`,
  },
  to: {
    path: `^src/modules/${targetModule}/`,
    pathNot: publicModulePattern(targetModule),
  },
}));

const domainLayerRules = modules.map((sourceModule) => ({
  name: `module-${sourceModule}-domain-is-pure`,
  comment:
    "A module's domain layer may depend only on its own domain and the shared kernel.",
  severity: "error",
  from: { path: `^src/modules/${sourceModule}/domain/` },
  to: {
    path: "^src/modules/",
    pathNot: `^src/modules/${sourceModule}/domain/`,
  },
}));

module.exports = {
  forbidden: [
    {
      name: "no-orphans",
      comment: "Every production module must be reachable from an entry point.",
      severity: "error",
      from: {
        orphan: true,
        pathNot: "^test/",
      },
      to: {},
    },
    {
      name: "no-circular-dependencies",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "no-deprecated-core-modules",
      severity: "error",
      from: {},
      to: { dependencyTypes: ["core"], path: "^(punycode|domain|constants|sys)$" },
    },
    {
      name: "no-duplicate-dependency-types",
      comment: "A package must appear in only one dependency section.",
      severity: "error",
      from: {},
      to: {
        moreThanOneDependencyType: true,
        dependencyTypesNot: ["type-only"],
      },
    },
    {
      name: "no-non-package-json-dependencies",
      comment: "Every imported package must be declared directly in package.json.",
      severity: "error",
      from: {},
      to: { dependencyTypes: ["npm-no-pkg", "npm-unknown"] },
    },
    {
      name: "no-production-to-dev-dependencies",
      comment: "Production source must not rely on development-only packages.",
      severity: "error",
      from: { path: "^src/" },
      to: { dependencyTypes: ["npm-dev"] },
    },
    {
      name: "not-to-deprecated-packages",
      comment: "Production and test code must not import deprecated packages.",
      severity: "error",
      from: {},
      to: { dependencyTypes: ["deprecated"] },
    },
    {
      name: "not-to-unresolvable",
      comment: "Every import must resolve to a module on disk.",
      severity: "error",
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: "no-test-imports-from-production",
      severity: "error",
      from: { path: "^src/" },
      to: { path: "^test/" },
    },
    {
      name: "shared-kernel-cannot-import-features",
      severity: "error",
      from: { path: "^src/shared/" },
      to: { path: "^src/modules/" },
    },
    {
      name: "domain-and-features-cannot-import-composition-root",
      severity: "error",
      from: { path: "^src/(shared|modules)/" },
      to: { path: "^src/app/" },
    },
    ...domainLayerRules,
    ...crossModuleRules,
    ...moduleEncapsulationRules,
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    enhancedResolveOptions: {
      conditionNames: ["types", "import", "node", "default"],
      exportsFields: ["exports"],
    },
    exclude: { path: "(^|/)node_modules/" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
  },
};
