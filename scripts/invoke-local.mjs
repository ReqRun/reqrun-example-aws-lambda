import { handler } from "../index.mjs";

const response = await handler({
  body: JSON.stringify({
    prompt: "Explain why Lambda should not own model retry logic.",
    idempotencyKey: "lambda-demo-001",
    wait: false,
  }),
});

console.log(response);
