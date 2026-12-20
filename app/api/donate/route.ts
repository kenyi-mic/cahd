import {
  nativeForm,
  deploymentOrigin,
  protectedFormsReady,
  readObject,
  reply,
  secureRequest,
  uuid,
  withinLimit,
} from "../_forms";
import { isDatabaseConfigured } from "@/lib/private";

function ready() {
  return Boolean(
    protectedFormsReady() &&
    process.env.STRIPE_SECRET_KEY &&
    process.env.STRIPE_WEBHOOK_SECRET &&
    isDatabaseConfigured()
  );
}

function stripe(path: string, init?: RequestInit) {
  return fetch("https://api.stripe.com/v1" + path, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: "Bearer " + process.env.STRIPE_SECRET_KEY,
      ...init?.headers,
    },
  });
}

export async function GET(req: Request) {
  const session = new URL(req.url).searchParams.get("session_id");
  if (!session) return reply({ available: ready() });
  if (!ready()) return reply({ error: "unavailable" }, 503);
  if (!/^cs_(test|live)_[a-zA-Z0-9]{12,200}$/.test(session))
    return reply({ error: "invalid" }, 400);
  try {
    if (!(await withinLimit(req, "payment-status", 30, 600)))
      return reply({ error: "limited" }, 429);
    const res = await stripe("/checkout/sessions/" + session);
    if (!res.ok) return reply({ error: "unverified" }, 400);
    const data = await res.json();
    return reply({
      paid:
        data.metadata?.source === "cahd-donation" &&
        data.payment_status === "paid",
    });
  } catch {
    return reply({ error: "unavailable" }, 503);
  }
}

export async function POST(req: Request) {
  const converted = await nativeForm(req, "/api/donate");
  if (!converted) return processPost(req);
  if (converted instanceof Response) return converted;
  const result = await processPost(converted);
  const data = await result.json();
  if (data.url) return Response.redirect(data.url, 303);
  return new Response(
    result.ok
      ? "Submitted · تم الإرسال " + (data.reference || "")
      : "Unable to submit. Check your information or retry later. · تعذّر الإرسال",
    {
      status: result.status,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/plain;charset=utf-8",
      },
    },
  );
}
async function processPost(req: Request) {
  if (!ready()) return reply({ error: "unavailable" }, 503);
  if (!secureRequest(req)) return reply({ error: "invalid" }, 403);
  try {
    const data = await readObject(req);
    if (
      !data ||
      data.website ||
      !uuid(data.requestId) ||
      typeof data.amount !== "string" ||
      !/^\d{1,5}(\.\d{1,2})?$/.test(data.amount)
    )
      return reply({ error: "invalid" }, 400);
    const [whole, fraction = ""] = data.amount.split(".");
    const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    if (cents < 100 || cents > 1000000) return reply({ error: "invalid" }, 400);
    if (!(await withinLimit(req, "checkout", 10, 600)))
      return reply({ error: "limited" }, 429);

    const lang = data.lang === "ar" ? "ar" : "en";
    const returnPath = deploymentOrigin() + "/" + lang + "/donate";
    const body = new URLSearchParams({
      mode: "payment",
      "allowed_payment_method_types[0]": "card",
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][product_data][name]": "Donation to CAHD",
      "line_items[0][price_data][unit_amount]": String(cents),
      "metadata[source]": "cahd-donation",
      "payment_intent_data[metadata][source]": "cahd-donation",
      locale: lang === "ar" ? "auto" : "en",
      success_url:
        returnPath + "?checkout=returned&session_id={CHECKOUT_SESSION_ID}",
      cancel_url: returnPath + "?checkout=canceled",
    });
    const res = await stripe("/checkout/sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": "cahd-" + data.requestId,
      },
      body,
    });
    if (!res.ok) return reply({ error: "unavailable" }, 503);
    const result = await res.json();
    if (
      typeof result.url !== "string" ||
      new URL(result.url).origin !== "https://checkout.stripe.com"
    )
      return reply({ error: "unavailable" }, 503);
    return reply({ url: result.url });
  } catch {
    return reply({ error: "unavailable" }, 503);
  }
}
