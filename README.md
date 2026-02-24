# Similar Files

An [Obsidian](https://obsidian.md) plugin that surfaces similarly-named files to help you avoid creating duplicates in your vault.

## Features

### Sidebar Panel
A backlinks-style panel that shows the closest alphabetical neighbors to the active file. Open it via the ribbon icon or the command palette ("Similar Files: Open Similar Files panel").

### Hover Tooltip
Hover over any file in the file explorer to see a tooltip listing similarly-named files. The tooltip appears to the right of the hovered item and is interactive — you can click results to navigate.

### Inline Section
A collapsible "Similar Files" section at the bottom of notes (like the built-in backlinks footer). Works in both reading mode and editing/live-preview mode.

### Filename + Alias Matching
Matches against both filenames and frontmatter `aliases`. Results clearly show whether each match is a **name** or **alias** hit, along with the file path.

## How It Works

The plugin maintains a sorted index of all filenames and aliases in your vault. When you view or hover over a file, it performs a binary search to find the file's position in the sorted index, then walks outward in both directions to collect the closest alphabetical neighbors. The index rebuilds lazily when files are created, deleted, renamed, or when frontmatter changes.

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| Number of results | 8 | How many similar files to show (1–20) |
| Include aliases | On | Match against frontmatter aliases |
| Show at bottom of notes | On | Collapsible section below note content |
| Enable hover tooltip | On | Tooltip on file explorer hover |
| Hover delay | 300ms | Debounce before tooltip appears |

## Installation

### From Community Plugins
1. Open **Settings → Community Plugins**
2. Search for "Similar Files"
3. Click **Install**, then **Enable**

### Manual
1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/andy-mott/obsidian-similar-files/releases)
2. Create a folder `similar-files` in your vault's `.obsidian/plugins/` directory
3. Copy the three files into that folder
4. Enable the plugin in **Settings → Community Plugins**

## Development

```bash
# Clone the repo
git clone https://github.com/andy-mott/obsidian-similar-files.git
cd obsidian-similar-files

# Install dependencies
npm install

# Build (one-time)
npm run build

# Watch mode (rebuilds on save)
npm run dev
```

For live development, symlink the plugin folder into your test vault:

```bash
ln -s /path/to/obsidian-similar-files /path/to/vault/.obsidian/plugins/similar-files
```

Then reload Obsidian to pick up changes.

## License

[MIT](LICENSE)
