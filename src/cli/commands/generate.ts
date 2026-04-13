import { execSync } from 'child_process';
import chalk from 'chalk';
import { getConfig } from '../config.js';

export const generateCommand = {
  command: 'generate',
  description: 'Generate static website',
  builder: (yargs: any) => {
    return yargs.option('preview', {
      alias: 'p',
      description: 'Preview after build',
      type: 'boolean',
      default: false,
    });
  },
  handler: async (argv: any) => {
    try {
      const config = getConfig();
      console.log(chalk.blue(`Building site: ${config.site.name}`));
      console.log(chalk.gray(`Environment: ${config.site.url}\n`));

      const buildDir = config.build.outDir || 'dist';

      console.log(chalk.cyan('Running astro build...'));
      execSync('npm run build', { stdio: 'inherit' });

      console.log(chalk.green(`✓ Build completed to ${chalk.bold(buildDir)}\n`));

      if (argv.preview) {
        console.log(chalk.cyan('Starting preview server...'));
        execSync('npm run preview', { stdio: 'inherit' });
      }
    } catch (error: any) {
      console.error(chalk.red('Build failed:'), error.message);
      process.exit(1);
    }
  },
};
