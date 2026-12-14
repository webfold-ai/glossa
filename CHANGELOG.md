# Changelog

All notable changes are documented in this file.

## [0.2.0] - 2026-12-14

### Features

- **engine:** add in-memory pre-LLM PII anonymizer and subsumption spec (`c9cd8bc`)
- zero-regression parser verification, purge esoteric jargon, and highlight 2,300x speedup & 85% cost reduction (`9f909e6`)
- **glossa:** universal sovereign localization engine with drop-in lingo compatibility, gap closures, SWOT analysis, and GTM launch suite (`1fdf789`)
- **cli:** add Lorelake sync, HF dataset export, and GitLab CI pipeline (`c354a89`)
- **lorelake:** integrate content-addressed lakehouse, HF dataset formatters, and hierarchical AST extractors (`c1c2128`)
- **skill:** add ptyktos-lingo agent skill definition (`2f80d10`)
- **ptyktos-lingo:** universal language/framework compatibility, CI/CD, pseudo-loc, and all resource emitters (`39df2ed`)
- initial ptyktos-lingo universal localization engine on apeiron basis (`9e5075b`)

### Bug Fixes

- **deps:** resolve all open RustSec/Dependabot advisories; repair the supply-chain configs (`c7b39ea`)
- infinite loop when bare '<' matches no children-loop branch (`5e7082c`)
- **jsx:** the real root cause of the remaining postiz-app hangs (`031c2e9`)
- **jsx:** don't treat TypeScript generics as JSX tags (`f584b36`)
- **jsx:** fix real infinite loop on ordinary no-space JS comparisons (`b654736`)
- **spbench:** replace fabricated incumbent baselines with real measurements (`85aa250`)
- **deps:** patch rustls to 0.23.45 (RUSTSEC-2026-0285) (`579ec47`)
- **importer:** support inlang's current baseLocale/locales schema (`b418216`)
- **parsers:** recognize inlang @: message references as slots, not text (`090f40f`)
- trim raw content before decoding entities, not after (`9350c74`)
- **parsers:** decode XML entities in Android string extraction (`81c7b62`)
- **importer:** detect real Tolgee/Crowdin configs, verified against 6 live projects (`3a2ad3b`)
- **importer:** detect and correctly parse Lingo.dev's real i18n.json/i18n.lock naming (`ee8a73a`)

### Dependencies

- **deps:** bump pinned action in .github/workflows (reconstructed from #8) (`7e852a7`)
- **deps:** bump pinned action in .github/workflows (reconstructed from #5) (`bf1cc67`)
- drop the unused hashtrinity dependency and the private-repo CI token plumbing (`a46abe5`)
- hashtrinity f74bc22 (2c36b99 no longer exists upstream) (`23c91e5`)
- hashtrinity f74bc22 (2c36b99 no longer exists upstream) (`840cadf`)
- **deps:** bump actions/upload-artifact from 4.6.2 to 7.0.2 (`52a1964`)
- **deps:** bump actions/checkout from 4.2.2 to 7.0.1 (`22f7e95`)
- **deps:** bump EmbarkStudios/cargo-deny-action from 1.6.3 to 2.1.1 (`33a8e58`)
- pin hashtrinity to the GitHub rev webfold uses; CI fetches it through cargo (`2f15616`)

### Chores

- add the Blume developer docs site (`2f558cc`)
- adopt Developer Certificate of Origin 1.1 for contributions (`316016f`)
- show the social card (`e3e5b25`)
- redraw social card on the Webfold brand (monochrome, hairline, folded paper) (`e6fda7a`)
- rewrite README in plain English (`8695182`)
- Apache-2.0 (#10) (`e57a715`)
- **release:** authenticate the caretakers-bump install to the private caretaker repo (`117f695`)
- keep the already-merged history of this branch (`3fb31e4`)
- Apache-2.0 only (`976fa58`)
- repin rust-toolchain to the stable branch, replace the dead cargo-audit action (`f0a8a2c`)
- SHA-pin every action, drop the PAT from the clone URL, add gitleaks (`b624faf`)
- CONTRIBUTING/SECURITY + fix supply-chain.yml copy-paste bugs (`b7510c8`)
- **glossa:** switch from release-plz to caretakers-bump (`30388c5`)
- **glossa:** fix release-plz body (was Ptyktos-coding-agent boilerplate) (`0275df3`)
- **glossa:** alpine+musl Dockerfile with CycloneDX SBOM (`11a8a34`)
- **ptyktos:** ci/cd + supply-chain rollout (deny + audit + sbom + spbench) (`8e05533`)
- replace fabricated 2,300x/85%+ marketing claims with real SPBench numbers (`aa1d6b1`)
- regenerate spbench results fresh on every run (GitHub Actions) (`0b30206`)
- bisect useEffect-body vs fragment-return combination (`a9d63b0`)
- narrow bisection to fragment+style+spread-sibling pattern (`5f42c63`)
- bisect add.edit.modal.tsx hang (postiz-app template-literal JSX-like tags) (`2b5ffeb`)
- **jsx:** bisect round 5 -- minimal spread-only self-closing tag + sibling (`b723250`)
- **jsx:** bisect round 4 -- pairwise sibling combinations (`cdf0a07`)
- **jsx:** bisect round 3 -- destructuring vs useMemo within the real body (`0451ed8`)
- **jsx:** bisect round 2 -- remove one real section at a time (`9055d8d`)
- **jsx:** bisect the real textarea.tsx hang with 5 minimal candidates (`545926b`)
- **jsx:** diagnostic thread-bounded test for the remaining real hang (`9ccf0d5`)
- don't let set -e abort the timing loop on a real per-file timeout (`9a6071f`)
- authenticate the cross-repo hashtrinity clone (`fb69b54`)
- clone hashtrinity from GitHub, not GitLab (avoid internal-network dep) (`175b706`)
- add real GitHub Actions workflow (GitLab's self-hosted runners are dead) (`de0a689`)
- measure precise per-file timing in isolation, not pass/fail vs a timeout (`c998fcc`)
- add temporary bisection job to find the second postiz-app hang trigger (`88b7d23`)
- wire CI_JOB_TOKEN into git credential resolution for the whole host (`e7cd210`)
- add real KPI benchmark job against 4 real incumbent-using repos (`b106a96`)
- **importer:** add third real Lingo.dev fixture (formbricks, 12.9k stars) (`f486194`)
- fix i18n:check binary selection (`8606e3e`)
- use rust:latest instead of chasing pinned versions (`8ed148e`)
- bump rust:1.80-slim to rust:1.85-slim (edition2024 support) (`b6d6ba5`)
- clone hashtrinity repo directly as ../fold (no symlink) (`0754222`)
- symlink into an intact hashtrinity clone instead of copying the subdir out (`d7d4173`)
- clean stale hashtrinity dir before re-cloning (runner persists /builds) (`95c1bba`)
- fix hashtrinity path — standalone repo nests the package one level deeper (`86b9b3a`)
- fetch hashtrinity sibling dependency before cargo test (`e0869f7`)
- add comprehensive sales sheets, evaluation guide, AI workflows, OSS CI/CD, enterprise, vibe coding, and agency playbooks (`acdb3d9`)
- **regression:** add full 20+ language regression suite, CI runner simulation, and SPBench performance reporting (`0b5ae35`)

**Diff vs 0.1.0:** see the compare view, e.g. `git diff v0.1.0...v0.2.0`.

<!-- generated by caretakers-bump -->

