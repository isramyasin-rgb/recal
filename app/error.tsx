"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "3rem 1.5rem", maxWidth: 640, margin: "0 auto", color: "#1a1a1a", background: "#fafaf8" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 600 }}>Something went wrong</h1>
        <p style={{ marginTop: "0.5rem", lineHeight: 1.6, color: "#504e49" }}>
          This is on us, not you — nothing you saved has been lost.
        </p>
        <button
          onClick={reset}
          style={{ marginTop: "1.5rem", minHeight: 44, padding: "0 1.25rem", background: "#b4123f", color: "#fff", border: 0, borderRadius: 6, fontSize: "1rem", cursor: "pointer" }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
