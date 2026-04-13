import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import chalk from 'chalk';
import { initializeConfig } from './config.js';
import { postCommand } from './commands/post.js';
import { userCommand } from './commands/user.js';
import { generateCommand } from './commands/generate.js';

export async function createCLI() {
  const cli = yargs(hideBin(process.argv))
    .option('env', {
      alias: 'e',
      description: 'Environment (development, staging, production)',
      type: 'string',
      default: 'development',
    })
    .option('config', {
      alias: 'c',
      description: 'Custom config directory path',
      type: 'string',
    })
    .middleware(async (argv) => {
      try {
        await initializeConfig(argv.config || process.cwd(), argv.env);
      } catch (error) {
        console.error(chalk.red('Error initializing config:'), error);
        process.exit(1);
      }
    })
    .command(postCommand)
    .command(userCommand)
    .command(generateCommand)
    .help()
    .alias('help', 'h')
    .version('1.0.0')
    .alias('version', 'v')
    .strict()
    .fail((msg, err, yargs) => {
      if (err) {
        console.error(chalk.red('Error:'), err.message);
      } else if (msg) {
        console.error(chalk.red('Error:'), msg);
      }
      process.exit(1);
    });

  return cli;
}

export async function run() {
  const cli = await createCLI();
  await cli.argv;
}

// Run CLI if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  run().catch((error) => {
    console.error(chalk.red('Fatal error:'), error);
    process.exit(1);
  });
}
