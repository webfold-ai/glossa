# Contributing

Issues and pull requests are welcome for bug fixes, extraction support for more frameworks and
languages, translation provider integrations, and documentation.

## Before opening a pull request

- Search existing issues and pull requests; describe the user-visible problem and expected behavior.
- Keep changes focused. Add or update a test when behavior changes.
- Do not include real API keys or a customer's source code in commits or issue attachments. Use
  synthetic fixtures.
- For provider integrations (`src/engine/providers/`), state which provider you tested against and
  whether you used a real API key or a mock.
- Do not add performance or comparison numbers to the docs unless you re-measured them and state the
  machine, date and command.

## Development setup

```sh
cargo build
cargo test
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
```

Run the CLI locally with `cargo run --bin glossa -- <command>`. The `lingo` binary is the same CLI
under a second name.

## Pull requests

Open a pull request against `master`. Include a concise summary, the commands you ran and their
outcomes, and any security or compatibility impact.

## Security reports

Do not report vulnerabilities in public issues or pull requests. Follow [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contribution is offered under the repository's Apache-2.0 license.

## Commit sign-off

For new contributions, read the [Developer Certificate of Origin 1.1](DCO) and add your own sign-off to each commit you submit. Contributions stay under the existing open-source license applicable to the files. You retain your copyright. The DCO requires no separate CLA, copyright assignment, additional patent waiver or general permission to relicense your work.

Sign only when you can certify one of clauses (a)–(c) and acknowledge clause (d). Check any employer or third-party rights that affect your authority to submit the work. Use your own contributor details with Git:

```sh
git commit -s
```

Git adds a trailer like this fictional example:

```text
Signed-off-by: Example Contributor <contributor@example.invalid>
```

For your own most recent unpublished commit, use `git commit --amend --no-edit -s`. For a shared branch or an open pull request, ask a maintainer how to correct a missing sign-off while preserving shared history. Only the contributor can certify their authority. Never add a sign-off on behalf of another person or automatically sign third-party, bot or AI-assisted work.

The trailer records this certification. Cryptographic signing, tests, review and security reporting follow the repository's existing procedures. The policy applies prospectively and leaves earlier commits and agreements intact.
