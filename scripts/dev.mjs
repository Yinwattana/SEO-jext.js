import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
// Accept standard host/port flags used by development preview tools as well as Next.js.
const supplied = process.argv.slice(2);
const args = [];
for (let index = 0; index < supplied.length; index++) {
  const argument = supplied[index];
  if (argument === "--strictPort") continue;
  args.push(argument === "--host" ? "--hostname" : argument);
}
if (!args.includes("--hostname")) args.push("--hostname", "0.0.0.0");
const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", ...args], { stdio: "inherit" });
for (const signal of ["SIGTERM", "SIGINT"]) process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 0));
