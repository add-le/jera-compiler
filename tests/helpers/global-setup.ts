import { CAN_RUN } from './platform';

export default function globalSetup(): void {
  if (!CAN_RUN) {
    console.log(
      `\nNot on Linux x86-64 (${process.platform}/${process.arch}): the "run" tests are skipped,` +
        ' only the generated assembly is checked. Run the suite on Linux x86-64' +
        ' (for example in Docker, see the README) to run the programs.\n',
    );
  }
}
