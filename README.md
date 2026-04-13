# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── config/                 # Configuration files (YAML)
│   ├── default.yml        # Default settings
│   ├── development.yml    # Dev environment overrides
│   └── production.yml     # Production overrides
├── content/               # Content collections (separate from source)
│   ├── posts/            # Markdown posts
│   └── users/            # User profiles
├── public/                # Static assets
├── src/
│   ├── cli/              # CLI application code
│   │   ├── commands/     # CLI subcommands
│   │   ├── config.ts     # Configuration loader
│   │   └── index.ts      # CLI entry point
│   ├── pages/            # Astro pages
│   ├── components/       # Reusable components
│   └── content.config.ts # Content collection schema
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

### Web Development
| Command          | Action                                      |
| :--------------- | :------------------------------------------ |
| `npm run dev`    | Starts local dev server at `localhost:4321` |
| `npm run build`  | Build your production site to `./dist/`     |
| `npm run preview`| Preview your build locally, before deploying|

### CLI Commands

#### Post Management
```bash
# Create a new post
npm run cli post create \
  --title "My First Post" \
  --author "John Doe" \
  --handle johndoe \
  --avatar "https://example.com/avatar.jpg" \
  --abstract "This is my first post" \
  --tags "astro,web"

# List all posts
npm run cli post list

# Validate post frontmatter
npm run cli post validate
```

#### User Management
```bash
# Create a new user
npm run cli user create \
  --name "John Doe" \
  --user-handle johndoe \
  --avatar "https://example.com/avatar.jpg" \
  --bio "Web developer" \
  --location "San Francisco" \
  --website "https://johndoe.com"

# List all users
npm run cli user list
```

#### Site Generation
```bash
# Generate static website
npm run cli generate

# Generate and preview
npm run cli generate --preview
```

### Environment-Specific Configuration
```bash
# Run CLI with specific environment
npm run cli -- --env production post list

# Use custom config directory
npm run cli -- --config ./custom-config post create ...
```

## 📋 Configuration System

Configuration files are in `config/` directory with YAML format. The priority order is:

1. **CLI Environment Variables** (`--env` flag)
2. **Environment-Specific Config** (`config/{environment}.yml`)
3. **Default Config** (`config/default.yml`)

### Example: default.yml
```yaml
site:
  name: Social Media
  description: A simple social media feed
  author: Default Author
  url: https://example.com

pagination:
  postsPerPage: 5
  tagsPerPage: 10
```

Override in `config/production.yml`:
```yaml
site:
  url: https://production.example.com
```

## 📁 Content Management

Content is stored separately from the source code in the `content/` directory:

- **Posts**: `content/posts/*.md` - Markdown files with frontmatter
- **Users**: `content/users/*.md` - User profile information

This separation allows you to:
- Manage content independently from code
- Version control content separately if needed
- Deploy content updates without rebuilding code

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

