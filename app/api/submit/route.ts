import {
  saveComplaint,
  isDatabaseConfigured,
} from "@/lib/private";
import {
  nativeForm,
  deploymentOrigin,
  digest,
  protectedFormsReady,
  readObject,
  redis,
  reply,
  secureRequest,
  uuid,
  withinLimit,
} from "../_forms";

type Kind = "partnership" | "contact" | "complaint" | "newsletter";
function ready(kind: string | null) {
  if (
    !protectedFormsReady() ||
    !process.env.RESEND_API_KEY ||
    !process.env.CAHD_MAIL_FROM
  )
    return false;
  return (
    kind === "newsletter" ||
    ((kind === "contact" || kind === "partnership") &&
      !!process.env.CAHD_CONTACT_INBOX) ||
    (kind === "complaint" &&
      !!process.env.CAHD_SAFEGUARDING_INBOX &&
      !!isDatabaseConfigured() &&
      !!process.env.COMPLAINT_PUBLIC_KEY)
  );
}

async function resend(path: string, data: unknown, key?: string) {
  return fetch("https://api.resend.com/" + path, {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + process.env.RESEND_API_KEY,
      "Content-Type": "application/json",
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
  });
}

function confirmationPage(
  ar: boolean,
  state: "prompt" | "done" | "expired" | "retry",
  token: string,
) {
  const messages = {
    prompt: ar
      ? "أكّد رغبتك في تلقي نشرة المنظمة."
      : "Confirm that you want to receive the CAHD newsletter.",
    done: ar
      ? "تم تأكيد اشتراكك. شكراً لك."
      : "Your subscription is confirmed. Thank you.",
    expired: ar
      ? "انتهت صلاحية هذا الرابط. اطلب رابطاً جديداً من الموقع."
      : "This link has expired. Request a fresh link on the website.",
    retry: ar
      ? "تعذّر تأكيد الاشتراك الآن. حاول لاحقاً."
      : "We couldn’t confirm your subscription just now. Please try again later.",
  };
  const button =
    state === "prompt"
      ? '<form method="post" action="?confirm=' +
        token +
        "&amp;lang=" +
        (ar ? "ar" : "en") +
        '"><button>' +
        (ar ? "تأكيد الاشتراك" : "Confirm subscription") +
        "</button></form>"
      : "";
  return new Response(
    '<!doctype html><html lang="' +
      (ar ? "ar" : "en") +
      '" dir="' +
      (ar ? "rtl" : "ltr") +
      '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CAHD</title><style>body{margin:10vh auto;max-width:34rem;padding:2rem;font:1.15rem/1.7 system-ui;color:#112e38}button,a{font:inherit}button{background:#25642e;color:white;border:0;border-radius:.6rem;padding:.65rem 1.2rem;cursor:pointer}a{color:#235f22}</style><main><h1>CAHD</h1><p>' +
      messages[state] +
      "</p>" +
      button +
      '<p><a href="/">' +
      (ar ? "الصفحة الرئيسية" : "Back to CAHD") +
      "</a></p></main></html>",
    {
      status: state === "expired" ? 410 : state === "retry" ? 503 : 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "X-Robots-Tag": "noindex",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
      },
    },
  );
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const token = params.get("confirm");
  if (!token) return reply({ available: ready(params.get("kind")) });
  const ar = params.get("lang") === "ar";
  if (!/^[a-f0-9]{64}$/.test(token)) return confirmationPage(ar, "expired", "");
  return confirmationPage(ar, "prompt", token);
}

async function confirm(req: Request, token: string, ar: boolean) {
  if (
    !/^[a-f0-9]{64}$/.test(token) ||
    req.headers.get("origin") !== deploymentOrigin()
  )
    return confirmationPage(ar, "expired", "");
  if (!ready("newsletter")) return confirmationPage(ar, "retry", "");
  try {
    if (!(await withinLimit(req, "confirm", 25, 600)))
      return confirmationPage(ar, "retry", "");
    const key = "cahd:confirmation:" + token;
    const email = await redis(["GET", key]);
    if (email === "confirmed") return confirmationPage(ar, "done", "");
    if (typeof email !== "string" || !email.includes("@"))
      return confirmationPage(ar, "expired", "");
    const response = await resend("contacts", { email });
    if (!response.ok) return confirmationPage(ar, "retry", "");
    await redis(["SET", key, "confirmed", "EX", 86400]);
    return confirmationPage(ar, "done", "");
  } catch {
    return confirmationPage(ar, "retry", "");
  }
}

