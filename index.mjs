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

function getReqRunSigningSecret() {
  const signingSecret = (process.env.REQRUN_SIGNING_SECRET || "").trim();

  if (!signingSecret) {
    throw new Error("Missing REQRUN_SIGNING_SECRET. Copy .env.example to .env and add the signing secret shown when you created the key.");
  }

  return signingSecret;
}

function getSignedReqRunHeaders(path, method, bodyString = "") {
  const timestamp = new Date().toISOString();
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const bodyHash = crypto.createHash("sha256").update(bodyString).digest("hex");
  const signaturePayload = [method, path, timestamp, nonce, bodyHash].join("\n");
  const signature = crypto.createHmac("sha256", getReqRunSigningSecret()).update(signaturePayload).digest("hex");

  return {
    Authorization: `Bearer ${getReqRunApiKey()}`,
    "X-ReqRun-Timestamp": timestamp,
    "X-ReqRun-Nonce": nonce,
    "X-ReqRun-Signature": `v1=${signature}`,
  };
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

    const path = "/v1/chat/completions";
    const reqRunBody = {
      model: body.model || "gpt-5-nano",
      messages: [{ role: "user", content: prompt }],
      wait: body.wait === true,
      idempotency_key: body.idempotencyKey || `lambda-${crypto.randomUUID()}`,
    };
    const bodyString = JSON.stringify(reqRunBody);

    const response = await fetch(`${getReqRunBaseUrl()}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getSignedReqRunHeaders(path, "POST", bodyString),
      },
      body: bodyString,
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
