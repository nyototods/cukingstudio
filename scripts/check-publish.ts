import { site } from "../src/content/site";
import { missingForPublish, projects } from "../src/content/projects";

const missing = [...missingForPublish(projects).map((m) => `projects.ts: ${m}`), ...(site.url ? [] : ["site.ts: url"])];
if (missing.length) {
  console.error(`Not ready to publish. Fill these in src/content:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
console.log("Nothing missing. Ready to publish.");
