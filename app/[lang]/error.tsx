"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <section className="wrap block">
      <h2>Content unavailable</h2>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
