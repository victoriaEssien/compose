"use client";

/** The last resort: this replaces the root layout, so it ships its own html, body and styles. */
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, sans-serif",
          background: "#191919",
          color: "#ededec",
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
        <svg width="44" height="44" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="2.5" y="5" width="17" height="21" rx="4.5" fill="#ededec" opacity="0.34" />
          <rect x="8.5" y="2" width="17" height="21" rx="4.5" fill="#ededec" />
        </svg>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 600, letterSpacing: "-0.028em", margin: 0 }}>
          Compose could not start
        </h1>
        <p style={{ color: "#9b9894", maxWidth: "26rem", margin: 0, lineHeight: 1.6 }}>
          Reloading usually fixes it. Your posts are saved on the server.
        </p>
        <button
          onClick={reset}
          style={{
            background: "#ededec",
            color: "#1a1a18",
            border: "none",
            borderRadius: "8px",
            fontSize: "1rem",
            fontWeight: 500,
            padding: "0.6875rem 1.5rem",
            cursor: "pointer",
          }}
        >
          Reload
        </button>
        <p style={{ color: "#6f6d66", fontSize: "0.75rem", margin: 0 }}>{error.message}</p>
      </body>
    </html>
  );
}
