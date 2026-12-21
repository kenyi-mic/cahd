import {
  db,
  isDatabaseConfigured,
  saveComplaint,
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

// ============================================================
// CONFIGURATION
// ============================================================

export const runtime = "nodejs";

type Kind =
  | "partnership"
  | "contact"
  | "complaint"
  | "newsletter";

type ConfirmationState =
  | "prompt"
  | "done"
  | "expired"
  | "retry";

const CONFIRMATION_EXPIRY = 86400;
const RESEND_TIMEOUT = 10000;

const ALLOWED_FORMS: Kind[] = [
  "partnership",
  "contact",
  "complaint",
  "newsletter",
];

// ============================================================
// CHECK SERVICE AVAILABILITY
// ============================================================

function ready(kind: string | null): boolean {
  if (
    !protectedFormsReady() ||
    !process.env.RESEND_API_KEY ||
    !process.env.CAHD_MAIL_FROM
  ) {
    return false;
  }

  switch (kind) {
    case "newsletter":
      return isDatabaseConfigured();

    case "contact":
    case "partnership":
      return Boolean(process.env.CAHD_CONTACT_INBOX);

    case "complaint":
      return Boolean(
        process.env.CAHD_SAFEGUARDING_INBOX &&
          process.env.COMPLAINT_PUBLIC_KEY &&
          isDatabaseConfigured(),
      );

    default:
      return false;
  }
}

// ============================================================
// SERVER ERROR LOGGING
// ============================================================

function logError(context: string, error: unknown) {
  const code =
    error &&
    typeof error === "object" &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "UNKNOWN_ERROR";

  console.error(`[CAHD] ${context}`, {
    code,
    type: error instanceof Error ? error.name : "Unknown",
  });
}

// ============================================================
// RESEND EMAIL SERVICE
// ============================================================

async function resend(
  path: string,
  data: unknown,
  key?: string,
) {
  const response = await fetch(
    `https://api.resend.com/${path}`,
    {
      method: "POST",
      cache: "no-store",

      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",

        ...(key
          ? {
              "Idempotency-Key": key,
            }
          : {}),
      },

      body: JSON.stringify(data),

      signal: AbortSignal.timeout(RESEND_TIMEOUT),
    },
  );

  if (!response.ok) {
    console.error("[CAHD] Resend request failed", {
      endpoint: path,
      status: response.status,
    });
  }

  return response;
}

// ============================================================
// SAVE NEWSLETTER SUBSCRIBER IN AIVEN MYSQL
// ============================================================

async function saveNewsletterSubscriber(email: string) {
  try {
    await db().execute(
      `
        INSERT INTO newsletter_subscribers (
          email,
          requested_at
        )
        VALUES (?, CURRENT_TIMESTAMP)

        ON DUPLICATE KEY UPDATE
          requested_at = CURRENT_TIMESTAMP
      `,
      [email],
    );

    console.log(
      "[CAHD] Newsletter subscription request saved.",
    );
  } catch (error) {
    logError(
      "Failed to save newsletter subscriber",
      error,
    );

    throw error;
  }
}

// ============================================================
// CONFIRM NEWSLETTER SUBSCRIBER IN AIVEN MYSQL
// ============================================================

async function confirmNewsletterSubscriber(
  email: string,
) {
  try {
    await db().execute(
      `
        INSERT INTO newsletter_subscribers (
          email,
          requested_at,
          confirmed_at
        )

        VALUES (
          ?,
          CURRENT_TIMESTAMP,
          CURRENT_TIMESTAMP
        )

        ON DUPLICATE KEY UPDATE
          confirmed_at = COALESCE(
            confirmed_at,
            CURRENT_TIMESTAMP
          )
      `,
      [email],
    );

    console.log(
      "[CAHD] Newsletter subscription confirmed.",
    );
  } catch (error) {
    logError(
      "Failed to confirm newsletter subscriber",
      error,
    );

    throw error;
  }
}

// ============================================================
// NEWSLETTER CONFIRMATION PAGE
// ============================================================

