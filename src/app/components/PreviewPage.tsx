import { useState, useCallback, useRef, useEffect, useMemo, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Download,
  Share2,
  RotateCcw,
  Copy,
  Check,
  Camera,
  Clock,
  X,
  Instagram,
} from "lucide-react";
import { Wordmark } from "./Wordmark";

/* ─── Design tokens ─── */
const T = {
  bg:           "#FAF7F2",
  surface:      "#FFFDF9",
  white:        "#FFFFFF",
  text:         "#1A1A1A",
  textSoft:     "rgba(0,0,0,0.45)",
  textMuted:    "rgba(0,0,0,0.28)",
  border:       "rgba(0,0,0,0.08)",
  borderMid:    "rgba(0,0,0,0.06)",
  peach:        "#F7C6C7",
  peachHover:   "#F0B2B3",
  peachLight:   "rgba(247,198,199,0.30)",
  peachBorder:  "rgba(247,198,199,0.50)",
  skeleton:     "#EFEAE4",
  fontTight:    "'Plus Jakarta Sans', sans-serif",
  fontBody:     "'Inter', sans-serif",
  fontMono:     "'JetBrains Mono', 'Courier New', monospace",
  ease:         [0.22, 1, 0.36, 1] as [number, number, number, number],
};

/* ─── Helpers ─── */
const now = new Date();
const TIME_LABEL = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function formatDate(d: Date) {
  return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

/* ─── Types ─── */
interface Toast {
  id: number;
  message: string;
  icon?: "check" | "error";
}

let _toastId = 0;

/* ════════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════════ */
export function PreviewPage() {
  const location = useLocation();
  const navigate  = useNavigate();

  /* Route state */
  const frames: string[]    = location.state?.frames    ?? [];
  const gridCount: number   = location.state?.gridCount ?? 4;
  const hasFrames = frames.length > 0;

  /* Responsive strip width — 75% on mobile, 210px on desktop */
  const [stripW, setStripW] = useState(210);
  useEffect(() => {
    const update = () => {
      setStripW(window.innerWidth < 640
        ? Math.round(Math.min(window.innerWidth * 0.75, 210))
        : 210
      );
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  /* Stable share ID — generated once per session */
  const shareId = useMemo(
    () => location.state?.shareId ?? Math.random().toString(36).slice(2, 10),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const shareUrl = `https://boothy-dap.figma.site/share/${shareId}`;

  /* UI state */
  const [showShare,     setShowShare]     = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [toasts,        setToasts]        = useState<Toast[]>([]);

  /* Hidden canvas (download) */
  const canvasRef = useRef<HTMLCanvasElement>(null);

  /* ── Toast ── */
  const showToast = useCallback((message: string, icon: Toast["icon"] = "check") => {
    const id = ++_toastId;
    setToasts((prev) => [...prev, { id, message, icon }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  /* ── Download strip ── */
  const downloadStrip = useCallback(
    async (format: "png" | "jpg") => {
      if (!hasFrames || isDownloading) return;
      setIsDownloading(true);

      try {
        const canvas = document.createElement("canvas");
        const ctx    = canvas.getContext("2d");
        if (!ctx) throw new Error("canvas ctx unavailable");

        const frameW    = 880;
        const frameH    = 660;   // ≈ 4:3
        const sidePad   = 0;
        const topPad    = 56;
        const divH      = 36;
        const wmH       = 90;
        const stripW    = frameW + sidePad * 2;
        const stripH    = topPad + frames.length * frameH + (frames.length - 1) * divH + wmH;

        canvas.width  = stripW;
        canvas.height = stripH;

        /* white bg */
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, stripW, stripH);

        /* frames */
        for (let i = 0; i < frames.length; i++) {
          const img = new window.Image();
          await new Promise<void>((res, rej) => {
            img.onload  = () => res();
            img.onerror = rej;
            img.src = frames[i];
          });

          const destY = topPad + i * (frameH + divH);

          /* object-fit: cover cropping */
          const imgAsp  = img.naturalWidth  / img.naturalHeight;
          const slotAsp = frameW / frameH;
          let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
          if (imgAsp > slotAsp) {
            sw = img.naturalHeight * slotAsp;
            sx = (img.naturalWidth - sw) / 2;
          } else {
            sh = img.naturalWidth / slotAsp;
            sy = (img.naturalHeight - sh) / 2;
          }
          ctx.drawImage(img, sx, sy, sw, sh, sidePad, destY, frameW, frameH);

          /* white divider (except after last) */
          if (i < frames.length - 1) {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, destY + frameH, stripW, divH);
          }
        }

        /* watermark + timestamp */
        const tsLabel = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

        ctx.textAlign    = "center";
        ctx.textBaseline = "middle";

        /* timestamp — subtle, above watermark */
        ctx.fillStyle = "#CCCCCC";
        ctx.font      = "400 18px Inter, Arial, sans-serif";
        ctx.fillText(tsLabel, stripW / 2, stripH - wmH + 24);

        /* watermark */
        ctx.fillStyle = "#BBBBBB";
        ctx.font      = "500 22px Inter, Arial, sans-serif";
        ctx.fillText("booth dap", stripW / 2, stripH - wmH + 62);

        const mimeType = format === "png" ? "image/png" : "image/jpeg";
        const dataUrl  = canvas.toDataURL(mimeType, format === "jpg" ? 0.93 : undefined);

        const a = document.createElement("a");
        a.href     = dataUrl;
        a.download = `booth-strip.${format}`;
        a.click();

        showToast(`Saved as ${format.toUpperCase()}`, "check");
      } catch {
        showToast("Download failed — try again", "error");
      } finally {
        setIsDownloading(false);
      }
    },
    [frames, hasFrames, isDownloading, showToast]
  );

  /* ── Native share with fallback ── */
  const handleShare = useCallback(async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Booth Dap",
          text: "Check out our photo strip",
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as DOMException).name === "AbortError") return;
      }
    }
    // Native unavailable or failed → show minimal fallback panel
    setShowShare(true);
  }, [shareUrl]);

  /* ── Retake ── */
  const handleRetake = () => navigate("/capture", { state: { gridCount } });

  /* ────────────────────── RENDER ────────────────────── */
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: T.bg,
        display: "flex",
        flexDirection: "column",
        fontFamily: T.fontBody,
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* Subtle warm tint */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          background:
            "radial-gradient(ellipse 700px 420px at 50% 18%, rgba(214,204,227,0.13) 0%, transparent 100%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* ══ TOP BAR ══ */}
      <motion.header
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: T.ease }}
        style={{
          height: "60px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          borderBottom: `1px solid ${T.borderMid}`,
          backgroundColor: T.bg,
          position: "sticky",
          top: 0,
          zIndex: 50,
          flexShrink: 0,
        }}
      >
        <Wordmark theme="light" size={20} />

        {hasFrames && (
          <span
            style={{
              fontFamily: T.fontBody,
              fontWeight: 400,
              fontSize: "12px",
              color: "rgba(0,0,0,0.40)",
              letterSpacing: "0.01em",
            }}
          >
            Your strip is ready
          </span>
        )}
      </motion.header>

      {/* ══ MAIN CONTENT ══ */}
      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "40px 24px 60px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div className="preview-layout">
          {/* ━━━━ LEFT — PHOTO STRIP ━━━━ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: T.ease }}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "14px", paddingTop: "24px", paddingBottom: "24px" }}
          >
            <StripContainer frames={frames} gridCount={gridCount} hasFrames={hasFrames} stripW={stripW} />

            {/* small hint */}
            {hasFrames && (
            <p
              style={{
                fontFamily: T.fontBody,
                fontSize: "11px",
                color: T.textMuted,
                margin: 0,
                letterSpacing: "0.01em",
                marginTop: "28px",       // compensate for -4deg rotation
              }}
            >
              {`${frames.length} frame${frames.length > 1 ? "s" : ""} captured`}
            </p>
            )}
          </motion.div>

          {/* ━━━━ RIGHT — ACTIONS ━━━━ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: T.ease }}
            style={{ display: "flex", flexDirection: "column", gap: "0", width: "100%", maxWidth: "360px" }}
          >
            {/* Heading */}
            <div style={{ marginBottom: "20px" }}>
              <h1
                style={{
                  fontFamily: T.fontTight,
                  fontWeight: 700,
                  fontSize: "26px",
                  color: T.text,
                  margin: "0 0 6px",
                  letterSpacing: "-0.02em",
                }}
              >
                {hasFrames ? "Moment captured." : "No strip."}
              </h1>
              <p
                style={{
                  fontFamily: T.fontBody,
                  fontWeight: 400,
                  fontSize: "13px",
                  color: T.textSoft,
                  margin: 0,
                  lineHeight: 1.55,
                }}
              >
                {hasFrames
                  ? `${gridCount}-frame strip · ${formatDate(now)}`
                  : "go shoot something."}
              </p>
            </div>

            {/* Action buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {/* Save — primary action */}
              <ActionBtn
                onClick={() => downloadStrip("png")}
                disabled={!hasFrames || isDownloading}
                bg={T.peach}
                hoverBg={T.peachHover}
                border="none"
                shadow="0 4px 14px rgba(0,0,0,0.08)"
                icon={<Download size={14} strokeWidth={2} />}
              >
                {isDownloading ? "Saving…" : "save your dap"}
              </ActionBtn>

              {/* Share */}
              <ActionBtn
                onClick={handleShare}
                bg={T.surface}
                hoverBg="#F5F0E8"
                border={`1px solid ${T.border}`}
                icon={<Share2 size={14} strokeWidth={2} />}
                active={showShare}
              >
                Share
              </ActionBtn>

              {/* Fallback share panel — shown only when native share is unavailable */}
              <AnimatePresence>
                {showShare && (
                  <motion.div
                    key="share-panel"
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: "auto", marginTop: 2 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    transition={{ duration: 0.32, ease: T.ease }}
                    style={{ overflow: "hidden" }}
                  >
                    <SharePanel
                      url={shareUrl}
                      onCopySuccess={() => showToast("Link copied")}
                      onClose={() => setShowShare(false)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Divider */}
            <div
              style={{
                height: "1px",
                background: T.borderMid,
                margin: "16px 0",
              }}
            />

            {/* Retake */}
            <RetakeButton onClick={handleRetake} />

            {/* Metadata row */}
            <MetaRow frames={frames} gridCount={gridCount} hasFrames={hasFrames} />
          </motion.div>
        </div>
      </main>

      {/* ══ TOAST STACK ══ */}
      <div
        style={{
          position: "fixed",
          bottom: "28px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          zIndex: 999,
          pointerEvents: "none",
          alignItems: "center",
        }}
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastItem key={t.id} message={t.message} icon={t.icon} />
          ))}
        </AnimatePresence>
      </div>

      {/* Layout styles */}
      <style>{`
        .preview-layout {
          display: flex;
          flex-direction: row;
          align-items: flex-start;
          gap: 52px;
          width: 100%;
          max-width: 860px;
        }
        @media (max-width: 700px) {
          .preview-layout {
            flex-direction: column;
            align-items: center;
            gap: 36px;
          }
        }
      `}</style>

      {/* ══ FOOTER ══ */}
      <footer
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "6px",
          padding: "0 24px 32px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <span
          style={{
            fontFamily: T.fontBody,
            fontWeight: 400,
            fontSize: "12px",
            color: "rgba(0,0,0,0.45)",
            letterSpacing: "0.01em",
          }}
        >
          made with ♡ by sri ·
        </span>
        <a
          href="https://instagram.com/sriirmm"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            color: "rgba(0,0,0,0.45)",
            textDecoration: "none",
            transition: "color 200ms ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.color = "#8B7355";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.color = "rgba(0,0,0,0.45)";
          }}
        >
          <Instagram size={14} strokeWidth={1.8} />
          <span style={{ fontFamily: T.fontBody, fontWeight: 400, fontSize: "12px", letterSpacing: "0.01em" }}>
            @sriirmm
          </span>
        </a>
      </footer>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   PHOTO STRIP