export async function POST(req: Request) {
  if (new URL(req.url).searchParams.has("confirm")) return processPost(req);
  const converted = await nativeForm(req, "/api/submit");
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
  const params = new URL(req.url).searchParams;
  if (params.has("confirm"))
    return confirm(
      req,
      params.get("confirm") || "",
      params.get("lang") === "ar",
    );
  if (!protectedFormsReady()) return reply({ error: "unavailable" }, 503);
  if (!secureRequest(req)) return reply({ error: "invalid" }, 403);
  try {
    const data = await readObject(req);
    if (
      !data ||
      data.website ||
      !uuid(data.requestId) ||
      !["partnership", "contact", "newsletter", "complaint"].includes(
        String(data.kind),
      )
    )
      return reply({ error: "invalid" }, 400);
    const kind = data.kind as Kind;
    if (!ready(kind)) return reply({ error: "unavailable" }, 503);
    const email =
      typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const message = typeof data.message === "string" ? data.message.trim() : "";
    if (
      ((kind !== "complaint" || email) &&
        (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
          email.length > 254)) ||
      name.length > 100 ||
      ((kind === "contact" || kind === "partnership") && !name) ||
      (kind !== "newsletter" && (!message || message.length > 4000)) ||
      (kind === "newsletter" && data.consent !== true)
    )
      return reply({ error: "invalid" }, 400);
    if (!(await withinLimit(req, kind, 6, 600)))
      return reply({ error: "limited" }, 429);

    const ar = data.lang === "ar";
    let reference: string | undefined;
    let to: string, subject: string, text: string;
    if (kind === "newsletter") {
      const token = await digest(
        process.env.RESEND_API_KEY + ":" + data.requestId + ":" + email,
      );
      await redis([
        "SET",
        "cahd:confirmation:" + token,
        email,
        "EX",
        86400,
        "NX",
      ]);
      const link =
        deploymentOrigin() +
        "/api/submit?confirm=" +
        token +
        "&lang=" +
        (ar ? "ar" : "en");
      to = email;
      subject = ar
        ? "تأكيد اشتراكك في نشرة CAHD"
        : "Confirm your CAHD newsletter subscription";
      text =
        (ar
          ? "لتأكيد اشتراكك، افتح الرابط خلال ٢٤ ساعة. إذا لم تطلب ذلك، تجاهل الرسالة."
          : "Open this link within 24 hours to confirm your subscription. If you didn’t request it, you can ignore this message.") +
        "\n\n" +
        link;
    } else {
      to =
        kind === "complaint"
          ? process.env.CAHD_SAFEGUARDING_INBOX!
          : process.env.CAHD_CONTACT_INBOX!;
      subject =
        kind === "complaint"
          ? "CAHD confidential feedback"
          : "CAHD website enquiry";
      if (kind === "complaint") {
        reference = await saveComplaint(data.requestId, {
          name,
          email,
          message,
        });
        text =
          "A report is available for restricted review. Reference " + reference;
      } else {
        if (kind === "partnership") subject = "CAHD partnership enquiry";
        text = [name, email, message].filter(Boolean).join("\n\n");
      }
    }
    const result = await resend(
      "emails",
      {
        from: process.env.CAHD_MAIL_FROM,
        to: [to],
        subject,
        text,
        ...(email && kind !== "newsletter" && kind !== "complaint"
          ? { reply_to: email }
          : {}),
      },
      "cahd-" + kind + "-" + data.requestId,
    ).catch(() => null);
    if (reference && !result?.ok)
      console.error(
        "Safeguarding notification failed. Check the restricted queue.",
      );
    return result?.ok || reference
      ? reply({ ok: true, reference })
      : reply({ error: "unavailable" }, 503);
  } catch {
    return reply({ error: "unavailable" }, 503);
  }
}
