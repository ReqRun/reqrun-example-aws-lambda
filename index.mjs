import crypto from "node:crypto";

function getReqRunBaseUrl() {
  return (process.env.REQRUN_BASE_URL || "https://api.reqrun.com").trim();
}

function getReqRunApiKey() {
  const apiKey = (process.env.REQRUN_API_KEY || "").trim();

  if (!apiKey) {
    throw new Error("Missing REQRUN_API_KEY. Copy .env.example to .env and add your project key.");
  }

  return apiKey;
}

export async function handler(event = {}) {
  try {
    const body = JSON.parse(event.body || "{}");
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt) {
      return {
        statusCode: 400,
        headers: { "content-type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          error: {
            message: "prompt is required",
            type: "invalid_request",
            code: "missing_prompt",
          },
        }),
      };
    }

    const response = await fetch(`${getReqRunBaseUrl()}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getReqRunApiKey()}`,
      },
      body: JSON.stringify({
        model: body.model || "gpt-5-nano",
        messages: [{ role: "user", content: prompt }],
        wait: body.wait === true,
        idempotency_key: body.idempotencyKey || `lambda-${crypto.randomUUID()}`,
      }),
    });

    return {
      statusCode: response.status,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: await response.text(),
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        error: {
          message: error instanceof Error ? error.message : "Unknown error",
          type: "server_error",
          code: "lambda_failed",
        },
      }),
    };
  }
}
