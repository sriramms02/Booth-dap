import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Camera, Instagram } from "lucide-react";
import { Wordmark } from "./Wordmark";

/* ─── Design tokens — tuned for vintage tactile feel ─── */
const T = {
  bg: "#FAF7F2",
  surface: "#FFFDF9",
  text: "#1A1A1A",
  textSoft: "rgba(26,26,26,0.48)",
  textMuted: "rgba(26,26,26,0.28)",
  border: "rgba(26,26,26,0.10)",
  borderSelected: "rgba(139,115,85,0.36)",

  // Accent palette — applied subtly as tinted backgrounds
  paleBlueCard: "rgba(201,214,223,0.14)",   // default card fill
  peachCard:    "rgba(250,212,192,0.22)",   // selected card fill
  peachBorder:  "rgba(196,155,122,0.40)",

  // Strip rect fills
  defaultRect:  "rgba(26,26,26,0.08)",
  peachRect:    "#EAC9AF",   // selected — warm peach strip
  blueRect:     "#BFD0D9",   // 3-strip classic
  lavRect:      "#C9C0D8",   // 6-strip full set

  // Warm tan — primary action
  tan:          "#8B7355",
  tanHover:     "#7A6347",
  tanLight:     "rgba(139,115,85,0.09)",
  tanBorder:    "rgba(139,115,85,0.24)",

  // Shadows — paper-like, no glow
  cardShadow:   "0 1px 3px rgba(26,26,26,0.07), 0 4px 12px rgba(26,26,26,0.05)",
  cardInner:    "inset 0 1px 0 rgba(255,255,255,0.85)",
  selectedShadow: "0 2px 8px rgba(139,115,85,0.12)",
  btnShadow:    "0 1px 4px rgba(139,115,85,0.20), 0 2px 12px rgba(139,115,85,0.14)",

  // Radius — reduced, tactile
  cardRadius:   "10px",
  btnRadius:    "8px",
  stripRadius:  "2px",

  fontTight: "'Plus Jakarta Sans', sans-serif",
  fontBody:  "'Inter', sans-serif",
  fontSerif: "'Cormorant Garamond', Georgia, serif",
};

type GridCount = 3 | 4 | 5;

interface StripCard {
  count: GridCount;
  label: string;
  selectedColor: string;
  frameAccent: string;
}

const STRIP_CARDS: StripCard[] = [
  { count: 3, label: "lite", selectedColor: T.blueRect,  frameAccent: "rgba(191,208,217,0.55)" },
  { count: 4, label: "core", selectedColor: T.peachRect, frameAccent: "rgba(234,201,175,0.55)" },
  { count: 5, label: "max",  selectedColor: T.lavRect,   frameAccent: "rgba(201,192,216,0.55)" },
];

/* ─── Frame dimensions — strict 4:3 ratio ─── */
const FRAME_W = 50;
const FRAME_H = Math.round(FRAME_W * 0.75); // = 37px (4:3)
const FRAME_GAP = 6;
const STRIP_INNER_PAD_X = 6;
const STRIP_INNER_PAD_Y = 7;

function stripContainerHeight(count: number) {
  return count * FRAME_H + (count - 1) * FRAME_GAP + STRIP_INNER_PAD_Y * 2;
}

function cardHeight(count: number) {
  return stripContainerHeight(count) + 20 + 10 + 28;
}

