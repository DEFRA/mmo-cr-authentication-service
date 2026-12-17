# mmo-cr-authentication-service

Core delivery platform Node.js Backend Template.

- [Requirements](#requirements)
  - [Node.js](#nodejs)
- [Local development](#local-development)
  - [Setup](#setup)
  - [Development](#development)
  - [Testing](#testing)
  - [Production](#production)
  - [Npm scripts](#npm-scripts)
  - [Update dependencies](#update-dependencies)
  - [Formatting](#formatting)
    - [Windows prettier issue](#windows-prettier-issue)
- [API endpoints](#api-endpoints)
- [Development helpers](#development-helpers)
  - [Proxy](#proxy)
- [Docker](#docker)
  - [Development image](#development-image)
  - [Production image](#production-image)
  - [Docker Compose](#docker-compose)
  - [Dependabot](#dependabot)
  - [SonarCloud](#sonarcloud)
- [Logging](#logging)
- [Licence](#licence)
  - [About the licence](#about-the-licence)

## Requirements

### Node.js

Please install [Node.js](http://nodejs.org/) `>= v24` and [npm](https://nodejs.org/) `>= v11`. You will find it
easier to use the Node Version Manager [nvm](https://github.com/creationix/nvm)

To use the correct version of Node.js for this application, via nvm:

```bash
cd mmo-cr-authentication-service
nvm use
```

## Local development

### Setup

Install application dependencies:

```bash
npm install
```

### Git hooks

Install git hooks (optional)

```bash
npm run git:hooks
```

### Development

To run the application in `development` mode run:

```bash
npm run dev
```

### Testing

To test the application run:

```bash
npm run test
```

### Production

To mimic the application running in `production` mode locally run:

```bash
npm start
```

### Npm scripts

All available Npm scripts can be seen in [package.json](./package.json).
To view them in your command line run:

```bash
npm run
```

### Update dependencies

To update dependencies use [npm-check-updates](https://github.com/raineorshine/npm-check-updates):

> The following script is a good start. Check out all the options on
> the [npm-check-updates](https://github.com/raineorshine/npm-check-updates)

```bash
ncu --interactive --format group
```

### Formatting

#### Windows prettier issue

If you are having issues with formatting of line breaks on Windows update your global git config by running:

```bash
git config --global core.autocrlf false
```

## API endpoints

| Endpoint          | Description                          |
| :---------------- | :----------------------------------- |
| `GET: /health`    | Health                               |
| `POST: /validate` | Local-dev-only stub token validation |

### `POST /validate` (local-dev-only stub)

This endpoint is a **local-dev-only stub** used to satisfy consumer HTTP clients while real authentication
is not yet implemented. **It is not real authentication** — there is no JWT/OAuth, no persistence and no
permissions management — and it **must not be relied on in any deployed environment**.

It always returns `200` with a fixed identity, regardless of any `Authorization` header supplied (missing,
garbage or a well-formed `Bearer` token all behave the same):

```json
{
  "actorId": "local-stub",
  "permissions": ["reference-data.read", "reference-data.write"]
}
```

## Development helpers

### Proxy

We are using forward-proxy which is set up by default. Services are automatically configured with the proxy environment variables when deployed.

Node.js 24 uses these variables to route outbound HTTP(S) requests through the proxy:

NODE_USE_ENV_PROXY=1
HTTPS_PROXY=...
NO_PROXY=...

No additional proxy configuration is required in the service.

## Docker

Build:

```bash
docker build --no-cache --tag mmo-cr-authentication-service .
```

Run:

```bash
docker run -e PORT=3001 -p 3001:3001 mmo-cr-authentication-service
```

### Docker Compose

A local environment with:

- Floci for AWS services (S3, SQS, SNS etc)
- Redis
- This service.
- A commented out frontend example.

```bash
docker compose up --build -d
```

Mock AWS resources can be created when Floci starts up by editing the scripts in `./compose/floci/start.d/`.

### Dependabot

We have added an example dependabot configuration file to the repository. You can enable it by renaming
the [.github/example.dependabot.yml](.github/example.dependabot.yml) to `.github/dependabot.yml`

### SonarCloud

Instructions for setting up SonarCloud can be found in [sonar-project.properties](./sonar-project.properties)

## Logging

Every JS file logs through `src/common/helpers/logging/trace-log.js` (`logInfo`, `logWarn`, `logDebug`,
`logError`), which writes bracketed messages: `[JOURNEY][REFERENCE][ENTITY][JS_FUNCTION][MESSAGE][extra...]`, for
example:

```js
logDebug({
  journey: 'AUTHENTICATION',
  entity: 'TOKEN-VALIDATION',
  fn: 'validate',
  message: 'SUCCESS',
  data: { statusCode: 200 }
})
// [AUTHENTICATION][TOKEN-VALIDATION][validate][SUCCESS][{"statusCode":200}]
```

Journey, entity and message tokens are free-form literal strings chosen per function (upper-kebab-case
recommended). The `REFERENCE` token is omitted when unknown.

Never log tokens, authorisation codes, secrets, Authorization headers, JWT claims, user ids, emails or request
bodies.

The log structure `[JOURNEY][REFERENCE][ENTITY][JS_FUNCTION]` reaches OpenSearch exactly as written, and everything
after it is masked for personal data first:

- **Structure tokens** must not contain words the CDP log pipeline masks: `user`, `USER`, `username`, `name`, `Name`,
  `NAME` (and surname/firstname/lastname), `address`, `street`, `postcode`, `pass` or `password`. Where a function name
  contains one, log a clear alias instead (for example `credential` for `password`, `account` for `user`).
  `src/common/helpers/logging/log-structure.cdp.test.js` fails the build if a token would be masked.
- **MESSAGE and data** (and `error.message` / `error.stack` in `logError`) have email addresses, UK phone numbers,
  postcodes, National Insurance numbers, bearer tokens/JWTs, URI credentials and MongoDB duplicate-key values masked
  by `pii-mask.js`, then go through the CDP pipeline as they are. CDP may mask further words there; that is expected.

## Licence

THIS INFORMATION IS LICENSED UNDER THE CONDITIONS OF THE OPEN GOVERNMENT LICENCE found at:

<http://www.nationalarchives.gov.uk/doc/open-government-licence/version/3>

The following attribution statement MUST be cited in your products and applications when using this information.

> Contains public sector information licensed under the Open Government license v3

### About the licence

The Open Government Licence (OGL) was developed by the Controller of Her Majesty's Stationery Office (HMSO) to enable
information providers in the public sector to license the use and re-use of their information under a common open
licence.

It is designed to encourage use and re-use of information freely and flexibly, with only a few conditions.
