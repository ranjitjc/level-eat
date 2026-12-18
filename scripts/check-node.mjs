/**
 * Stops a command early on the wrong Node. Plain JavaScript, because an older Node cannot run the
 * TypeScript scripts at all. The range matches `engines` in package.json.
 */
import { pathToFileURL } from 'node:url';

/** @param {string} version */
export function nodeProblem(version) {
  const [major = 0, minor = 0] = version.split('.').map(Number);
  if (major === 22 && minor >= 18) return null;
  return `Please use Node 22 (22.18 or later, see .nvmrc; try "nvm use"). This is Node ${version}.`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problem = nodeProblem(process.versions.node);
  if (problem) {
    console.error(problem);
    process.exit(1);
  }
}