function confirmationPage(
  ar: boolean,
  state: ConfirmationState,
  token: string,
) {
  const messages = {
    prompt: ar
      ? "أكّد رغبتك في تلقي نشرة المنظمة."
      : "Confirm that you want to receive the CAHD newsletter.",

    done: ar
      ? "تم تأكيد اشتراكك. شكراً لك."
      : "Your subscription is confirmed. Thank you for joining the CAHD community.",

    expired: ar
      ? "انتهت صلاحية هذا الرابط. اطلب رابطاً جديداً من الموقع."
      : "This confirmation link has expired or is invalid. Please request a new link.",

    retry: ar
      ? "تعذّر تأكيد الاشتراك الآن. حاول لاحقاً."
      : "We could not confirm your subscription at this time. Please try again later.",
  };

  const titles = {
    prompt: ar
      ? "تأكيد الاشتراك"
      : "Confirm your subscription",

    done: ar
      ? "تم تأكيد الاشتراك"
      : "Subscription confirmed",

    expired: ar
      ? "انتهت صلاحية الرابط"
      : "Invalid or expired link",

    retry: ar
      ? "حاول مرة أخرى"
      : "Please try again",
  };

  const language = ar ? "ar" : "en";

  const direction = ar ? "rtl" : "ltr";

  const button =
    state === "prompt"
      ? `
        <form
          method="post"
          action="?confirm=${token}&amp;lang=${language}"
        >
          <button type="submit">
            ${
              ar
                ? "تأكيد الاشتراك"
                : "Confirm subscription"
            }
          </button>
        </form>
      `
      : "";

  const html = `
    <!DOCTYPE html>

    <html lang="${language}" dir="${direction}">

      <head>

        <meta charset="UTF-8" />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />

        <title>
          ${titles[state]} | CAHD
        </title>

        <style>

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            padding: 24px;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f3f6f5;
            color: #102943;
            font-family: Arial, sans-serif;
          }

          .container {
            width: 100%;
            max-width: 520px;
            background: #ffffff;
            padding: 42px 32px;
            border-radius: 22px;
            border-top: 5px solid #237744;
            box-shadow: 0 12px 45px rgba(0,0,0,.08);
            text-align: center;
          }

          .brand {
            font-size: 34px;
            font-weight: 800;
            color: #237744;
            letter-spacing: -1px;
            margin-bottom: 24px;
          }

          .brand span {
            color: #ed991e;
          }

          h1 {
            font-size: 26px;
            line-height: 1.3;
            margin: 0 0 16px;
          }

          p {
            font-size: 16px;
            line-height: 1.7;
            color: #52615f;
          }

          button {
            width: 100%;
            background: #237744;
            border: none;
            border-radius: 10px;
            color: white;
            padding: 15px 24px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            margin-top: 12px;
          }

          button:hover {
            background: #185c33;
          }

          a {
            color: #237744;
            font-weight: 600;
            text-decoration: none;
          }

          a:hover {
            text-decoration: underline;
          }

          .footer {
            margin-top: 28px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 13px;
          }

          @media (prefers-color-scheme: dark) {
            body {
              background: #081827;
              color: #ffffff;
            }

            .container {
              background: #102943;
            }

            p {
              color: #d1d5db;
            }

            a, .brand {
              color: #72d991;
            }

            .footer {
              border-color: #334155;
            }
          }

        </style>

      </head>

      <body>

        <main class="container">

          <div class="brand">
            CA<span>H</span>D
          </div>

          <h1>${titles[state]}</h1>

          <p>${messages[state]}</p>

          ${button}

          <p>
            <a href="/en">
              ${
                ar
                  ? "الصفحة الرئيسية"
                  : "Back to CAHD"
              }
            </a>
          </p>

          <div class="footer">
            © ${new Date().getFullYear()} CAHD
            · South Sudan
          </div>

        </main>

      </body>

    </html>
  `;

  return new Response(html, {
    status:
      state === "expired"
        ? 410
        : state === "retry"
          ? 503
          : 200,

    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "strict-origin",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",

      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
    },
  });
}

// ============================================================
// GET REQUEST
// CHECK FORM AVAILABILITY OR DISPLAY CONFIRMATION PAGE
// ============================================================

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;

  const token = params.get("confirm");

  if (!token) {
    return reply({
      available: ready(params.get("kind")),
    });
  }

  const ar = params.get("lang") === "ar";

  if (!/^[a-f0-9]{64}$/.test(token)) {
    return confirmationPage(ar, "expired", "");
  }

  return confirmationPage(ar, "prompt", token);
}

// ============================================================
// PROCESS NEWSLETTER EMAIL CONFIRMATION
// ============================================================

