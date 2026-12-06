'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import styles from './ActionForm.module.css'

type Kind = 'donate' | 'contact' | 'complaint' | 'newsletter'
export type ActionFormProps = { kind: Kind; lang?: 'en' | 'ar' }

const PRESETS = [10, 25, 50, 100] as const

/**
 * Cache availability across remounts so Strict Mode / language-toggle
 * remounts don't re-trigger the preflight fetch and leave the form disabled.
 */
const availabilityCache = new Map<Kind, boolean>()

export default function ActionForm({ kind, lang = 'en' }: ActionFormProps) {
  const ar = lang === 'ar'
  const t = (en: string, arabic: string) => (ar ? arabic : en)

  /**
   * FIX: default to `true` (optimistic) so fields are always interactive.
   * Only flip to `false` if the server explicitly says the service is down.
   * This eliminates the "form is disabled forever" symptom that occurred when
   * the preflight fetch was aborted (Strict Mode / remount) before resolving.
   */
  const [available, setAvailable] = useState<boolean>(true)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [amount, setAmount] = useState('25')
  const [fieldError, setFieldError] = useState<string>('')
  const id = useId()
  const last = useRef({ payload: '', id: '' })
  const endpoint = kind === 'donate' ? '/api/donate' : '/api/submit'

  // Availability preflight — abort-safe, cached, never leaves the form stuck.
  useEffect(() => {
    // If we already know the answer for this kind, use it immediately.
    const cached = availabilityCache.get(kind)
    if (cached !== undefined) {
      setAvailable(cached)
      return
    }

    const abort = new AbortController()

    // Attach a synchronous rejection sink so an abort in the microtask gap
    // before `await` resumes can never leak to window.onunhandledrejection.
    const request = fetch(endpoint + '?kind=' + kind, {
      signal: abort.signal,
      cache: 'no-store',
    })
    request.catch(() => {})

    ;(async () => {
      try {
        const res = await request
        if (!res.ok) throw new Error('not ok')
        const data = await res.json()
        const ok = data.available === true
        availabilityCache.set(kind, ok)
        if (abort.signal.aborted) return
        setAvailable(ok)
      } catch (err) {
        // Silent if we tore down (Strict Mode / deps change)
        if (abort.signal.aborted) return
        if (err instanceof Error && err.name === 'AbortError') return
        // Network/parse error: keep the form enabled (optimistic) so the user
        // can still try to submit — the POST will surface any real failure.
        if (!abort.signal.aborted) setAvailable(true)
      }
    })()

    // Donate page: check Stripe return params
    if (kind === 'donate') {
      const params = new URLSearchParams(window.location.search)
      const session = params.get('session_id')
      if (params.get('checkout') === 'canceled') setStatus('canceled')

      if (params.get('checkout') === 'returned' && session) {
        const paymentRequest = fetch(
          endpoint + '?session_id=' + encodeURIComponent(session),
          { signal: abort.signal, cache: 'no-store' }
        )
        paymentRequest.catch(() => {})

        ;(async () => {
          try {
            const res = await paymentRequest
            if (!res.ok) throw new Error('not ok')
            const data = await res.json()
            if (abort.signal.aborted) return
            setStatus(data.paid === true ? 'paid' : 'unverified')
          } catch (err) {
            if (abort.signal.aborted) return
            if (err instanceof Error && err.name === 'AbortError') return
            if (!abort.signal.aborted) setStatus('unverified')
          }
        })()
      }
    }

    return () => {
      try {
        abort.abort()
      } catch {
        // Some environments (undici polyfill) throw synchronously — swallow.
      }
    }
  }, [endpoint, kind])

  const amountIsPreset = PRESETS.some((n) => String(n) === amount)

  const labels: Record<Kind, string> = {
    donate: t('Continue to Stripe', 'المتابعة إلى Stripe'),
    contact: t('Send message', 'إرسال الرسالة'),
    complaint: t('Submit feedback', 'إرسال الملاحظات'),
    newsletter: t('Subscribe', 'اشترك'),
  }

  const messages: Record<string, string> = {
    paid: t(
      'Thank you. Stripe confirmed your donation.',
      'شكراً لك. أكّدت Stripe استلام تبرعك.'
    ),
    unverified: t(
      'We could not confirm payment. Check your Stripe receipt before trying again.',
      'تعذّر تأكيد الدفع. تحقّق من إيصال Stripe قبل المحاولة مجدداً.'
    ),
    canceled: t(
      'Checkout was canceled. You can choose another amount below.',
      'تم إلغاء الدفع. يمكنك اختيار مبلغ آخر أدناه.'
    ),
    sent:
      kind === 'newsletter'
        ? t(
            'Check your inbox for a confirmation link.',
            'تحقّق من صندوق بريدك للحصول على رابط التأكيد.'
          )
        : t('Thank you. Your message was submitted.', 'شكراً لك. تم إرسال رسالتك.'),
    limited: t(
      'There have been several attempts. Please try again in ten minutes.',
      'تعددت المحاولات. يرجى المحاولة بعد عشر دقائق.'
    ),
    invalid: t(
      'Please check the fields and try again.',
      'يرجى التحقق من الحقول والمحاولة مجدداً.'
    ),
    unavailable: t(
      'The service is temporarily unavailable. Please try again later.',
      'الخدمة غير متاحة حالياً. يرجى المحاولة لاحقاً.'
    ),
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!available || busy) return

    if (kind === 'donate') {
      const num = Number(amount)
      if (!Number.isFinite(num) || num < 1 || num > 10000) {
        setFieldError(
          t(
            'Please enter an amount between $1 and $10,000.',
            'يرجى إدخال مبلغ بين 1 و10,000 دولار.'
          )
        )
        return
      }
    }
    setFieldError('')

    const form = event.currentTarget
    const fields = new FormData(form)
    const data = {
      ...Object.fromEntries(fields.entries()),
      kind,
      lang,
      amount,
      consent: fields.has('consent'),
    }

    const payload = JSON.stringify(data)
    if (last.current.payload !== payload) {
      last.current = { payload, id: crypto.randomUUID() }
    }

    setBusy(true)
    setStatus('')
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, requestId: last.current.id }),
      })
      const result = await response.json()

      if (!response.ok) {
        setStatus(
          ['limited', 'invalid'].includes(result.error) ? result.error : 'unavailable'
        )
        return
      }

      if (kind === 'donate') {
        if (
          typeof result.url !== 'string' ||
          new URL(result.url).origin !== 'https://checkout.stripe.com'
        ) {
          throw new Error('Unexpected checkout URL')
        }
        window.location.assign(result.url)
      } else {
        form.reset()
        last.current = { payload: '', id: '' }
        setStatus('sent')
      }
    } catch {
      setStatus('unavailable')
    } finally {
      setBusy(false)
    }
  }

  const offline =
    kind === 'donate'
      ? t('Card donations are currently unavailable.', 'التبرع بالبطاقة غير متاح حالياً.')
      : kind === 'complaint'
        ? t(
            'The online feedback form is currently unavailable.',
            'نموذج الملاحظات غير متاح حالياً.'
          )
        : kind === 'newsletter'
          ? t(
              'Newsletter registration is currently unavailable.',
              'التسجيل في النشرة غير متاح حالياً.'
            )
          : t(
              'The online contact form is currently unavailable.',
              'نموذج التواصل غير متاح حالياً.'
            )

  return (
    <form
      onSubmit={submit}
      className={styles.form}
      lang={lang}
      dir={ar ? 'rtl' : 'ltr'}
      aria-busy={busy}
      noValidate
    >
      {kind === 'donate' ? (
        <>
          <fieldset className={styles.amounts}>
            <legend>{t('Choose a one-time donation', 'اختر تبرعاً لمرة واحدة')}</legend>
            {PRESETS.map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={amount === String(n)}
                className={amount === String(n) ? styles.selected : ''}
                onClick={() => {
                  setAmount(String(n))
                  setFieldError('')
                }}
              >
                ${n}
              </button>
            ))}
          </fieldset>

          <label htmlFor={id + '-amount'}>
            {t('Amount in US dollars', 'المبلغ بالدولار الأمريكي')}
          </label>
          <input
            id={id + '-amount'}
            required
            type="number"
            min="1"
            max="10000"
            step=".01"
            inputMode="decimal"
            value={amount}
            aria-invalid={!!fieldError}
            aria-describedby={fieldError ? id + '-amount-error' : undefined}
            onChange={(e) => {
              setAmount(e.target.value)
              if (fieldError) setFieldError('')
            }}
          />
          {fieldError && (
            <p id={id + '-amount-error'} className={styles.error} role="alert">
              {fieldError}
            </p>
          )}
          <small>
            {t(
              'Enter your card details on Stripe’s secure checkout page.',
              'أدخل بيانات بطاقتك في صفحة الدفع الآمنة الخاصة بـ Stripe.'
            )}
          </small>
          {amountIsPreset === false && Number(amount) > 0 && (
            <small className={styles.hint}>
              {t('Custom amount selected.', 'تم اختيار مبلغ مخصص.')}
            </small>
          )}
        </>
      ) : (
        <>
          {kind !== 'newsletter' && (
            <>
              <label htmlFor={id + '-name'}>
                {kind === 'complaint'
                  ? t('Name (optional)', 'الاسم (اختياري)')
                  : t('Name', 'الاسم')}
              </label>
              <input
                name="name"
                id={id + '-name'}
                maxLength={100}
                required={kind === 'contact'}
                autoComplete="name"
                disabled={available === false}
              />
            </>
          )}

          <label htmlFor={id + '-email'}>
            {kind === 'complaint'
              ? t('Email for a reply (optional)', 'البريد للرد (اختياري)')
              : t('Email address', 'البريد الإلكتروني')}
          </label>
          <input
            type="email"
            dir="ltr"
            name="email"
            id={id + '-email'}
            maxLength={254}
            required={kind !== 'complaint'}
            autoComplete="email"
            disabled={available === false}
          />

          {kind !== 'newsletter' && (
            <>
              <label htmlFor={id + '-message'}>{t('Message', 'الرسالة')}</label>
              <textarea
                required
                name="message"
                rows={4}
                maxLength={4000}
                id={id + '-message'}
                disabled={available === false}
              />
            </>
          )}

          {kind === 'newsletter' && (
            <label className={styles.consent}>
              <input
                type="checkbox"
                required
                name="consent"
                disabled={available === false}
              />
              {t("Email me CAHD’s newsletter.", 'أرغب في تلقي نشرة CAHD بالبريد الإلكتروني.')}
            </label>
          )}
        </>
      )}

      <label className={styles.trap} aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <button className={styles.submit} type="submit" disabled={available === false || busy}>
        {busy ? t('Sending…', 'جارٍ الإرسال…') : labels[kind]}
      </button>

      {available === false && (
        <p className={styles.notice}>
          {offline}{' '}
          {kind !== 'newsletter' && (
            <a
              href={
                kind === 'complaint' ? 'tel:+211914513900' : 'mailto:info@infocahd.org'
              }
            >
              {kind === 'complaint'
                ? t(
                    'Call the CAHD office for reporting options.',
                    'اتصل بمكتب المنظمة لمعرفة طرق الإبلاغ.'
                  )
                : t('Email CAHD', 'راسل المنظمة')}
            </a>
          )}
        </p>
      )}

      <div role="status" aria-live="polite" className={styles.status}>
        {messages[status]}
      </div>
    </form>
  )
}