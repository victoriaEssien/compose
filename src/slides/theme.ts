// The brand kit tokens a slide template reads. Templates never hard-code a brand's colours or faces.

export type SlideTheme = {
  brandName: string;
  colors: {
    /** Slide background. */
    page: string;
    /** Notebook paper laid on the page. */
    paper: string;
    /** Ruled lines on the paper. */
    rule: string;
    /** Photo frames. */
    frame: string;
    /** Headlines and body text. */
    primary: string;
    primarySoft: string;
    secondary: string;
    /** Used sparingly: tape, panels. */
    soft: string;
    /** Doodles only. Fails contrast as text on the page colour. */
    accent: string;
  };
  fonts: {
    display: string;
    body: string;
    hand: string;
  };
};

export const bookedAndSlightlyBusy: SlideTheme = {
  brandName: "Booked & Slightly Busy",
  colors: {
    page: "#F7EDE3",
    paper: "#FFFBF6",
    rule: "#EADFF0",
    frame: "#FFFFFF",
    primary: "#4A274F",
    primarySoft: "#6E4574",
    secondary: "#2F4A3F",
    soft: "#D9C7E6",
    accent: "#E78A2F",
  },
  fonts: {
    display: "Playfair Display",
    body: "DM Sans",
    hand: "Caveat",
  },
};

/** Every face falls back to the bundled emoji font before anything on the machine. */
export function fontStack(family: string, generic: "serif" | "sans-serif" | "cursive"): string {
  return `"${family}", "Noto Color Emoji", ${generic}`;
}

export function alpha(hex: string, opacity: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${opacity})`;
}
