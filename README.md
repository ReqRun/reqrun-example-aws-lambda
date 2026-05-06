# ReqRun with AWS Lambda

Runnable AWS Lambda example that accepts an event, forwards the OpenAI-compatible request to ReqRun, and returns the async response or completed result.

## What this repo shows

- a minimal Lambda handler in `index.mjs`
- server-side use of your ReqRun project API key
- durable request ids instead of retrying model calls inside Lambda

## Prerequisites

- Node.js 20+
- a ReqRun project API key and signing secret from [https://app.reqrun.com](https://app.reqrun.com)

## Setup

1. Copy the env template:

```bash
cp .env.example .env
```

2. Fill in:

```env
REQRUN_API_KEY=REQRUN_LIVE_YOUR_PROJECT_KEY_HERE
REQRUN_SIGNING_SECRET=REQRUN_SIGNING_SECRET_HERE
REQRUN_BASE_URL=https://api.reqrun.com
```

3. Run the local invocation script:

```bash
npm run invoke
```

## Real Lambda shape

Exported handler:

```text
index.handler
```

You can deploy this file into a normal Node.js 20 Lambda and pass JSON input with:

- `prompt`
- `idempotencyKey`
- `wait`

Hosted ReqRun keys use signed requests. Copy the signing secret when the key is created because it is only shown once.