async function confirm(
  req: Request,
  token: string,
  ar: boolean,
) {
  // Validate token and request origin.

  if (
    !/^[a-f0-9]{64}$/.test(token) ||
    req.headers.get("origin") !== deploymentOrigin()
  ) {
    return confirmationPage(ar, "expired", "");
  }

  // Check required services.

  if (!ready("newsletter")) {
    return confirmationPage(ar, "retry", "");
  }

  try {
    // Prevent excessive confirmation attempts.

    if (!(await withinLimit(req, "confirm", 25, 600))) {
      return confirmationPage(ar, "retry", "");
    }

    const key = `cahd:confirmation:${token}`;

    // Retrieve email from Upstash Redis.

    const email = await redis(["GET", key]);

    // Already confirmed.

    if (email === "confirmed") {
      return confirmationPage(ar, "done", "");
    }

    // Invalid or expired confirmation.

    if (
      typeof email !== "string" ||
      !email.includes("@")
    ) {
      return confirmationPage(ar, "expired", "");
    }

    // Register the subscriber with Resend.

    const response = await resend("contacts", {
      email,
    });

    if (!response.ok) {
      return confirmationPage(ar, "retry", "");
    }

    // Mark subscriber as confirmed in Aiven MySQL.

    await confirmNewsletterSubscriber(email);

    // Mark token as completed in Redis.

    await redis([
      "SET",
      key,
      "confirmed",
      "EX",
      CONFIRMATION_EXPIRY,
    ]);

    return confirmationPage(ar, "done", "");
  } catch (error) {
    logError(
      "Newsletter confirmation failed",
      error,
    );

    return confirmationPage(ar, "retry", "");
  }
}

// ============================================================
// POST REQUEST
// ============================================================

export async function POST(req: Request) {
  const params = new URL(req.url).searchParams;

  // Handle newsletter confirmation.

  if (params.has("confirm")) {
    return processPost(req);
  }

  // Support native HTML form submissions.

  const converted = await nativeForm(
    req,
    "/api/submit",
  );

  if (!converted) {
    return processPost(req);
  }

  if (converted instanceof Response) {
    return converted;
  }

  const result = await processPost(converted);

  const data = await result.json();

  if (data.url) {
    return Response.redirect(data.url, 303);
  }

  return new Response(
    result.ok
      ? "Submitted successfully. " +
          (data.reference || "")
      : "Unable to submit. Check your information or try again later.",
    {
      status: result.status,

      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/plain; charset=utf-8",
      },
    },
  );
}

// ============================================================
// PROCESS FORM SUBMISSIONS
// ============================================================

