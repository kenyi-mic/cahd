export const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });

export function deploymentOrigin() {
  try {
    const url = new URL(process.env.CAHD_SITE_URL || "");
    return url.protocol === "https:" ||
      (url.protocol === "http:" && url.hostname === "localhost")
      ? url.origin
      : "";
  } catch {
    return "";
  }
}

export function protectedFormsReady() {
  return Boolean(
    deploymentOrigin() &&
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

export async function redis(command: (string | number)[]) {
  const response = await fetch(process.env.UPSTASH_REDIS_REST_URL!, {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + process.env.UPSTASH_REDIS_REST_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Service unavailable");
  const { result, error } = await response.json();
  if (error) throw new Error("Service unavailable");
  return result as unknown;
}

export function secureRequest(req: Request) {
  return (
    req.headers.get("origin") === deploymentOrigin() &&
    req.headers.get("content-type")?.split(";")[0].trim() === "application/json"
  );
}

export async function readObject(
  req: Request,
): Promise<Record<string, unknown> | null> {
  const reader = req.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 24000) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
  try {
    const obj = JSON.parse(body + decoder.decode());
    return typeof obj === "object" && obj !== null && !Array.isArray(obj)
      ? obj
      : null;
  } catch {
    return null;
  }
}

export async function digest(value: string) {
  const buffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(buffer), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}

export async function withinLimit(
  req: Request,
  purpose: string,
  max: number,
  seconds: number,
) {
  // Enable only an ingress-overwritten address header. Otherwise share one conservative quota.
  const header = process.env.CAHD_TRUSTED_IP_HEADER;
  const address = header ? (req.headers.get(header) || "").slice(0, 200) : "";
  const identity = await digest(
    process.env.UPSTASH_REDIS_REST_TOKEN + "|" + address,
  );
  const key = "cahd:limit:" + purpose + ":" + identity;
  const script =
    "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n";
  const count = await redis(["EVAL", script, 1, key, seconds]);
  return typeof count === "number" && count <= max;
}

export const uuid = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
    value,
  );

export async function nativeForm(req: Request, endpoint: string) {
  if (
    req.headers.get("content-type")?.split(";")[0] !==
    "application/x-www-form-urlencoded"
  )
    return null;
  if (
    req.headers.get("origin") !== deploymentOrigin() ||
    Number(req.headers.get("content-length") || Infinity) > 60000
  )
    return reply({ error: "invalid" }, 403);
  const fields = await req.formData();
  const data = {
    ...Object.fromEntries(fields),
    consent: fields.has("consent"),
    requestId: crypto.randomUUID(),
  };
  return new Request(new URL(endpoint, req.url), {
    method: "POST",
    headers: {
      ...Object.fromEntries(req.headers),
      "content-type": "application/json",
    },
    body: JSON.stringify(data),
  });
}
