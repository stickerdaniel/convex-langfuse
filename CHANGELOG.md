# Changelog

Sections after 0.2.0 come from the fragments in [changelog.d](changelog.d).

<!-- towncrier release notes start -->

## 0.2.1 (2026-12-11)

### Bug Fixes

- Releases publish to npm through trusted publishing, with provenance. ([#20](https://github.com/stickerdaniel/convex-langfuse/pull/20))


## 0.2.0

### Added

- A skill cache with `skills.get` and `skills.sync`. It stores the `production`
  and `latest` version of each tracked Langfuse skill with its file contents,
  and serves them from queries without calling Langfuse.
- A signed skill webhook route, `/skill-webhook`, with the env value
  `LANGFUSE_SKILL_WEBHOOK_SECRET`. A listing every 15 minutes and a daily
  refresh per skill repair missed deliveries.
- `health.skills`: tracked names, failed refreshes, the backlog, a rate limit
  pause, the last listing and names over the 500-name bound.

## 0.1.1

### Fixed

- A score or trace deletion request that Langfuse answers with 429 delays only
  that request, for the `Retry-After` time or 1 minute. Before, it stopped the
  export of observations until the rate limit ended, up to a day on Langfuse
  Cloud, which counts deletions per day.

## 0.1.0

### Breaking Changes

The component is rebuilt on a transactional outbox, with a new client API.

- The package is published as `@stickerdaniel/convex-langfuse`. The package
  `convex-langfuse` without the scope is the upstream project.
- `new Langfuse(component, { content })` replaces the constructor options
  `publicKey`, `secretKey` and `baseUrl`. The Langfuse keys and the base URL are
  component env values, bound in `convex.config.ts`. `content` is required.
- `langfuse.trace(...)` with `generation`, `span`, `event` and `record` replaces
  `logGeneration` and `logSpan`. An observation is enqueued in the caller's
  transaction and exported by the component.
- `langfuse.score` replaces `recordScore`.
- The queries `getTrace`, `listTracesByUser`, `listTracesBySession`,
  `listObservations`, `listScores`, `getStats` and `listRecentTraces`, the
  component module `lib` and the tables `traces`, `observations` and `scores`
  are removed. Read traces in Langfuse.
- The `prompt` link of a generation needs a `name` and a `version`.

### Added

- Export to Langfuse v4 through OTLP/HTTP: trace and observation ids from seeds
  and keys, the ten observation types, usage and cost details, experiments.
- An outbox with at-least-once delivery, backoff, dead letters, a backlog gate
  and retention.
- `content` modes, a `redact` hook and field truncation.
- Scores with `score`, `deleteScore`, `defineScores` and `syncScoreConfigs`.
- Trace deletion requests with `deleteTraces`.
- A prompt cache with `prompts.get`, `prompts.pin` and `prompts.sync`, a signed
  webhook route and a rolling refresh.
- `health` for dashboards and alerts.

## 0.0.5

### Patch Changes

- Fix the Convex directory badge image URL, which still pointed at
  `badge/sholajegede/convex-langfuse` after the link URL was corrected in a
  previous release; both now use the plain `badge/convex-langfuse` path.

## 0.0.4

### Patch Changes

- Drop the username scope from the Convex directory badge link in README,
  matching the directory's updated URL format

## 0.0.3

### Patch Changes

Fix `logGeneration`, `logSpan`, and `recordScore` (and the private
`logObservation` they share) being typed as
`ctx: GenericActionCtx<GenericDataModel>`, which only type-checks when the
calling app's schema is empty. Any real app with its own tables got a compile
error on every one of these calls. They now accept a minimal structural ctx type
instead, matching the pattern the query methods already used. The example app's
schema was also given a real table, so this class of bug shows up in this repo's
own typecheck from now on instead of only in a downstream app.

## 0.0.2

### Patch Changes

- Add demo screenshot to README

## 0.0.1

- Fix Langfuse usage_details token keys so generations show correct token usage
  and cost
- Add getStats and listRecentTraces queries
- Rebuild example app with a History tab, replay, and redesigned UI

## 0.0.0

- Initial release.
