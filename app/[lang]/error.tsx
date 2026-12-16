"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <section className="wrap block">
      <h2>Content unavailable · المحتوى غير متوفر</h2>
      <button className="btn" onClick={reset}>
        Try again · أعد المحاولة
      </button>
    </section>
  );
}