════════════════════════════════════════════════════ */
interface StripContainerProps {
  frames: string[];
  gridCount: number;
  hasFrames: boolean;
  stripW: number;
}

function StripContainer({ frames, gridCount, hasFrames, stripW }: StripContainerProps) {
  const FRAME_W  = stripW - 24; // 12px padding each side → 186px
  const FRAME_H  = Math.round(FRAME_W * 0.75); // strict 4:3

  return (
    /* Outer wrapper handles rotation + float — keeps layout unaffected */
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      style={{ rotate: -4 }}
    >
      <motion.div
        whileHover={{ rotate: -2, y: -4 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width:         `${stripW}px`,
          background:    "#FFFFFF",
          borderRadius:  "6px",
          overflow:      "hidden",
          border:        "1px solid rgba(0,0,0,0.10)",
          boxShadow:     "0 12px 30px rgba(0,0,0,0.10), inset 0 0 0 1px rgba(0,0,0,0.04)",
          padding:       "16px 12px 20px",
          display:       "flex",
          flexDirection: "column",
          gap:           "8px",
          flexShrink:    0,
          position:      "relative", // anchor perf columns
        }}
      >
        {/* ── Film perforation edges ── */}
        <PerforationEdge side="left"  />
        <PerforationEdge side="right" />

        {/* Frames — no dividers, just 8px gap */}
        {Array.from({ length: gridCount }).map((_, i) => {
          const src    = frames[i] ?? null;
          const filled = !!src;
          return (
            <motion.div
              key={i}
              initial={filled ? { opacity: 0, scale: 0.97 } : {}}
              animate={filled ? { opacity: 1, scale: 1 }    : {}}
              transition={{ duration: 0.38, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              style={{
                width:        "100%",
                height:       `${FRAME_H}px`,
                borderRadius: "4px",
                background:   filled ? "transparent" : "#EAE6DF",
                overflow:     "hidden",
                position:     "relative",
                flexShrink:   0,
              }}
            >
              {filled ? (
                <img
                  src={src}
                  alt={`Frame ${i + 1}`}
                  style={{
                    position:     "absolute",
                    inset:        0,
                    width:        "100%",
                    height:       "100%",
                    objectFit:    "cover",
                    borderRadius: "4px",
                  }}
                />
              ) : (
                <SkeletonShimmer delay={i * 0.2} />
              )}
            </motion.div>
          );
        })}

        {/* Watermark */}
        <div
          style={{
            paddingTop:     "10px",
            display:        "flex",
            alignItems:     "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontFamily:    T.fontBody,
              fontWeight:    500,
              fontSize:      "10px",
              color:         "rgba(0,0,0,0.45)",
              letterSpacing: "0.08em",
              textTransform: "lowercase",
            }}
          >
            booth{" "}
            <em style={{ fontStyle: "italic", color: "rgba(139,115,85,0.70)" }}>dap</em>
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Film perforation column ─── */
function PerforationEdge({ side }: { side: "left" | "right" }) {
  // Generate ~55 dots — more than enough to cover any strip height
  const dots = Array.from({ length: 55 });

  // Slight size variation for analogue imperfection
  const sizes = [5, 5, 4, 5, 5, 4, 5, 4, 5, 5];

  return (
    <div
      aria-hidden
      style={{
        position:       "absolute",
        top:            0,
        bottom:         0,
        [side]:         0,
        width:          "12px",      // matches strip side padding
        display:        "flex",
        flexDirection:  "column",
        alignItems:     "center",
        // Start 14px from top, 9px gap between dots → 14px pitch
        paddingTop:     "14px",
        gap:            "9px",
        zIndex:         3,
        pointerEvents:  "none",
        overflow:       "hidden",
      }}
    >
      {dots.map((_, i) => {
        const s = sizes[i % sizes.length];
        return (
          <div
            key={i}
            style={{
              width:        `${s}px`,
              height:       `${s}px`,
              borderRadius: "1px",
              background:   "#FAF7F2",
              flexShrink:   0,
              opacity:      0.92,
            }}
          />
        );
      })}
    </div>
  );
}

/* ─── Skeleton shimmer ─── */
function SkeletonShimmer({ delay = 0 }: { delay?: number }) {
  return (
    <motion.div
      animate={{ x: ["-100%", "100%"] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut", delay }}
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)",
        zIndex: 1,
      }}
    />
  );
}

/* ════════════════════════════════════════════════════
   ACTION BUTTON
════════════════════════════════════════════════════ */
interface ActionBtnProps {
  onClick: () => void;
  disabled?: boolean;
  bg: string;
  hoverBg: string;
  border?: string;
  shadow?: string;
  icon?: ReactNode;
  active?: boolean;
  children: ReactNode;
}

function ActionBtn({
  onClick,
  disabled,
  bg,
  hoverBg,
  border,
  shadow,
  icon,
  active,
  children,
}: ActionBtnProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      onClick={disabled ? undefined : onClick}
      whileTap={disabled ? {} : { scale: 0.983 }}
      transition={{ duration: 0.18 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: "100%",
        height: "44px",
        borderRadius: "8px",
        background: hovered && !disabled ? hoverBg : bg,
        border: border ?? "none",
        boxShadow: shadow ?? "none",
        color: T.text,
        fontFamily: T.fontTight,
        fontWeight: 600,
        fontSize: "14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        cursor: disabled ? "not-allowed" : "pointer",
        outline: active ? `2px solid rgba(247,198,199,0.70)` : "none",
        outlineOffset: "2px",
        opacity: disabled ? 0.45 : 1,
        transition: "background 180ms ease, opacity 180ms ease",
        letterSpacing: "0.005em",
      }}
    >
      {icon}
      {children}
    </motion.button>
  );
}

/* ════════════════════════════════════════════════════
   SHARE PANEL
════════════════════════════════════════════════════ */
interface SharePanelProps {
  url: string;
  onCopySuccess: () => void;
  onClose: () => void;
}

function SharePanel({ url, onCopySuccess, onClose }: SharePanelProps) {
  type CopyStatus = "idle" | "copied" | "failed";
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const [boothCopyStatus, setBoothCopyStatus] = useState<CopyStatus>("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  const BOOTH_URL = "https://booth-dap.figma.site/";

  /* ── execCommand fallback ── */
  const execCommandFallback = (text: string): boolean => {
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
      document.body.appendChild(el);
      el.focus();
      el.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  };

  /* ── Generic copy util ── */
  const copyText = async (
    text: string,
    setStatus: (s: CopyStatus) => void,
    onSuccess?: () => void
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      onSuccess?.();
      setTimeout(() => setStatus("idle"), 2400);
      return;
    } catch { /* fall through */ }
    const ok = execCommandFallback(text);
    if (ok) {
      setStatus("copied");
      onSuccess?.();
      setTimeout(() => setStatus("idle"), 2400);
    } else {
      setStatus("failed");
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
    }
  };

  /* ── Copy handlers ── */
  const handleCopy = useCallback(async () => {
    await copyText(url, setCopyStatus, onCopySuccess);
  }, [url, onCopySuccess]);

  const handleBoothCopy = useCallback(async () => {
    await copyText(BOOTH_URL, setBoothCopyStatus);
  }, []);

  const isFailed = copyStatus === "failed";
  const isCopied = copyStatus === "copied";
  const boothIsCopied = boothCopyStatus === "copied";

  return (
    <div
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: "11px",
        padding: "14px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ fontFamily: T.fontBody, fontSize: "11px", color: T.textMuted, margin: 0, letterSpacing: "0.01em" }}>
          Copy link to share your strip
        </p>
        <motion.button
          onClick={onClose}
          whileTap={{ scale: 0.90 }}
          style={{
            width: "20px", height: "20px",
            borderRadius: "50%",
            background: "rgba(0,0,0,0.05)",
            border: "none",
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            outline: "none", flexShrink: 0,
            transition: "background 150ms ease",
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,0,0,0.10)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,0,0,0.05)"; }}
        >
          <X size={10} color="rgba(0,0,0,0.40)" strokeWidth={2.5} />
        </motion.button>
      </div>

      {/* ── Strip URL row ── */}
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <input
          ref={inputRef}
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          style={{
            flex: 1, height: "36px",
            background: isFailed ? "rgba(200,80,80,0.05)" : T.bg,
            border: `1px solid ${isFailed ? "rgba(200,80,80,0.25)" : T.border}`,
            borderRadius: "7px",
            padding: "0 10px",
            fontFamily: T.fontMono,
            fontSize: "10.5px",
            color: isFailed ? "rgba(160,50,50,0.70)" : "rgba(0,0,0,0.45)",
            letterSpacing: "-0.01em",
            outline: "none", cursor: "text",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            transition: "border-color 200ms ease, background 200ms ease, color 200ms ease",
          }}
        />
        <CopyIconBtn onClick={handleCopy} isCopied={isCopied} isFailed={isFailed} />
      </div>

      {/* ── Divider ── */}
      <div style={{ height: "1px", background: T.borderMid }} />

      {/* ── Share and ask for a dap ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <p style={{ fontFamily: T.fontBody, fontSize: "11px", color: T.textMuted, margin: 0, letterSpacing: "0.01em" }}>
          share and ask for a dap
        </p>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <input
            readOnly
            value={BOOTH_URL}
            onFocus={(e) => e.currentTarget.select()}
            style={{
              flex: 1, height: "34px",
              background: T.bg,
              border: `1px solid ${T.border}`,
              borderRadius: "7px",
              padding: "0 10px",
              fontFamily: T.fontMono,
              fontSize: "10.5px",
              color: "rgba(0,0,0,0.38)",
              letterSpacing: "-0.01em",
              outline: "none", cursor: "text",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}
          />
          <CopyIconBtn onClick={handleBoothCopy} isCopied={boothIsCopied} isFailed={false} />
        </div>
      </div>

      {/* Failure hint */}
      <AnimatePresence>
        {isFailed && (
          <motion.p
            key="fail-hint"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            style={{
              fontFamily: T.fontBody, fontSize: "11px",
              color: "rgba(160,50,50,0.75)",
              margin: 0, letterSpacing: "0.005em", lineHeight: 1.5,
            }}
          >
            Copy failed. Tap and hold to copy.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Shared copy icon button ── */
function CopyIconBtn({
  onClick, isCopied, isFailed,
}: { onClick: () => void; isCopied: boolean; isFailed: boolean }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      style={{
        width: "36px", height: "36px",
        flexShrink: 0,
        borderRadius: "7px",
        background: isCopied
          ? "rgba(26,107,74,0.10)"
          : isFailed
          ? "rgba(200,80,80,0.08)"
          : T.peachLight,
        border: `1px solid ${
          isCopied
            ? "rgba(26,107,74,0.25)"
            : isFailed
            ? "rgba(200,80,80,0.22)"
            : T.peachBorder
        }`,
        cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center",
        outline: "none",
        transition: "background 200ms ease, border-color 200ms ease",
      }}
      onMouseEnter={(e) => {
        if (isCopied || isFailed) return;
        (e.currentTarget as HTMLButtonElement).style.background = "rgba(247,198,199,0.50)";
      }}
      onMouseLeave={(e) => {
        if (isCopied || isFailed) return;
        (e.currentTarget as HTMLButtonElement).style.background = T.peachLight;
      }}
    >
      <AnimatePresence mode="wait">
        {isCopied ? (
          <motion.div key="check" initial={{ scale: 0.55, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.55, opacity: 0 }} transition={{ duration: 0.2 }}>
            <Check size={13} color="#1A6B4A" strokeWidth={2.5} />
          </motion.div>
        ) : (
          <motion.div key="copy" initial={{ scale: 0.55, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.55, opacity: 0 }} transition={{ duration: 0.2 }}>
            <Copy size={13} color={isFailed ? "rgba(160,50,50,0.60)" : T.text} strokeWidth={2} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* ════════════════════════════════════════════════════
   RETAKE BUTTON
════════════════════════════════════════════════════ */
function RetakeButton({ onClick }: { onClick: () => void }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.985 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: "100%",
        height: "40px",
        background: "transparent",
        border: "none",
        cursor: "pointer",
        fontFamily: T.fontBody,
        fontWeight: 400,
        fontSize: "13px",
        color: hovered ? T.peach : "rgba(0,0,0,0.40)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "7px",
        outline: "none",
        transition: "color 200ms ease",
        borderRadius: "6px",
        letterSpacing: "0.005em",
      }}
    >
      <RotateCcw
        size={13}
        strokeWidth={2}
        color={hovered ? T.peach : "rgba(0,0,0,0.35)"}
        style={{ transition: "color 200ms ease" }}
      />
      Retake photos
    </motion.button>
  );
}

/* ════════════════════════════════════════════════════
   METADATA ROW
════════════════════════════════════════════════════ */
function MetaRow({
  frames,
  gridCount,
  hasFrames,
}: {
  frames: string[];
  gridCount: number;
  hasFrames: boolean;
}) {
  const metaColor = "rgba(0,0,0,0.40)";
  const iconColor = "rgba(0,0,0,0.35)";

  return (
    <div
      style={{
        marginTop: "20px",
        paddingTop: "16px",
        borderTop: "1px solid rgba(0,0,0,0.06)",
        display: "flex",
        alignItems: "center",
        gap: "18px",
        flexWrap: "wrap",
      }}
    >
      <MetaChip icon={<Camera size={11} color={iconColor} strokeWidth={2} />} color={metaColor}>
        {hasFrames ? `${frames.length} of ${gridCount} frames` : `${gridCount}-frame layout`}
      </MetaChip>

      <MetaChip icon={<Clock size={11} color={iconColor} strokeWidth={2} />} color={metaColor}>
        {TIME_LABEL}
      </MetaChip>

      {hasFrames && (
        <MetaChip icon={<Instagram size={11} color={iconColor} strokeWidth={2} />} color={metaColor}>
          JPEG · HD
        </MetaChip>
      )}
    </div>
  );
}

function MetaChip({
  icon,
  color,
  children,
}: {
  icon: ReactNode;
  color: string;
  children: ReactNode;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
      {icon}
      <span
        style={{
          fontFamily: T.fontBody,
          fontSize: "11px",
          color,
          letterSpacing: "0.01em",
        }}
      >
        {children}
      </span>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   TOAST
════════════════════════════════════════════════════ */
function ToastItem({ message, icon }: { message: string; icon?: Toast["icon"] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.96 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: "#FFFFFF",
        border: "1px solid rgba(0,0,0,0.08)",
        borderRadius: "10px",
        boxShadow: "0 8px 30px rgba(0,0,0,0.10)",
        padding: "10px 16px",
        display: "flex",
        alignItems: "center",
        gap: "9px",
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}
    >
      {icon === "check" && (
        <div
          style={{
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            background: T.peach,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Check size={11} color="#FFFFFF" strokeWidth={3} />
        </div>
      )}
      {icon === "error" && (
        <div
          style={{
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            background: "#EFEAE4",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <X size={11} color="rgba(0,0,0,0.50)" strokeWidth={3} />
        </div>
      )}
      <span
        style={{
          fontFamily: T.fontBody,
          fontSize: "13px",
          fontWeight: 500,
          color: T.text,
          letterSpacing: "0.005em",
        }}
      >
        {message}
      </span>
    </motion.div>
  );
}