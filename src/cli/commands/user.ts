import * as fs from 'fs';
import * as path from 'path';
import chalk from 'chalk';
import { getConfig } from '../config.js';

interface UserData {
  name: string;
  handle: string;
  avatar?: string;
  bio?: string;
  location?: string;
  website?: string;
  joinDate?: string;
  bannerColor?: string;
}

function generateUserFrontMatter(data: UserData): string {
  let frontMatter = '---\n';
  frontMatter += `name: ${data.name}\n`;
  frontMatter += `handle: ${data.handle}\n`;

  if (data.avatar !== 'auto' && data.avatar) {
    frontMatter += `avatar: ${data.avatar}\n`;
  } else {
    frontMatter += 'avatar: auto\n';
  }

  if (data.bio) {
    frontMatter += `bio: ${data.bio}\n`;
  }

  if (data.location) {
    frontMatter += `location: ${data.location}\n`;
  }

  if (data.website) {
    frontMatter += `website: ${data.website}\n`;
  }

  if (data.joinDate) {
    frontMatter += `joinDate: ${data.joinDate}\n`;
  }

  if (data.bannerColor) {
    frontMatter += `bannerColor: ${data.bannerColor}\n`;
  }

  frontMatter += '---\n\n';
  return frontMatter;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const userCommand = {
  command: 'user <subcommand>',
  description: 'Manage users',
  builder: (yargs: any) => {
    return yargs
      .command(
        'create',
        'Create a new user',
        (yargs: any) => {
          return yargs
            .option('name', {
              alias: 'n',
              description: 'User full name',
              type: 'string',
              demandOption: true,
            })
            .option('user-handle', {
              description: 'User handle (username)',
              type: 'string',
              demandOption: true,
            })
            .option('avatar', {
              description: 'Avatar URL',
              type: 'string',
              default: 'auto',
            })
            .option('bio', {
              description: 'User bio',
              type: 'string',
            })
            .option('location', {
              description: 'User location',
              type: 'string',
            })
            .option('website', {
              description: 'User website',
              type: 'string',
            })
            .option('join-date', {
              description: 'Join date (YYYY-MM)',
              type: 'string',
              default: new Date().toISOString().substring(0, 7),
            })
            .option('banner-color', {
              description: 'Banner color (hex)',
              type: 'string',
            });
        },
        async (argv: any) => {
          try {
            const config = getConfig();
            const usersDir = path.join(process.cwd(), config.content.usersDir);

            if (!fs.existsSync(usersDir)) {
              fs.mkdirSync(usersDir, { recursive: true });
            }

            const userHandle = argv['user-handle'];
            const slug = slugify(userHandle);
            const filename = `${slug}.md`;
            const filepath = path.join(usersDir, filename);

            if (fs.existsSync(filepath)) {
              console.error(chalk.red(`Error: User already exists at ${filename}`));
              process.exit(1);
            }

            const userData: UserData = {
              name: argv.name,
              handle: userHandle,
              avatar: argv.avatar,
            };

            if (argv.bio) userData.bio = argv.bio;
            if (argv.location) userData.location = argv.location;
            if (argv.website) userData.website = argv.website;
            if (argv['join-date']) userData.joinDate = argv['join-date'];
            if (argv['banner-color']) userData.bannerColor = argv['banner-color'];

            const frontMatter = generateUserFrontMatter(userData);
            const content = frontMatter;

            fs.writeFileSync(filepath, content);
            console.log(chalk.green(`✓ User created at ${chalk.bold(filename)}`));
          } catch (error) {
            console.error(chalk.red('Error creating user:'), error);
            process.exit(1);
          }
        }
      )
      .command(
        'list',
        'List all users',
        () => {},
        async () => {
          try {
            const config = getConfig();
            const usersDir = path.join(process.cwd(), config.content.usersDir);

            if (!fs.existsSync(usersDir)) {
              console.log(chalk.yellow('No users directory found'));
              return;
            }

            const users = fs.readdirSync(usersDir).filter((file) => file.endsWith('.md'));

            if (users.length === 0) {
              console.log(chalk.yellow('No users found'));
              return;
            }

            console.log(chalk.bold('\nUsers:'));
            users.forEach((user, index) => {
              console.log(`${index + 1}. ${chalk.cyan(user)}`);
            });
            console.log();
          } catch (error) {
            console.error(chalk.red('Error listing users:'), error);
            process.exit(1);
          }
        }
      );
  },
  handler: () => {},
};