async function processPost(req: Request) {
  const params = new URL(req.url).searchParams;

  // ==========================================================
  // HANDLE NEWSLETTER CONFIRMATION
  // ==========================================================

  if (params.has("confirm")) {
    return confirm(
      req,
      params.get("confirm") || "",
      params.get("lang") === "ar",
    );
  }

  // ==========================================================
  // CHECK SECURITY CONFIGURATION
  // ==========================================================

  if (!protectedFormsReady()) {
    return reply(
      { error: "unavailable" },
      503,
    );
  }

  if (!secureRequest(req)) {
    return reply(
      { error: "invalid" },
      403,
    );
  }

  try {
    // ========================================================
    // READ REQUEST BODY
    // ========================================================

    const data = await readObject(req);

    if (
      !data ||
      data.website ||
      !uuid(data.requestId) ||
      typeof data.kind !== "string" ||
      !ALLOWED_FORMS.includes(data.kind as Kind)
    ) {
      return reply(
        { error: "invalid" },
        400,
      );
    }

    const kind = data.kind as Kind;

    // ========================================================
    // VERIFY SERVICE AVAILABILITY
    // ========================================================

    if (!ready(kind)) {
      return reply(
        { error: "unavailable" },
        503,
      );
    }

    // ========================================================
    // SANITIZE FORM INPUT
    // ========================================================

    const email =
      typeof data.email === "string"
        ? data.email.trim().toLowerCase()
        : "";

    const name =
      typeof data.name === "string"
        ? data.name.trim()
        : "";

    const message =
      typeof data.message === "string"
        ? data.message.trim()
        : "";

    // ========================================================
    // VALIDATE FORM INPUT
    // ========================================================

    const emailPattern =
      /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

    if (
      ((kind !== "complaint" || email) &&
        (!emailPattern.test(email) ||
          email.length > 254)) ||

      name.length > 100 ||

      ((kind === "contact" ||
        kind === "partnership") &&
        !name) ||

      (kind !== "newsletter" &&
        (!message || message.length > 4000)) ||

      (kind === "newsletter" &&
        data.consent !== true)
    ) {
      return reply(
        { error: "invalid" },
        400,
      );
    }

    // ========================================================
    // RATE LIMITING
    // SIX REQUESTS PER TEN MINUTES
    // ========================================================

    if (!(await withinLimit(req, kind, 6, 600))) {
      return reply(
        { error: "limited" },
        429,
      );
    }

    // ========================================================
    // PREPARE EMAIL
    // ========================================================

    const ar = data.lang === "ar";

    let reference: string | undefined;

    let to: string;
    let subject: string;
    let text: string;

    // ========================================================
    // NEWSLETTER SUBSCRIPTION
    // ========================================================

    if (kind === "newsletter") {
      // STEP 1
      // Save email immediately to Aiven MySQL.

      await saveNewsletterSubscriber(email);

      // STEP 2
      // Generate a confirmation token.

      const token = await digest(
        process.env.RESEND_API_KEY +
          ":" +
          data.requestId +
          ":" +
          email,
      );

      // STEP 3
      // Store confirmation token for 24 hours.

      await redis([
        "SET",
        `cahd:confirmation:${token}`,
        email,
        "EX",
        CONFIRMATION_EXPIRY,
        "NX",
      ]);

      // STEP 4
      // Generate confirmation link.

      const link =
        deploymentOrigin() +
        "/api/submit?confirm=" +
        token +
        "&lang=" +
        (ar ? "ar" : "en");

      // STEP 5
      // Prepare confirmation email.

      to = email;

      subject = ar
        ? "تأكيد اشتراكك في نشرة CAHD"
        : "Confirm your CAHD newsletter subscription";

      text = ar
        ? [
            "مرحباً،",
            "شكراً لاشتراكك في نشرة CAHD.",
            "يرجى فتح الرابط التالي لتأكيد اشتراكك:",
            link,
            "هذا الرابط صالح لمدة ٢٤ ساعة.",
            "إذا لم تطلب الاشتراك، فتجاهل هذه الرسالة.",
            "CAHD",
          ].join("\n\n")
        : [
            "Hello,",

            "Thank you for subscribing to the Community Action for Health & Development (CAHD) newsletter.",

            "Please confirm your subscription using the following link:",

            link,

            "This confirmation link is valid for 24 hours.",

            "If you did not request this subscription, please ignore this email.",

            "Kind regards,",

            "Community Action for Health & Development (CAHD)",

            "Together for Health, Dignity and Development.",

            "Juba, South Sudan",

            "https://www.infocahd.org",
          ].join("\n\n");
    }

    // ========================================================
    // SAFEGUARDING AND COMPLAINTS
    // ========================================================

    else if (kind === "complaint") {
      // Save encrypted complaint in Aiven MySQL.

      reference = await saveComplaint(
        data.requestId,
        {
          name,
          email,
          message,
        },
      );

      to = process.env.CAHD_SAFEGUARDING_INBOX!;

      subject = "CAHD confidential feedback";

      // Do not include confidential complaint details
      // in notification emails.

      text = [
        "A new confidential safeguarding report has been received.",

        `Reference: ${reference}`,

        "The report is available for restricted review.",
      ].join("\n\n");
    }

    // ========================================================
    // PARTNERSHIP ENQUIRIES
    // ========================================================

    else if (kind === "partnership") {
      to = process.env.CAHD_CONTACT_INBOX!;

      subject = "CAHD partnership enquiry";

      text = [
        "New partnership enquiry",

        `Name: ${name}`,

        `Email: ${email}`,

        `Message:\n${message}`,
      ].join("\n\n");
    }

    // ========================================================
    // CONTACT FORM
    // ========================================================

    else {
      to = process.env.CAHD_CONTACT_INBOX!;

      subject = "CAHD website enquiry";

      text = [
        "New website enquiry",

        `Name: ${name}`,

        `Email: ${email}`,

        `Message:\n${message}`,
      ].join("\n\n");
    }

    // ========================================================
    // SEND EMAIL THROUGH RESEND
    // ========================================================

    const result = await resend(
      "emails",
      {
        from: process.env.CAHD_MAIL_FROM,

        to: [to],

        subject,

        text,

        ...(email &&
        kind !== "newsletter" &&
        kind !== "complaint"
          ? {
              reply_to: email,
            }
          : {}),
      },

      `cahd-${kind}-${data.requestId}`,
    ).catch((error) => {
      logError("Email delivery failed", error);

      return null;
    });

    // ========================================================
    // HANDLE SAFEGUARDING NOTIFICATION FAILURE
    // ========================================================

    if (reference && !result?.ok) {
      console.error(
        "[CAHD] Safeguarding notification failed. Check the restricted queue.",
      );
    }

    // ========================================================
    // SUCCESS RESPONSE
    // ========================================================

    if (result?.ok || reference) {
      return reply({
        ok: true,
        reference,
      });
    }

    // ========================================================
    // EMAIL SERVICE FAILURE
    // ========================================================

    return reply(
      { error: "unavailable" },
      503,
    );
  } catch (error) {
    logError("Form submission failed", error);

    return reply(
      { error: "unavailable" },
      503,
    );
  }
}