export function LandingPage() {
  const [selected, setSelected] = useState<GridCount>(4);
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/capture", { state: { gridCount: selected } });
  };

  return (
    <div
      style={{
        backgroundColor: T.bg,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
        fontFamily: T.fontBody,
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* Very subtle warm radial tint */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          background:
            "radial-gradient(ellipse 640px 420px at 50% 36%, rgba(250,212,192,0.16) 0%, transparent 100%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Main column */}
      <div
        style={{
          maxWidth: "440px",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "40px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* ── Section 1: Wordmark ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <Wordmark theme="light" size={26} />
        </motion.div>

        {/* ── Section 2: Hero ── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          style={{ textAlign: "center" }}
        >
          <h1
            style={{
              fontFamily: T.fontTight,
              fontWeight: 700,
              fontSize: "clamp(36px, 8vw, 52px)",
              color: T.text,
              letterSpacing: "-0.025em",
              lineHeight: 1.08,
              margin: 0,
            }}
          >
            Don't pose.
            <br />
            Just show up.
          </h1>
          <p
            style={{
              fontFamily: T.fontBody,
              fontWeight: 400,
              fontSize: "16px",
              color: T.textSoft,
              marginTop: "12px",
              marginBottom: 0,
              lineHeight: 1.55,
            }}
          >
            Pick a layout and start shooting.
          </p>
        </motion.div>

        {/* ── Section 3: Grid Selector ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: "relative" }}
        >
          <div
            style={{
              display: "flex",
              gap: "10px",
              width: "100%",
              justifyContent: "center",
              overflowX: "auto",
              scrollbarWidth: "none",
              scrollSnapType: "x mandatory",
              WebkitOverflowScrolling: "touch",
            }}
            className="hide-scrollbar"
          >
            {STRIP_CARDS.map((card) => (
              <StripCardItem
                key={card.count}
                card={card}
                isSelected={selected === card.count}
                onSelect={() => setSelected(card.count)}
              />
            ))}
          </div>

          {/* Right-edge fade hint on mobile only */}
          <div
            className="fade-right-mobile"
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: "24px",
              background: `linear-gradient(to left, ${T.bg} 0%, transparent 100%)`,
              pointerEvents: "none",
            }}
          />
        </motion.div>

        {/* ── Section 4: CTA ── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.button
            onClick={handleStart}
            whileHover={{ scale: 1.012 }}
            whileTap={{ scale: 0.982 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: "100%",
              height: "52px",
              borderRadius: T.btnRadius,
              background: T.tan,
              border: `1px solid ${T.tanBorder}`,
              cursor: "pointer",
              fontFamily: T.fontTight,
              fontWeight: 600,
              fontSize: "15px",
              color: "#FFFDF9",
              boxShadow: T.btnShadow,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "9px",
              outline: "none",
              letterSpacing: "0.02em",
              transition: "background 300ms ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = T.tanHover;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = T.tan;
            }}
          >
            <Camera size={16} strokeWidth={2} />
            Let's shoot →
          </motion.button>

          {/* Sub-label */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "5px",
              marginTop: "11px",
            }}
          >
            <span
              style={{
                fontFamily: T.fontBody,
                fontWeight: 400,
                fontSize: "11px",
                color: T.textMuted,
                letterSpacing: "0.01em",
              }}
            >
              camera on. we don't keep your shots.
            </span>
          </div>
        </motion.div>

        {/* ── Footer ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            paddingTop: "4px",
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
              (e.currentTarget as HTMLAnchorElement).style.color = T.tan;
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
        </motion.div>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }

        @media (min-width: 640px) {
          .fade-right-mobile { display: none !important; }
        }

        @media (max-width: 639px) {
          h1 { font-size: clamp(32px, 9vw, 42px) !important; }
        }
      `}</style>
    </div>
  );
}

/* ─── Strip Card ─── */
interface StripCardItemProps {
  card: StripCard;
  isSelected: boolean;
  onSelect: () => void;
}

function StripCardItem({ card, isSelected, onSelect }: StripCardItemProps) {
  const stripH = stripContainerHeight(card.count);
  const cH     = cardHeight(card.count);

  return (
    <motion.div
      className="strip-card-item"
      onClick={onSelect}
      whileHover={{ scale: 1.018 }}
      whileTap={{ scale: 0.982 }}
      transition={{ type: "spring", stiffness: 220, damping: 32 }}
      style={{
        flex: "0 0 auto",
        width: `${FRAME_W + STRIP_INNER_PAD_X * 2 + 28}px`,
        height: `${cH}px`,
        borderRadius: T.cardRadius,
        padding: "14px 10px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "10px",
        cursor: "pointer",
        position: "relative",
        background: isSelected ? T.peachCard : T.paleBlueCard,
        border: isSelected
          ? `1px solid ${T.peachBorder}`
          : `1px solid ${T.border}`,
        boxShadow: isSelected
          ? `${T.selectedShadow}, ${T.cardInner}`
          : `${T.cardShadow}, ${T.cardInner}`,
        transition: "background 350ms ease, border-color 350ms ease, box-shadow 350ms ease",
        scrollSnapAlign: "start",
        userSelect: "none",
      }}
    >
      {/* Selected dot — small brand stamp */}
      <AnimatePresence>
        {isSelected && (
          <motion.div
            key="dot"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            style={{
              position: "absolute",
              top: "9px",
              right: "9px",
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              background: T.tan,
            }}
          />
        )}
      </AnimatePresence>

      {/* ── Mini strip container — printed strip illusion ── */}
      <div
        style={{
          width: `${FRAME_W + STRIP_INNER_PAD_X * 2}px`,
          height: `${stripH}px`,
          background: "#FFFFFF",
          border: "1px solid rgba(26,26,26,0.10)",
          borderRadius: "5px",
          boxShadow: "0 1px 4px rgba(26,26,26,0.08), inset 0 1px 0 rgba(255,255,255,0.90)",
          padding: `${STRIP_INNER_PAD_Y}px ${STRIP_INNER_PAD_X}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: `${FRAME_GAP}px`,
          flexShrink: 0,
          transition: "border-color 350ms ease, box-shadow 350ms ease",
        }}
      >
        {Array.from({ length: card.count }).map((_, i) => (
          <div
            key={i}
            style={{
              width: `${FRAME_W}px`,
              height: `${FRAME_H}px`,
              borderRadius: "4px",
              flexShrink: 0,
              background: isSelected
                ? card.frameAccent
                : "rgba(26,26,26,0.07)",
              transition: "background 350ms ease",
            }}
          />
        ))}
      </div>

      {/* Label */}
      <div
        style={{
          fontFamily: T.fontBody,
          fontWeight: 500,
          fontSize: "11px",
          color: T.text,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          flexShrink: 0,
        }}
      >
        {card.label}
      </div>
    </motion.div>
  );
}