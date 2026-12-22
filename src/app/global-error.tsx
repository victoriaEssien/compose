"use client";

/** The last resort: this replaces the root layout, so it ships its own html, body and styles. */
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, sans-serif",
          background: "#efeeea",
          color: "#17161a",
          display: "flex",
          minHeight: "100dvh",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1.25rem",
          padding: "1.5rem",
          textAlign: "center",
        }}
      >
        <svg width="44" height="44" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect
            x="3"
            y="7"
            width="13"
            height="17"
            rx="3"
            transform="rotate(-12 9 15)"
            fill="#d6d3cb"
          />
          <rect
            x="12"
            y="5"
            width="13"
            height="17"
            rx="3"
            transform="rotate(10 18 13)"
            fill="#2b45e0"
          />
          <rect x="7.5" y="5" width="13" height="17" rx="3" fill="#17161a" />
        </svg>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.025em", margin: 0 }}>
          Compose could not start
        </h1>
        <p style={{ color: "#52504b", maxWidth: "26rem", margin: 0, lineHeight: 1.6 }}>
          Reloading usually fixes it. Your posts are saved on the server.
        </p>
        <button
          onClick={reset}
          style={{
            background: "#17161a",
            color: "#ffffff",
            border: "none",
            borderRadius: "12px",
            fontSize: "1rem",
            fontWeight: 600,
            padding: "0.6875rem 1.5rem",
            cursor: "pointer",
          }}
        >
          Reload
        </button>
        <p style={{ color: "#52504b", fontSize: "0.75rem", margin: 0 }}>{error.message}</p>
      </body>
    </html>
  );
}
