// Text files that tests read, such as a reviewed list kept beside a test. Only `src/testing/` may import Node's own modules.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The lines of a file under `src/`, without empty ones and `#` comments. */
export function linesOf(pathInSrc: string): string[] {
  return readFileSync(join(__dirname, '..', pathInSrc), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l !== '' && !l.startsWith('#'));
}
