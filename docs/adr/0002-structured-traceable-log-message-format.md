# 2. Structured traceable log message format

Date: 2026-12-16

## Status

Accepted

## Context

Support and operations need to trace a request across applications and journeys from logs alone. Free-form log
messages are inconsistent and hard to search. This service is security-critical, so logs must never carry
credentials or personal data.

## Decision

All JS files log through one utility, `src/common/helpers/logging/trace-log.js` (`logInfo`, `logWarn`,
`logDebug`, `logError`), producing bracketed messages:

`[JOURNEY][REFERENCE][ENTITY][JS_FUNCTION][MESSAGE][extra...]`

For example `[AUTHENTICATION][TOKEN-VALIDATION][validate][SUCCESS][{"statusCode":200,"stub":true}]`. The `REFERENCE`
token is omitted when no reference is known. Brackets and line breaks in values are stripped (prevents log
forging); objects are written as JSON.

**Tokens are free-form literal strings.** `JOURNEY`, `ENTITY` and `MESSAGE` are plain literal strings chosen per
function (upper-kebab-case recommended). There is no shared token registry.

**When to log:** significant functions log `SUCCESS` at the end of the `try`, and `FAILURE` in the `catch` (via
`logError`, which keeps the error in the ECS `err` fields), then rethrow the same error.

**Never log:** tokens, authorisation codes, refresh tokens, client secrets, PKCE verifiers, state/nonce values,
Authorization headers, cookies, JWT claims, `oid`/`sub`/user ids, emails, names, redirect URLs with query strings,
request/response bodies or raw error messages from auth/HTTP libraries. Log reason codes, outcome, `statusCode`,
`durationMs` and counts only. Validation failures log only `errorType` and `issueCount`.

## Consequences

### Positive

- Consistent, searchable, traceable logs from one small utility.

### Negative / Trade-offs

- Developers must choose tokens per function; mitigated by code review and this ADR.

### Compliance & Governance

- None — fully compliant. This service does not log the Catch Record reference, so no exception is required.

See [ADR 0003](./0003-cdp-safe-log-messages.md) for how messages are kept safe from CDP log obfuscation and how
personal data is redacted from errors.
