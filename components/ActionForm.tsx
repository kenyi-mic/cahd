"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./ActionForm.module.css";

type Kind = "partnership" | "donate" | "contact" | "complaint" | "newsletter";
export type ActionFormProps = { kind: Kind; lang?: "en" | "ar" };

const PRESETS = [10, 25, 50, 100] as const;

export default function ActionForm({ kind, lang = "en" }: ActionFormProps) {
  const ar = lang === "ar";
  const t = (en: string, arabic: string) => (ar ? arabic : en);

  const [available, setAvailable] = useState<boolean>(true);
  const [submission, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [amount, setAmount] = useState("25");
  const [fieldError, setFieldError] = useState<string>("");
  const id = useId();
  const last = useRef({ payload: "", id: "" });
  const endpoint = kind === "donate" ? "/api/donate" : "/api/submit";

  const params = useSearchParams();
  const checkout = params.get("checkout"),
    session = params.get("session_id");
  const [verification, verify] = useState<{ session: string; paid: boolean }>();
  const status =
    submission ||
    (kind !== "donate"
      ? ""
      : checkout === "canceled"
        ? "canceled"
        : checkout === "returned" && session
          ? verification?.session === session
            ? verification.paid
              ? "paid"
              : "unverified"
            : "checking"
          : "");
  const [reference, setReference] = useState("");
  const [retry, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(8000),
    ]);
    fetch(endpoint + "?kind=" + kind, { signal, cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!signal.aborted) setAvailable(data.available !== false);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [kind, endpoint, retry]);
  useEffect(() => {
    if (kind !== "donate") return;

    if (checkout !== "returned" || !session) return;
    const controller = new AbortController();

    fetch(endpoint + "?session_id=" + encodeURIComponent(session), {
      cache: "no-store",
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
    })
      .then((r) => r.json())
      .then((d) => {
        if (!controller.signal.aborted)
          verify({ session, paid: d.paid === true });
      })
      .catch(() => {
        if (!controller.signal.aborted) verify({ session, paid: false });
      });
    return () => controller.abort();
  }, [checkout, session, kind, endpoint]);

  const amountIsPreset = PRESETS.some((n) => String(n) === amount);

  const labels: Record<Kind, string> = {
    donate: t("Continue to Stripe", "المتابعة إلى Stripe"),
    partnership: t("Send enquiry", "إرسال طلب"),
    contact: t("Send message", "إرسال الرسالة"),
    complaint: t("Submit feedback", "إرسال الملاحظات"),
    newsletter: t("Subscribe", "اشترك"),
  };

  const messages: Record<string, string> = {
    checking: t("Verifying payment…", "جار التحقق…"),
    paid: t(
      "Thank you. Stripe confirmed your donation.",
      "شكراً لك. أكّدت Stripe استلام تبرعك.",
    ),
    unverified: t(
      "We could not confirm payment. Check your Stripe receipt before trying again.",
      "تعذّر تأكيد الدفع. تحقّق من إيصال Stripe قبل المحاولة مجدداً.",
    ),
    canceled: t(
      "Checkout was canceled. You can choose another amount below.",
      "تم إلغاء الدفع. يمكنك اختيار مبلغ آخر أدناه.",
    ),
    sent:
      kind === "newsletter"
        ? t(
            "Check your inbox for a confirmation link.",
            "تحقّق من صندوق بريدك للحصول على رابط التأكيد.",
          )
        : t(
            "Thank you. Your message was submitted.",
            "شكراً لك. تم إرسال رسالتك.",
          ),
    limited: t(
      "There have been several attempts. Please try again in ten minutes.",
      "تعددت المحاولات. يرجى المحاولة بعد عشر دقائق.",
    ),
    invalid: t(
      "Please check the fields and try again.",
      "يرجى التحقق من الحقول والمحاولة مجدداً.",
    ),
    unavailable: t(
      "The service is temporarily unavailable. Please try again later.",
      "الخدمة غير متاحة حالياً. يرجى المحاولة لاحقاً.",
    ),
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!available || busy) return;

    if (kind === "donate") {
      const num = Number(amount);
      if (
        !/^\d{1,5}(\.\d{1,2})?$/.test(amount) ||
        !Number.isFinite(num) ||
        num < 1 ||
        num > 10000
      ) {
        setFieldError(
          t(
            "Please enter an amount between $1 and $10,000.",
            "يرجى إدخال مبلغ بين 1 و10,000 دولار.",
          ),
        );
        return;
      }
    }
    setFieldError("");

    const form = event.currentTarget;
    const fields = new FormData(form);
    const data = {
      ...Object.fromEntries(fields.entries()),
      kind,
      lang,
      ...(kind === "donate" ? { amount } : {}),
      consent: fields.has("consent"),
    };

    const payload = JSON.stringify(data);
    if (last.current.payload !== payload) {
      last.current = { payload, id: crypto.randomUUID() };
    }

    setBusy(true);
    setStatus("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        signal: AbortSignal.timeout(30000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, requestId: last.current.id }),
      });
      const result = await response.json();

      if (!response.ok) {
        setStatus(
          ["limited", "invalid"].includes(result.error)
            ? result.error
            : "unavailable",
        );
        return;
      }

      if (kind === "donate") {
        if (
          typeof result.url !== "string" ||
          new URL(result.url).origin !== "https://checkout.stripe.com"
        ) {
          throw new Error("Unexpected checkout URL");
        }
        window.location.assign(result.url);
      } else {
        setReference(result.reference || "");
        form.reset();
        last.current = { payload: "", id: "" };
        setStatus("sent");
      }
    } catch {
      setStatus("unavailable");
    } finally {
      setBusy(false);
    }
  }

  const offline =
    kind === "donate"
      ? t(
          "Card donations are currently unavailable.",
          "التبرع بالبطاقة غير متاح حالياً.",
        )
      : kind === "complaint"
        ? t(
            "The online feedback form is currently unavailable.",
            "نموذج الملاحظات غير متاح حالياً.",
          )
        : kind === "newsletter"
          ? t(
              "Newsletter registration is currently unavailable.",
              "التسجيل في النشرة غير متاح حالياً.",
            )
          : t(
              "The online contact form is currently unavailable.",
              "نموذج التواصل غير متاح حالياً.",
            );

  return (
    <form
      onSubmit={submit}
      className={styles.form}
      lang={lang}
      dir={ar ? "rtl" : "ltr"}
      aria-busy={busy}
      method="post"
      action={endpoint}
    >
      {kind === "donate" ? (
        <>
          <fieldset className={styles.amounts}>
            <legend>
              {t("Choose a one-time donation", "اختر تبرعاً لمرة واحدة")}
            </legend>
            {PRESETS.map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={amount === String(n)}
                className={amount === String(n) ? styles.selected : ""}
                onClick={() => {
                  setAmount(String(n));
                  setFieldError("");
                }}
              >
                ${n}
              </button>
            ))}
          </fieldset>

          <label htmlFor={id + "-amount"}>
            {t("Amount in US dollars", "المبلغ بالدولار الأمريكي")}
          </label>
          <input
            name="amount"
            id={id + "-amount"}
            required
            type="number"
            min="1"
            max="10000"
            step=".01"
            inputMode="decimal"
            value={amount}
            aria-invalid={!!fieldError}
            aria-describedby={fieldError ? id + "-amount-error" : undefined}
            onChange={(e) => {
              setAmount(e.target.value);
              if (fieldError) setFieldError("");
            }}
          />
          {fieldError && (
            <p id={id + "-amount-error"} className={styles.error} role="alert">
              {fieldError}
            </p>
          )}
          <small>
            {t(
              "Enter your card details on Stripe’s secure checkout page.",
              "أدخل بيانات بطاقتك في صفحة الدفع الآمنة الخاصة بـ Stripe.",
            )}
          </small>
          {amountIsPreset === false && Number(amount) > 0 && (
            <small className={styles.hint}>
              {t("Custom amount selected.", "تم اختيار مبلغ مخصص.")}
            </small>
          )}
        </>
      ) : (
        <>
          {kind !== "newsletter" && (
            <>
              <label htmlFor={id + "-name"}>
                {kind === "complaint"
                  ? t("Name (optional)", "الاسم (اختياري)")
                  : t("Name", "الاسم")}
              </label>
              <input
                name="name"
                id={id + "-name"}
                maxLength={100}
                required={kind !== "complaint"}
                autoComplete="name"
                disabled={available === false}
              />
            </>
          )}

          <label htmlFor={id + "-email"}>
            {kind === "complaint"
              ? t("Email for a reply (optional)", "البريد للرد (اختياري)")
              : t("Email address", "البريد الإلكتروني")}
          </label>
          <input
            type="email"
            dir="ltr"
            name="email"
            id={id + "-email"}
            maxLength={254}
            required={kind !== "complaint"}
            autoComplete="email"
            disabled={available === false}
          />

          {kind !== "newsletter" && (
            <>
              <label htmlFor={id + "-message"}>{t("Message", "الرسالة")}</label>
              <textarea
                required
                name="message"
                rows={4}
                maxLength={4000}
                id={id + "-message"}
                disabled={available === false}
              />
            </>
          )}

          {kind === "newsletter" && (
            <label className={styles.consent}>
              <input
                type="checkbox"
                required
                name="consent"
                disabled={available === false}
              />
              {t(
                "Email me CAHD’s newsletter.",
                "أرغب في تلقي نشرة CAHD بالبريد الإلكتروني.",
              )}
            </label>
          )}
        </>
      )}

      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="lang" value={lang} />
      <label className={styles.trap} aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <button
        className={styles.submit}
        type="submit"
        disabled={
          !available || busy || status === "checking" || status === "paid"
        }
      >
        {busy ? t("Sending…", "جارٍ الإرسال…") : labels[kind]}
      </button>

      {available === false && (
        <p className={styles.notice}>
          {offline}{" "}
          <button type="button" onClick={() => refresh((n) => n + 1)}>
            {t("Retry", "إعادة المحاولة")}
          </button>{" "}
          {kind !== "newsletter" && (
            <a
              href={
                kind === "complaint"
                  ? "tel:+211914513900"
                  : "mailto:info@infocahd.org"
              }
            >
              {kind === "complaint"
                ? t(
                    "Call the CAHD office for reporting options.",
                    "اتصل بمكتب المنظمة لمعرفة طرق الإبلاغ.",
                  )
                : t("Email CAHD", "راسل المنظمة")}
            </a>
          )}
        </p>
      )}

      <div role="status" aria-live="polite" className={styles.status}>
        {messages[status]} {status === "sent" && reference}
      </div>
    </form>
  );
}
