# Self-host the supplied-message localization integrity API

This review-only API runs Glossa's existing Rust structural gate, bounded to simple named message placeholders and numbered paired tags. Supply the original and candidate localized text. It checks structural consistency, not meaning, language fluency, ICU/HTML, glossary accuracy, or machine translation. Existing `glossa translate` and CLI/MCP workflows remain separate. No provider calls, remote input, storage, shared service accounts or multi-tenant isolation.

## Build once
From a reviewed immutable Glossa checkout, with Rust 1.97.0, the wasm32-unknown-unknown target, the locked dependency cache and Node >=22 already installed:
```sh
bash edge-lite/install-selfhost.sh /absolute/new/glossa-api
```
Offline by default; an unavailable dependency/toolchain fails the build. The installer does not download tools, deploy, provision accounts, or create a credential. It builds the Rust library and native validator, runs direct WASM and loopback HTTP fixtures, and optionally runs the actual Workers runtime fixture if `MINIFLARE_MODULE` points to an installed Miniflare package. Review the generated artifact before deployment.

## Local (loopback default)
Enter an operator-generated, random 32–128 character key (ASCII letters, digits, hyphen and underscore) into your environment via your secret manager, never source control:
```sh
export GLOSSA_API_ENABLED=true
# Set GLOSSA_API_KEY via your secret store before starting
node /absolute/new/glossa-api/worker/server.mjs
```
Then submit your own non-sensitive pair:
```sh
curl -fsS http://127.0.0.1:8080/healthz
curl -fsS http://127.0.0.1:8080/v1/localization/check \
  -H "X-Api-Key: $GLOSSA_API_KEY" -H 'Content-Type: application/json' \
  --data '{"source":"Hello {name}","translation":"Hola {name}"}'
```
Expect one `STRUCTURE_MATCH`. This is not a semantic correctness score. Batch JSON `{"items":[{"source":"...","translation":"..."}]}` accepts up to 8 pairs, 8 KiB/message and 64 KiB/request. Output contains only codes/counts. Wrong/missing credentials 401; malformed/ambiguous request 400; excessive input 413; unsupported media 415; disabled/runtime unavailable 503. Do not expose the raw local HTTP port over the Internet; use trusted TLS termination and an operator access policy.

## Cloudflare Worker (self-host in your own account)
Use the same generated `worker/` directory and a reviewed installed Wrangler version. The checked-in configuration is disabled and creates no workers.dev or preview URL. For local testing use ignored `.dev.vars` with your own test key and enable flag and `wrangler dev --local`. For a qualified hosted deployment, configure `GLOSSA_API_KEY` via the Worker secret manager (e.g. interactive `wrangler secret put GLOSSA_API_KEY` in your own account), then change `GLOSSA_API_ENABLED` to true only for the intended deployment. Configure authenticated HTTPS routing separately, review account resource limits and verify the runtime fixture before attaching a public hostname. This is not Webfold SaaS authentication.

## Docker and Kubernetes
From the generated worker directory, build with a reviewed immutable Node >=22 image digest: `docker build --build-arg NODE_IMAGE=<reviewed-image@sha256:digest> -t glossa-integrity-local .`. Inject the owner key through your secret tooling, explicitly enable service, and publish only a loopback host port: `docker run --rm -p 127.0.0.1:8080:8080 -e GLOSSA_API_ENABLED=true -e GLOSSA_API_KEY glossa-integrity-local`. The image runs the same API as local/Worker, no duplicate parser or inference engine.

`edge-lite/k8s-selfhost.yaml` is a review template: replace image with a reviewed immutable digest, create the named Secret in the intended namespace, review inbound NetworkPolicy and resource limits, then apply via your normal GitOps path. ClusterIP only, nonroot and egress denied; no public ingress. Container/Kubernetes execution and fresh install are not yet qualified here.

## Exact verification scope
Existing native gate WASM retained at SHA-256 `1a47f635df6a1b53a197f5b9f567261dd00aff563b1d2b084d08f3f469bd22f3`. Node 24.24.0 direct API: 25 HTTP-style checks, eight exact direct native outcomes, and local loopback 3 checks. Actual mounted Workerd at source 85710e518f4c5a24fb1441795b6740ef681f85c2: 24/24 HTTP checks and 8/8 exact native outcomes, including duplicate decoded keys and invalid UTF-8. Exact API blob 63f10d08fce21b9b289c380014442cab4805cbaf, fixture d9528f2cbad98369773d04a2480c4359701177f6. Retained module predates the fresh renamed edge crate build; run the installer with the exact checkout before using it. No hosted deployment or customer-facing authentication was activated.
