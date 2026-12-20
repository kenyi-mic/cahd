"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useSearchParams } from "next/navigation";
import styles from "./ActionForm.module.css";

// ============================================================
// TYPES
// ============================================================

type Kind =
  | "partnership"
  | "donate"
  | "contact"
  | "complaint"
  | "newsletter";

export type ActionFormProps = {
  kind: Kind;
  lang?: "en" | "ar";
};

type PaymentVerification = {
  session: string;
  paid: boolean;
};

// ============================================================
// CONSTANTS
// ============================================================

const PRESETS = [10, 25, 50, 100] as const;

const REQUEST_TIMEOUT = 30000;
const AVAILABILITY_TIMEOUT = 8000;
const VERIFICATION_TIMEOUT = 12000;

// ============================================================
// ACTION FORM
// ============================================================

export default function ActionForm({
  kind,
  lang = "en",
}: ActionFormProps) {
  // ==========================================================
  // STATE MANAGEMENT
  // ==========================================================

  const [available, setAvailable] = useState<boolean>(true);
  const [submission, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [amount, setAmount] = useState("25");
  const [fieldError, setFieldError] = useState("");
  const [reference, setReference] = useState("");
  const [retry, refresh] = useState(0);

  const [verification, verify] =
    useState<PaymentVerification>();

  // ==========================================================
  // REFERENCES
  // ==========================================================

  const id = useId();

  const last = useRef({
    payload: "",
    id: "",
  });

  // ==========================================================
  // API CONFIGURATION
  // ==========================================================

  const endpoint =
    kind === "donate"
      ? "/api/donate"
      : "/api/submit";

  const params = useSearchParams();

  const checkout = params.get("checkout");
  const session = params.get("session_id");

  // ==========================================================
  // PAYMENT STATUS
  // ==========================================================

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

  // ==========================================================
  // CHECK SERVICE AVAILABILITY
  // ==========================================================

  useEffect(() => {
    let active = true;

    async function checkAvailability() {
      try {
        const response = await fetch(
          `${endpoint}?kind=${kind}`,
          {
            method: "GET",
            cache: "no-store",
            signal: AbortSignal.timeout(
              AVAILABILITY_TIMEOUT,
            ),
          },
        );

        if (!response.ok) {
          if (active) {
            setAvailable(false);
          }

          return;
        }

        const data = await response.json();

        if (active) {
          setAvailable(data?.available === true);
        }
      } catch {
        if (active) {
          setAvailable(false);
        }
      }
    }

    void checkAvailability();

    // Prevent state updates after component unmounts.
    return () => {
      active = false;
    };
  }, [kind, endpoint, retry]);

  // ==========================================================
  // VERIFY STRIPE PAYMENT
  // ==========================================================

  useEffect(() => {
    if (
      kind !== "donate" ||
      checkout !== "returned" ||
      !session
    ) {
      return;
    }

    let active = true;

    const sessionId = session;

    async function verifyPayment() {
      try {
        const response = await fetch(
          `${endpoint}?session_id=${encodeURIComponent(
            sessionId,
          )}`,
          {
            method: "GET",
            cache: "no-store",
            signal: AbortSignal.timeout(
              VERIFICATION_TIMEOUT,
            ),
          },
        );

        if (!response.ok) {
          if (active) {
            verify({
              session: sessionId,
              paid: false,
            });
          }

          return;
        }

        const data = await response.json();

        if (active) {
          verify({
            session: sessionId,
            paid: data?.paid === true,
          });
        }
      } catch {
        if (active) {
          verify({
            session: sessionId,
            paid: false,
          });
        }
      }
    }

    void verifyPayment();

    return () => {
      active = false;
    };
  }, [checkout, session, kind, endpoint]);

  // ==========================================================
  // DONATION PRESETS
  // ==========================================================

  const amountIsPreset = PRESETS.some(
    (value) => String(value) === amount,
  );

  // ==========================================================
  // BUTTON LABELS
  // ==========================================================

  const labels: Record<Kind, string> = {
    donate: "Continue to Stripe",
    partnership: "Send enquiry",
    contact: "Send message",
    complaint: "Submit feedback",
    newsletter: "Subscribe",
  };

  // ==========================================================
  // RESPONSE MESSAGES
  // ==========================================================

  const messages: Record<string, string> = {
    checking: "Verifying payment…",

    paid: "Thank you. Stripe confirmed your donation.",

    unverified:
      "We could not confirm payment. Check your Stripe receipt before trying again.",

    canceled:
      "Checkout was canceled. You can choose another amount below.",

    sent:
      kind === "newsletter"
        ? "Check your inbox for a confirmation link."
        : "Thank you. Your message was submitted.",

    limited:
      "There have been several attempts. Please try again in ten minutes.",

    invalid:
      "Please check the fields and try again.",

    unavailable:
      "The service is temporarily unavailable. Please try again later.",
  };

  // ==========================================================
  // FORM SUBMISSION
  // ==========================================================

  async function submit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    // Prevent duplicate or unavailable submissions.
    if (
      !available ||
      busy ||
      status === "checking" ||
      status === "paid"
    ) {
      return;
    }

    // ========================================================
    // VALIDATE DONATION AMOUNT
    // ========================================================

    if (kind === "donate") {
      const numericAmount = Number(amount);

      if (
        !/^\d{1,5}(\.\d{1,2})?$/.test(amount) ||
        !Number.isFinite(numericAmount) ||
        numericAmount < 1 ||
        numericAmount > 10000
      ) {
        setFieldError(
          "Please enter an amount between $1 and $10,000.",
        );

        return;
      }
    }

    setFieldError("");
    setReference("");

    // ========================================================
    // COLLECT FORM DATA
    // ========================================================

    const form = event.currentTarget;

    const fields = new FormData(form);

    const data = {
      ...Object.fromEntries(fields.entries()),
      kind,
      lang,

      ...(kind === "donate"
        ? { amount }
        : {}),

      consent: fields.has("consent"),
    };

    const payload = JSON.stringify(data);

    // Reuse request IDs when retrying the same submission.
    if (last.current.payload !== payload) {
      last.current = {
        payload,
        id: crypto.randomUUID(),
      };
    }

    setBusy(true);
    setStatus("");

    try {
      // ======================================================
      // SEND REQUEST
      // ======================================================

      const response = await fetch(endpoint, {
        method: "POST",

        signal: AbortSignal.timeout(REQUEST_TIMEOUT),

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          ...data,
          requestId: last.current.id,
        }),
      });

      const result = await response.json();

      // ======================================================
      // HANDLE API ERRORS
      // ======================================================

      if (!response.ok) {
        setStatus(
          ["limited", "invalid"].includes(result.error)
            ? result.error
            : "unavailable",
        );

        return;
      }

      // ======================================================
      // STRIPE CHECKOUT REDIRECTION
      // ======================================================

      if (kind === "donate") {
        if (
          typeof result.url !== "string" ||
          new URL(result.url).origin !==
            "https://checkout.stripe.com"
        ) {
          throw new Error(
            "Unexpected Stripe checkout URL.",
          );
        }

        window.location.assign(result.url);

        return;
      }

      // ======================================================
      // SUCCESSFUL FORM SUBMISSION
      // ======================================================

      setReference(result.reference || "");

      form.reset();

      last.current = {
        payload: "",
        id: "",
      };

      setStatus("sent");
    } catch {
      setStatus("unavailable");
    } finally {
      setBusy(false);
    }
  }

  // ==========================================================
  // SERVICE UNAVAILABLE MESSAGES
  // ==========================================================

  const offline =
    kind === "donate"
      ? "Card donations are currently unavailable."
      : kind === "complaint"
        ? "The online feedback form is currently unavailable."
        : kind === "newsletter"
          ? "Newsletter registration is currently unavailable."
          : kind === "partnership"
            ? "Partnership enquiries are currently unavailable."
            : "The online contact form is currently unavailable.";

  // ==========================================================
  // RENDER FORM
  // ==========================================================

  return (
    <form
      onSubmit={submit}
      className={styles.form}
      aria-busy={busy}
      method="post"
      action={endpoint}
    >
      {/* ================================================== */}
      {/* DONATION FORM                                      */}
      {/* ================================================== */}

      {kind === "donate" ? (
        <>
          <fieldset
            className={styles.amounts}
            disabled={busy || !available}
          >
            <legend>
              Choose a one-time donation
            </legend>

            {PRESETS.map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={
                  amount === String(value)
                }
                className={
                  amount === String(value)
                    ? styles.selected
                    : ""
                }
                onClick={() => {
                  setAmount(String(value));
                  setFieldError("");
                }}
              >
                ${value}
              </button>
            ))}
          </fieldset>

          {/* Custom donation amount */}

          <label htmlFor={`${id}-amount`}>
            Amount in US dollars
          </label>

          <input
            name="amount"
            id={`${id}-amount`}
            required
            type="number"
            min="1"
            max="10000"
            step="0.01"
            inputMode="decimal"
            value={amount}
            disabled={busy || !available}
            aria-invalid={!!fieldError}
            aria-describedby={
              fieldError
                ? `${id}-amount-error`
                : undefined
            }
            onChange={(event) => {
              setAmount(event.target.value);

              if (fieldError) {
                setFieldError("");
              }
            }}
          />

          {/* Donation validation error */}

          {fieldError && (
            <p
              id={`${id}-amount-error`}
              className={styles.error}
              role="alert"
            >
              {fieldError}
            </p>
          )}

          <small>
            Enter your card details on Stripe’s secure
            checkout page.
          </small>

          {!amountIsPreset && Number(amount) > 0 && (
            <small className={styles.hint}>
              Custom amount selected.
            </small>
          )}
        </>
      ) : (
        <>
          {/* ============================================== */}
          {/* CONTACT, PARTNERSHIP AND COMPLAINT FORMS      */}
          {/* ============================================== */}

          {kind !== "newsletter" && (
            <>
              <label htmlFor={`${id}-name`}>
                {kind === "complaint"
                  ? "Name (optional)"
                  : "Name"}
              </label>

              <input
                type="text"
                name="name"
                id={`${id}-name`}
                maxLength={100}
                required={kind !== "complaint"}
                autoComplete="name"
                disabled={!available || busy}
              />
            </>
          )}

          {/* ============================================== */}
          {/* EMAIL ADDRESS                                 */}
          {/* ============================================== */}

          <label htmlFor={`${id}-email`}>
            {kind === "complaint"
              ? "Email for a reply (optional)"
              : "Email address"}
          </label>

          <input
            type="email"
            name="email"
            id={`${id}-email`}
            maxLength={254}
            required={kind !== "complaint"}
            autoComplete="email"
            disabled={!available || busy}
          />

          {/* ============================================== */}
          {/* MESSAGE FIELD                                 */}
          {/* ============================================== */}

          {kind !== "newsletter" && (
            <>
              <label htmlFor={`${id}-message`}>
                Message
              </label>

              <textarea
                required
                name="message"
                rows={4}
                maxLength={4000}
                id={`${id}-message`}
                disabled={!available || busy}
              />
            </>
          )}

          {/* ============================================== */}
          {/* NEWSLETTER CONSENT                            */}
          {/* ============================================== */}

          {kind === "newsletter" && (
            <label className={styles.consent}>
              <input
                type="checkbox"
                required
                name="consent"
                disabled={!available || busy}
              />

              Email me CAHD’s newsletter.
            </label>
          )}
        </>
      )}

      {/* ================================================== */}
      {/* HIDDEN FORM FIELDS                                 */}
      {/* ================================================== */}

      <input
        type="hidden"
        name="kind"
        value={kind}
      />

      <input
        type="hidden"
        name="lang"
        value={lang}
      />

      {/* ================================================== */}
      {/* ANTI-SPAM HONEYPOT                                 */}
      {/* ================================================== */}

      <label
        className={styles.trap}
        aria-hidden="true"
      >
        Website

        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </label>

      {/* ================================================== */}
      {/* SUBMIT BUTTON                                      */}
      {/* ================================================== */}

      <button
        className={styles.submit}
        type="submit"
        disabled={
          !available ||
          busy ||
          status === "checking" ||
          status === "paid"
        }
      >
        {busy
          ? kind === "donate"
            ? "Connecting to Stripe…"
            : "Sending…"
          : labels[kind]}
      </button>

      {/* ================================================== */}
      {/* SERVICE UNAVAILABLE                               */}
      {/* ================================================== */}

      {!available && (
        <p className={styles.notice} role="alert">
          {offline}{" "}

          <button
            type="button"
            onClick={() => refresh((value) => value + 1)}
          >
            Retry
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
                ? "Call the CAHD office for reporting options."
                : "Email CAHD"}
            </a>
          )}
        </p>
      )}

      {/* ================================================== */}
      {/* FORM RESPONSE STATUS                              */}
      {/* ================================================== */}

      <div
        role="status"
        aria-live="polite"
        className={styles.status}
      >
        {messages[status]}

        {status === "sent" && reference && (
          <>
            {" "}
            <strong>Reference: {reference}</strong>
          </>
        )}
      </div>
    </form>
  );
}