interface WordmarkProps {
  /** "light" = dark text on warm bg · "dark" = white text on dark bg */
  theme?: "light" | "dark";
  /** Font size in px — both parts scale together */
  size?: number;
}

export function Wordmark({ theme = "light", size = 26 }: WordmarkProps) {
  const bodyColor =
    theme === "light" ? "#1A1A1A" : "rgba(255,255,255,0.82)";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: "4px",
        userSelect: "none",
      }}
    >
      <span
        style={{
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontWeight: 600,
          fontSize: `${size}px`,
          color: bodyColor,
          letterSpacing: "0.01em",
          lineHeight: 1,
        }}
      >
        Booth
      </span>
      <span
        style={{
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontWeight: 400,
          fontStyle: "italic",
          fontSize: `${size}px`,
          color: "#8B7355",
          letterSpacing: "0.02em",
          lineHeight: 1,
        }}
      >
        dap
      </span>
    </div>
  );
}