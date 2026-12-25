# IRIS

IRIS is a local-first semantic file search engine for your documents. It indexes text from a directory, turns overlapping text chunks into vector embeddings, and lets you search the collection with a natural-language query from your terminal.

Instead of requiring you to remember a filename or exact phrase, IRIS compares the meaning of your query with the content of indexed files and returns the closest matches. Your index and downloaded embedding model are stored on your machine.

## Features

- Semantic search over indexed local files using natural-language prompts.
- On-device text embeddings with the `Xenova/all-MiniLM-L6-v2` model through Hugging Face Transformers.js.
- PDF text extraction with PDF.js; other files are read as UTF-8 text.
- Token-based chunking with overlap to preserve context between neighboring sections.
- Incremental indexing: unchanged files are skipped, and updated files have their stored chunks and embeddings replaced transactionally.
- SQLite storage with `sqlite-vec` for nearest-neighbor vector search.
- Configurable directory and file-extension exclusions.
- A small CLI for initialization, indexing, searching, and database statistics.

## Requirements

- Node.js 20 or later
- npm
- Internet access the first time the embedding model is needed, so Transformers.js can download it. Later runs can use the cached model.

## Install

Clone the repository and install its dependencies:

```bash
git clone https://github.com/TDtarbo/iris.git
cd iris
npm install
```

Run the CLI directly with Node:

```bash
node src/cli/index.js --help
```

Or link the package globally to use the `iris` command:

```bash
npm link
iris --help
```

## Quick start

Initialize IRIS, index a directory, and search it:

```bash
iris init
iris index ~/Documents
iris find "notes about my machine learning project"
iris status
```

You can also run these commands without globally linking the package by replacing `iris` with `node src/cli/index.js`.

The first indexing or search operation loads the embedding model and may take longer while it is downloaded and cached. Indexing walks the target directory recursively, subject to your exclusions. Search prints up to five matching file paths, ordered by vector distance. If several matching chunks come from one file, IRIS shows that file once, using its closest matching chunk to rank it.

## Commands

| Command | Description |
| --- | --- |
| `iris init` | Initialize the local database and create the default configuration. |
| `iris index <directory>` | Recursively index readable files in a directory. Run again after editing files to refresh changed content. |
| `iris find <query>` | Find up to five files related to a natural-language query. Queries are limited to 200 model tokens. |
| `iris status` | Show the number of indexed files, text chunks, and embeddings. |
| `iris --help` | Show available commands and options. |

## Configuration and local data

IRIS stores its database, settings, and cached model under:

```text
~/.local/share/iris/
├── iris.db
├── iris.config
└── models/
```

If `XDG_DATA_HOME` is set, IRIS uses `$XDG_DATA_HOME/iris/` instead. The `init` command creates `iris.config` with these default exclusions:

```ini
exclude_dir = node_modules
exclude_dir = .git
exclude_extension = .png
exclude_extension = .jpg
exclude_extension = .jpeg
exclude_extension = .gif
exclude_extension = .webp
exclude_extension = .zip
```

Edit the file to add exclusions. Directory values can be directory names or paths relative to the indexed root. Extensions are case-insensitive and can be written with or without a leading dot. Repeat a directive to add another value, or provide a comma-separated list:

```ini
exclude_dir = build
exclude_dirs = vendor, archives
exclude_extension = .mp4
exclude_extensions = .docx, .xlsx
```

IRIS currently reads PDF files as documents and treats other non-excluded files as UTF-8 text. Configure exclusions carefully if your directories contain binary or very large files.

## How indexing and search work

1. IRIS recursively discovers files, applying the configured directory and extension exclusions.
2. It reads each file as UTF-8 text, or extracts page text from PDFs.
3. Text is tokenized and split into chunks of up to 200 tokens, with a 30-token overlap between neighboring chunks.
4. The embedding model converts each chunk into a normalized 384-dimensional vector.
5. IRIS stores file paths, chunks, and vectors in SQLite. When a file changes, its chunks and vectors are replaced in a database transaction. A size-and-modification-time signature lets IRIS skip files that appear unchanged.
6. For a search, IRIS embeds the query and asks `sqlite-vec` for the nearest chunk vectors. Results are grouped by file and sorted by the closest chunk distance.

Embeddings run locally after the model has been downloaded. Search results are based on semantic similarity; they are suggestions for relevant files, not guaranteed answers to a query.

## Development

```bash
npm install
npm run dev -- --help
npm test
npm run lint
```

The project uses ES modules and requires Node.js 20 or later. The main code is organized into CLI commands, controllers, embedding and search services, SQLite models, and filesystem utilities under `src/`.

## Current limitations

- PDF documents and UTF-8 text files are supported; other formats are not parsed into document text.
- Indexing scans the directory each time and refreshes changed files, but does not currently remove database entries for files that have been deleted from disk.
- The index is local to the machine and data directory where IRIS is initialized.
- The search command returns matching file paths, not generated answers or summaries.

## License

This project is currently marked `ISC` in `package.json`.
