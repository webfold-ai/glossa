# glossa

![glossa](assets/social-card.png)

A Rust command-line tool that finds the translatable strings in your code, translates the missing ones through a provider you choose, checks each translation, and writes locale files.

## Status

Early (version 0.1.0), public, with no git dependencies. It installs two binaries, `glossa` and `lingo`, which are the same program. Extraction is pattern-based, so check its output on your own code. The commands below were taken from the previous README and the CLI help text. They were not run for this README, so treat them as not verified here. Two commands are incomplete: `glossa compile` exits with an error (use `glossa codegen`), and `glossa lorelake` supports only `--action push`.

## What it does

Glossa scans sources and catalogs and puts every string it finds in a lockfile (`glossa.lock`, or `lingo.lock` if that exists). Each string gets a 64-bit ID computed from its content. The same text found in a React file and a Vue file is therefore one entry. Merging two lockfiles gives the same result in any order.

`glossa translate` sends the missing entries to a provider: `anthropic`, `openai`, `deepseek`, `ollama`, or a rule-based `offline` provider for tests. API keys come from environment variables such as `ANTHROPIC_API_KEY`. Emails, phone numbers, IP addresses and card numbers are swapped for placeholders before the text leaves your machine, and put back afterwards.

Every translation passes a check before it is stored. Placeholders like `{name}` must match the source. Numbered tags like `<0>...</0>` must be balanced and in order. Script and event-handler markup is rejected. `glossa sync` then writes the locale files (JSON, YAML, PO, Fluent, Android XML, iOS `.strings`, Flutter ARB, Properties, XLIFF or CSV), and `glossa codegen` writes TypeScript or Rust message accessors.

Extractors cover React, Vue, Svelte, HTML-like templates, Markdown, common translation calls in several languages, and the catalog formats above. The tool also has a visual editor (`glossa visual`, on `127.0.0.1:3920`) and an MCP server over stdio (`glossa mcp`, see [docs/AI_WORKFLOWS_GUIDE.md](docs/AI_WORKFLOWS_GUIDE.md)).

## Quick start

```sh
cargo install --git https://github.com/webfold-ai/glossa glossa
glossa init --locales es,fr,de,ja
glossa extract && glossa check --ci
glossa translate --provider anthropic --locales es,fr,de
glossa sync
```

`glossa check --ci` exits with code 1 if translations are missing. Other commands: `diff`, `pseudo`, `import`, `export`, `bench` and `codegen`. Run `glossa --help` for all options. `glossa import` copies locale settings from Lingo.dev, Inlang, Tolgee, Crowdin, Lokalise and i18next config files. It does not move translation data.

## Scope and non-goals

- It does not check a translation's meaning or quality, only its structure.
- The glossary field in the config is not applied by the command line yet. A translation-memory module exists in the library and the command line does not use it.
- `glossa bench` times Glossa's own code on your machine. No results are published and no other tool is compared.
- The tests in `tests/` use fixed fixtures. They do not show behaviour on code they do not cover.

## Licence

Apache-2.0. See [LICENSE](LICENSE).

## Attribution

It reads the config and lock files of Lingo.dev and several other localization tools so that projects can switch over. It is not part of those tools. `scripts/spbench-baselines/` holds Node.js scripts that time other libraries.

## Security contact

See [SECURITY.md](SECURITY.md). Email security@webfold.ai and do not open a public issue.
