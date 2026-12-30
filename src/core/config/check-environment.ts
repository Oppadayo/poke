import { parseEnv } from "./env";

/** Next.js would keep running, without answering, if this only threw. */
export function checkEnvironment() {
  try {
    parseEnv(process.env);
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  }
}
