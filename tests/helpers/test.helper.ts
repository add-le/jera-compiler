import { exec } from 'node:child_process';
import { promisify } from 'node:util';
const execAsync = promisify(exec);

interface StdStream {
  stdout: string;
  stderr: string;
}

/**
 * Compile the source code with the JeraScript compiler and execute it.
 * @param {string} source Source code.
 * @param {string} uuid Unique id for the binary file.
 * @returns {Promise<StdStream>} Standard stream from the execution.
 */
export async function executeJeraScript(
  source: string,
  uuid: string
): Promise<StdStream> {
  return execAsync(
    `echo '${source}' | jera | gcc -pipe -nostdlib -nostdinc -no-pie -x assembler -o ./tests/${uuid}.out - ./libs/jera.io.s && ./tests/${uuid}.out`
  );
}

/**
 * Remove all residual files from tests.
 * @param {string[]} files Array with the filenames to remove.
 */
export async function removeResidualFiles(files: string[]): Promise<void> {
  await execAsync(`rm -rf tests/(${files.join('|')}).out`, {
    shell: '/usr/bin/zsh',
  });
}
