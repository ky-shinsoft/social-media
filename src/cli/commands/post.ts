import * as fs from 'fs';
import * as path from 'path';
import chalk from 'chalk';
import { getConfig } from '../config.js';

interface PostData {
  author: string;
  handle: string;
  avatar: string;
  abstract: string;
  date: string;
  tags?: string[];
  series?: string | { id: string; name: string };
}

function generateFrontMatter(data: PostData): string {
  let frontMatter = '---\n';
  frontMatter += `author: ${data.author}\n`;
  frontMatter += `handle: ${data.handle}\n`;
  frontMatter += `avatar: ${data.avatar}\n`;
  frontMatter += `abstract: ${data.abstract}\n`;
  frontMatter += `date: ${data.date}\n`;

  if (data.tags && data.tags.length > 0) {
    frontMatter += `tags:\n`;
    data.tags.forEach((tag) => {
      frontMatter += `  - ${tag}\n`;
    });
  }

  if (data.series) {
    if (typeof data.series === 'string') {
      frontMatter += `series: ${data.series}\n`;
    } else {
      frontMatter += `series:\n`;
      frontMatter += `  id: ${data.series.id}\n`;
      frontMatter += `  name: ${data.series.name}\n`;
    }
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

export const postCommand = {
  command: 'post <subcommand>',
  description: 'Manage posts',
  builder: (yargs: any) => {
    return yargs
      .command(
        'create',
        'Create a new post',
        (yargs: any) => {
          return yargs
            .option('title', {
              alias: 't',
              description: 'Post title',
              type: 'string',
              demandOption: true,
            })
            .option('author', {
              alias: 'a',
              description: 'Author name',
              type: 'string',
              demandOption: true,
            })
            .option('handle', {
              description: 'Author handle (username)',
              type: 'string',
              demandOption: true,
            })
            .option('avatar', {
              description: 'Author avatar URL',
              type: 'string',
              demandOption: true,
            })
            .option('abstract', {
              description: 'Post abstract/summary',
              type: 'string',
              demandOption: true,
            })
            .option('tags', {
              description: 'Tags (comma-separated)',
              type: 'string',
            })
            .option('date', {
              alias: 'd',
              description: 'Post date (YYYY-MM-DD)',
              type: 'string',
              default: new Date().toISOString().split('T')[0],
            });
        },
        async (argv: any) => {
          try {
            const config = getConfig();
            const postsDir = path.join(process.cwd(), config.content.postsDir);

            if (!fs.existsSync(postsDir)) {
              fs.mkdirSync(postsDir, { recursive: true });
            }

            const slug = slugify(argv.title);
            const filename = `${slug}.md`;
            const filepath = path.join(postsDir, filename);

            if (fs.existsSync(filepath)) {
              console.error(chalk.red(`Error: Post already exists at ${filename}`));
              process.exit(1);
            }

            const postData: PostData = {
              author: argv.author,
              handle: argv.handle,
              avatar: argv.avatar,
              abstract: argv.abstract,
              date: argv.date,
            };

            if (argv.tags) {
              postData.tags = argv.tags.split(',').map((tag: string) => tag.trim());
            }

            const frontMatter = generateFrontMatter(postData);
            const content = frontMatter + '# ' + argv.title + '\n\nYour post content here...\n';

            fs.writeFileSync(filepath, content);
            console.log(chalk.green(`✓ Post created at ${chalk.bold(filename)}`));
          } catch (error) {
            console.error(chalk.red('Error creating post:'), error);
            process.exit(1);
          }
        }
      )
      .command(
        'list',
        'List all posts',
        () => {},
        async () => {
          try {
            const config = getConfig();
            const postsDir = path.join(process.cwd(), config.content.postsDir);

            if (!fs.existsSync(postsDir)) {
              console.log(chalk.yellow('No posts directory found'));
              return;
            }

            const posts = fs.readdirSync(postsDir).filter((file) => file.endsWith('.md'));

            if (posts.length === 0) {
              console.log(chalk.yellow('No posts found'));
              return;
            }

            console.log(chalk.bold('\nPosts:'));
            posts.forEach((post, index) => {
              console.log(`${index + 1}. ${chalk.cyan(post)}`);
            });
            console.log();
          } catch (error) {
            console.error(chalk.red('Error listing posts:'), error);
            process.exit(1);
          }
        }
      )
      .command(
        'validate',
        'Validate post frontmatter',
        () => {},
        async () => {
          try {
            const config = getConfig();
            const postsDir = path.join(process.cwd(), config.content.postsDir);

            if (!fs.existsSync(postsDir)) {
              console.log(chalk.yellow('No posts directory found'));
              return;
            }

            const posts = fs.readdirSync(postsDir).filter((file) => file.endsWith('.md'));
            let valid = 0;
            let invalid = 0;

            posts.forEach((post) => {
              const filepath = path.join(postsDir, post);
              const content = fs.readFileSync(filepath, 'utf-8');

              const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
              if (frontmatterMatch) {
                const requiredFields = ['author', 'handle', 'avatar', 'abstract', 'date'];
                const frontmatter = frontmatterMatch[1];
                const hasAll = requiredFields.every((field) => frontmatter.includes(`${field}:`));

                if (hasAll) {
                  console.log(chalk.green(`✓ ${post}`));
                  valid++;
                } else {
                  console.log(chalk.red(`✗ ${post} - Missing required fields`));
                  invalid++;
                }
              } else {
                console.log(chalk.red(`✗ ${post} - No frontmatter found`));
                invalid++;
              }
            });

            console.log(chalk.gray(`\nValid: ${valid}, Invalid: ${invalid}\n`));
          } catch (error) {
            console.error(chalk.red('Error validating posts:'), error);
            process.exit(1);
          }
        }
      );
  },
  handler: () => {},
};
