import { useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { X, VideoOff, RefreshCw, Camera, AlertCircle, Instagram } from "lucide-react";
import { Wordmark } from "./Wordmark";

/* ─── Constants ─── */
const CIRCUMFERENCE = 2 * Math.PI * 40;

/* ─── Types ─── */
type CameraStatus =
  | "idle"       // initial — waiting for user to click Enable
  | "requesting" // getUserMedia called, browser dialog open
  | "loading"    // stream granted, video element initialising
  | "active"     // live feed visible, sequence may run
  | "denied"     // permission rejected by user/browser
  | "no-camera"  // no camera hardware found
  | "error";     // unexpected error

type SequencePhase = "get-ready" | "counting" | "between" | "done" | null;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* ────────────────────────── COMPONENT ────────────────────────── */
export function CapturePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const gridCount: number = location.state?.gridCount ?? 4;

  /* ── Refs ── */
  const videoRef      = useRef<HTMLVideoElement>(null);
  const canvasRef     = useRef<HTMLCanvasElement>(null);
  const flashRef      = useRef<HTMLDivElement>(null);
  const streamRef     = useRef<MediaStream | null>(null);
  const cancelledRef  = useRef(false);
  const framesRef     = useRef<string[]>([]);

  /* ── State ── */
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("idle");
  const [sequencePhase, setSequencePhase] = useState<SequencePhase>(null);
  const [countdownNum, setCountdownNum]   = useState<number>(3);
  const [ringKey, setRingKey]             = useState(0);
  const [frames, setFrames]               = useState<string[]>([]);
  const [errorMsg, setErrorMsg]           = useState<string>("");
  const [flashSlot, setFlashSlot]         = useState<number | null>(null);

  /* ── Camera helpers ── */
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  /* ── Flash ── */
  const triggerFlash = () => {
    const el = flashRef.current;
    if (!el) return;
    el.style.transition = "opacity 80ms linear";
    el.style.opacity = "0.92";
    setTimeout(() => {
      el.style.transition = "opacity 320ms ease-out";
      el.style.opacity = "0";
    }, 80);
  };

  /* ── Capture frame ── */
  const captureFrame = useCallback((): string => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return "";
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
    ctx.restore();
    return canvas.toDataURL("image/jpeg", 0.92);
  }, []);

  /* ── Enable camera (user-initiated) ── */
  const handleEnableCamera = async () => {
    setCameraStatus("requesting");
    setErrorMsg("");

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
    } catch (err: any) {
      const name = err?.name ?? "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setCameraStatus("denied");
      } else if (
        name === "NotFoundError" ||
        name === "DevicesNotFoundError" ||
        name === "OverconstrainedError"
      ) {
        setCameraStatus("no-camera");
      } else {
        setErrorMsg(err?.message ?? "An unexpected error occurred.");
        setCameraStatus("error");
      }
      return;
    }

    /* Stream obtained — attach to video */
    setCameraStatus("loading");
    streamRef.current = stream;
    cancelledRef.current = false;
    framesRef.current = [];
    setFrames([]);

    const video = videoRef.current;
    if (video) {
      video.srcObject = stream;
      try {
        await video.play();
      } catch {
        /* play() rejection is non-fatal on some browsers */
      }
    }

    setCameraStatus("active");
  };

  /* ── Retry ── */
  const handleRetry = () => {
    setCameraStatus("idle");
    setErrorMsg("");
    setFrames([]);
    setSequencePhase(null);
    framesRef.current = [];
    cancelledRef.current = true; // stop any lingering sequence
  };

  /* ── Cancel / go back ── */
  const handleCancel = () => {
    cancelledRef.current = true;
    stopCamera();
    navigate("/");
  };

  /* ── Capture sequence (runs once camera goes active) ── */
  const runSequence = useCallback(async () => {
    await sleep(300);
    if (cancelledRef.current) return;

    for (let i = 0; i < gridCount; i++) {
      if (cancelledRef.current) return;

      /* GET READY — first frame only */
      if (i === 0) {
        setSequencePhase("get-ready");
        await sleep(2000);
        if (cancelledRef.current) return;
      }

      /* Countdown 3 → 2 → 1 */
      for (const n of [3, 2, 1]) {
        if (cancelledRef.current) return;
        setCountdownNum(n);
        setSequencePhase("counting");
        setRingKey((k) => k + 1);
        await sleep(1000);
      }

      if (cancelledRef.current) return;

      /* Capture */
      triggerFlash();
      const dataUrl = captureFrame();
      framesRef.current = [...framesRef.current, dataUrl];
      setFrames([...framesRef.current]);

      /* Flash the mini slot */
      const capturedIdx = framesRef.current.length - 1;
      setFlashSlot(capturedIdx);
      setTimeout(() => setFlashSlot(null), 420);

      /* Inter-frame gap / navigate */
      if (i < gridCount - 1) {
        setSequencePhase("between");
        await sleep(900);
      } else {
        setSequencePhase("done");
        await sleep(600);
        if (!cancelledRef.current) {
          stopCamera();
          navigate("/preview", {
            state: { frames: framesRef.current, gridCount },
          });
        }
      }
    }
  }, [gridCount, captureFrame, stopCamera, navigate]);

  /* Start sequence when camera goes active */
  useEffect(() => {
    if (cameraStatus === "active") {
      cancelledRef.current = false;
      runSequence();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraStatus]);

  /* Cleanup on unmount */
  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Derived ── */
  const isLive = cameraStatus === "active";

  const getSlotState = (index: number): "empty" | "active" | "captured" => {
    if (index < frames.length) return "captured";
    if (index === frames.length && sequencePhase === "counting") return "active";
    return "empty";
  };

  const displayFrameNum = Math.min(frames.length + 1, gridCount);

  /* ────────────────────────── RENDER ────────────────────────── */
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "#0B0B0F",
        overflow: "hidden",
      }}
    >
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {/* ── LAYER 1: Camera feed (always in DOM, visible only when active) ── */}
      <video
        ref={videoRef}
        muted
        autoPlay
        playsInline
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scaleX(-1)",
          zIndex: 1,
          opacity: isLive ? 1 : 0,
          transition: "opacity 600ms ease",
        }}
      />

      {/* ── LAYER 2: Vignette (only meaningful when camera is live) ── */}
      {isLive && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at center, transparent 35%, rgba(11,11,15,0.75) 100%)",
            pointerEvents: "none",
            zIndex: 2,
          }}
        />
      )}

      {/* ── LAYER 3: Flash overlay ── */}
      <div
        ref={flashRef}
        style={{
          position: "fixed",
          inset: 0,
          background: "#FFFFFF",
          opacity: 0,
          pointerEvents: "none",
          zIndex: 10000,
        }}
      />

      {/* ── PERMISSION / STATUS OVERLAYS (shown when camera not live) ── */}
      <AnimatePresence mode="wait">
        {/* IDLE — Enable Camera CTA */}
        {cameraStatus === "idle" && (
          <StatusCard key="idle">
            <IconBadge color="rgba(139,115,85,0.15)" icon={
              <Camera size={28} color="#8B7355" strokeWidth={1.6} />
            } />
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "center" }}>
              <h2 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700,
                fontSize: "22px",
                color: "#FFFFFF",
                margin: 0,
                letterSpacing: "-0.01em",
              }}>
                Ready to shoot?
              </h2>
              <p style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 400,
                fontSize: "13px",
                color: "rgba(255,255,255,0.45)",
                lineHeight: 1.65,
                margin: 0,
                maxWidth: "260px",
              }}>
                camera on. we don't keep your shots.
              </p>
            </div>
            <ActionButton
              onClick={handleEnableCamera}
              color="#8B7355"
              hoverColor="#7A6347"
              icon={<Camera size={15} strokeWidth={2} />}
            >
              Turn camera on →
            </ActionButton>
            <button
              onClick={handleCancel}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontFamily: "'Inter', sans-serif",
                fontSize: "12px",
                color: "rgba(255,255,255,0.28)",
                padding: "4px 8px",
                letterSpacing: "0.01em",
                transition: "color 200ms ease",
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.55)")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.28)")
              }
            >
              go back
            </button>
          </StatusCard>
        )}

        {/* REQUESTING — Waiting for browser permission dialog */}
        {cameraStatus === "requesting" && (
          <StatusCard key="requesting">
            <PulsingDots />
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "center" }}>
              <h2 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 600,
                fontSize: "20px",
                color: "#FFFFFF",
                margin: 0,
              }}>
                Waiting for permission
              </h2>
              <p style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
                color: "rgba(255,255,255,0.40)",
                margin: 0,
                lineHeight: 1.6,
              }}>
                Allow camera access in the browser dialog to continue.
              </p>
            </div>
          </StatusCard>
        )}

        {/* LOADING — Stream attached, initialising */}
        {cameraStatus === "loading" && (
          <StatusCard key="loading">
            <PulsingDots color="#8B7355" />
            <p style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 500,
              fontSize: "15px",
              color: "rgba(255,255,255,0.55)",
              margin: 0,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}>
              Starting camera…
            </p>
          </StatusCard>
        )}

        {/* DENIED — Permission blocked */}
        {cameraStatus === "denied" && (
          <StatusCard key="denied">
            <IconBadge color="rgba(196,131,122,0.14)" icon={
              <VideoOff size={26} color="#C4837A" strokeWidth={1.6} />
            } />
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "center" }}>
              <h2 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700,
                fontSize: "20px",
                color: "#FFFFFF",
                margin: 0,
              }}>
                Camera access blocked
              </h2>
              <p style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
                color: "rgba(255,255,255,0.40)",
                lineHeight: 1.65,
                margin: 0,
              }}>
                Your browser is blocking camera access.
              </p>
            </div>
            {/* Step hints */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%" }}>
              <StepHint number="1">Click the camera icon in your browser's address bar</StepHint>
              <StepHint number="2">Set camera permission to <strong style={{ color: "rgba(255,255,255,0.75)" }}>Allow</strong></StepHint>
              <StepHint number="3">Hit <strong style={{ color: "rgba(255,255,255,0.75)" }}>Try Again</strong> below</StepHint>
            </div>
            <ActionButton
              onClick={handleRetry}
              color="rgba(255,255,255,0.10)"
              hoverColor="rgba(255,255,255,0.16)"
              border="1px solid rgba(255,255,255,0.14)"
              icon={<RefreshCw size={13} strokeWidth={2} />}
            >
              Try Again
            </ActionButton>
          </StatusCard>
        )}

        {/* NO CAMERA — Hardware not found */}
        {cameraStatus === "no-camera" && (
          <StatusCard key="no-camera">
            <IconBadge color="rgba(201,214,223,0.10)" icon={
              <VideoOff size={26} color="#C9D6DF" strokeWidth={1.6} />
            } />
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "center" }}>
              <h2 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700,
                fontSize: "20px",
                color: "#FFFFFF",
                margin: 0,
              }}>
                No camera detected
              </h2>
              <p style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
                color: "rgba(255,255,255,0.40)",
                lineHeight: 1.65,
                margin: 0,
              }}>
                No camera device was found on this device.
                Make sure a camera is connected and try again.
              </p>
            </div>
            <ActionButton
              onClick={handleCancel}
              color="rgba(255,255,255,0.08)"
              hoverColor="rgba(255,255,255,0.14)"
              border="1px solid rgba(255,255,255,0.12)"
            >
              Go Back
            </ActionButton>
          </StatusCard>
        )}

        {/* ERROR — Unexpected */}
        {cameraStatus === "error" && (
          <StatusCard key="error">
            <IconBadge color="rgba(196,131,122,0.14)" icon={
              <AlertCircle size={26} color="#C4837A" strokeWidth={1.6} />
            } />
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "center" }}>
              <h2 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700,
                fontSize: "20px",
                color: "#FFFFFF",
                margin: 0,
              }}>
                Something went wrong
              </h2>
              {errorMsg && (
                <p style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.35)",
                  lineHeight: 1.6,
                  margin: 0,
                }}>
                  {errorMsg}
                </p>
              )}
            </div>
            <ActionButton
              onClick={handleRetry}
              color="rgba(255,255,255,0.10)"
              hoverColor="rgba(255,255,255,0.16)"
              border="1px solid rgba(255,255,255,0.14)"
              icon={<RefreshCw size={13} strokeWidth={2} />}
            >
              Try Again
            </ActionButton>
          </StatusCard>
        )}
      </AnimatePresence>

      {/* ── LAYER 4: Countdown display (only when live) ── */}
      {isLive && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 20,
          }}
        >
          <AnimatePresence mode="wait">
            {sequencePhase === "get-ready" && (
              <motion.div
                key="get-ready"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 600,
                  fontSize: "18px",
                  color: "rgba(255,255,255,0.60)",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                }}
              >
                Get Ready
              </motion.div>
            )}

            {sequencePhase === "counting" && (
              <motion.div
                key="counting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                {/* Progress ring */}
                <svg width="96" height="96" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="48" cy="48" r="40" fill="none"
                    stroke="rgba(255,255,255,0.10)" strokeWidth="2" />
                  <motion.circle
                    key={ringKey}
                    cx="48" cy="48" r="40" fill="none"
                    stroke="#7C5CFF" strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={CIRCUMFERENCE}
                    initial={{ strokeDashoffset: 0 }}
                    animate={{ strokeDashoffset: CIRCUMFERENCE }}
                    transition={{ duration: 1, ease: "linear" }}
                  />
                </svg>

                {/* Number */}
                <AnimatePresence mode="wait">
                  <motion.span
                    key={countdownNum}
                    initial={{ scale: 1.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.38, ease: [0.34, 1.56, 0.64, 1] }}
                    style={{
                      fontFamily: "'JetBrains Mono', 'Courier New', monospace",
                      fontWeight: 800,
                      fontSize: "clamp(80px, 18vw, 130px)",
                      color: "#FFFFFF",
                      fontVariantNumeric: "tabular-nums",
                      lineHeight: 1,
                      textShadow: "0 0 48px rgba(124,92,255,0.45)",
                      display: "block",
                      marginTop: "-8px",
                    }}
                  >
                    {countdownNum}
                  </motion.span>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── LAYER 5: Bottom-center progress strip (shown when live) ── */}
      <AnimatePresence>
        {isLive && (
          <motion.div
            key="progress-strip"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "absolute",
              bottom: "40px",
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: "10px",
              zIndex: 30,
            }}
          >
            {Array.from({ length: gridCount }).map((_, i) => (
              <MiniFrameSlot
                key={i}
                state={getSlotState(i)}
                thumbnail={frames[i] ?? null}
                isFlashing={flashSlot === i}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── LAYER 6: Top HUD ── */}
      <div
        style={{
          position: "absolute",
          top: 0, left: 0, right: 0,
          padding: "20px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 50,
        }}
      >
        {/* Wordmark */}
        <Wordmark theme="dark" size={20} />

        {/* Right: progress + cancel */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {isLive && (
            <motion.span
              key={displayFrameNum}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                fontSize: "14px",
                color: "rgba(255,255,255,0.40)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {displayFrameNum} / {gridCount}
            </motion.span>
          )}

          {/* Cancel */}
          <motion.button
            onClick={handleCancel}
            whileTap={{ scale: 0.90 }}
            transition={{ duration: 0.15 }}
            style={{
              width: "32px", height: "32px",
              borderRadius: "50%",
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.10)",
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              outline: "none",
              transition: "background 200ms ease, border-color 200ms ease",
              padding: 0,
            }}
            onMouseEnter={(e) => {
              const b = e.currentTarget as HTMLButtonElement;
              b.style.background = "rgba(255,255,255,0.08)";
              b.style.borderColor = "rgba(255,255,255,0.20)";
            }}
            onMouseLeave={(e) => {
              const b = e.currentTarget as HTMLButtonElement;
              b.style.background = "transparent";
              b.style.borderColor = "rgba(255,255,255,0.10)";
            }}
          >
            <X size={14} color="rgba(255,255,255,0.40)" strokeWidth={2} />
          </motion.button>
        </div>
      </div>

      {/* ── Responsive styles ── */}
      <style>{`
        @media (max-width: 767px) {
          .mini-frame-slot {
            width: 38px !important;
            height: 50px !important;
          }
        }
      `}</style>

      {/* ── Footer ── */}
      <div
        style={{
          position: "absolute",
          bottom: "14px",
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "6px",
          zIndex: 5,
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 400,
            fontSize: "12px",
            color: "rgba(255,255,255,0.25)",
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
            color: "rgba(255,255,255,0.25)",
            textDecoration: "none",
            pointerEvents: "all",
          }}
        >
          <Instagram size={14} strokeWidth={1.8} />
          <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: "12px", letterSpacing: "0.01em" }}>
            @sriirmm
          </span>
        </a>
      </div>
    </div>
  );
}

/* ────────────────────────── SUB-COMPONENTS ────────────────────────── */

/* Animated status card wrapper */
function StatusCard({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 40,
        padding: "24px",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.97 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width: "100%",
          maxWidth: "340px",
          background: "rgba(18,18,24,0.95)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "16px",
          padding: "36px 28px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          textAlign: "center",
          boxShadow: "0 24px 64px rgba(0,0,0,0.60)",
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* Icon badge */
function IconBadge({ color, icon }: { color: string; icon: ReactNode }) {
  return (
    <div style={{
      width: "60px", height: "60px",
      borderRadius: "16px",
      background: color,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}>
      {icon}
    </div>
  );
}

/* Pulsing three-dot loader */
function PulsingDots({ color = "rgba(255,255,255,0.30)" }: { color?: string }) {
  return (
    <div style={{ display: "flex", gap: "6px", alignItems: "center", height: "20px" }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1, 0.8] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeInOut",
          }}
          style={{
            width: "6px", height: "6px",
            borderRadius: "50%",
            background: color,
          }}
        />
      ))}
    </div>
  );
}

/* Action button */
interface ActionButtonProps {
  onClick: () => void;
  color: string;
  hoverColor: string;
  border?: string;
  icon?: ReactNode;
  children: ReactNode;
}
function ActionButton({ onClick, color, hoverColor, border, icon, children }: ActionButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.012 }}
      whileTap={{ scale: 0.978 }}
      transition={{ duration: 0.2 }}
      style={{
        width: "100%",
        height: "46px",
        borderRadius: "10px",
        background: color,
        border: border ?? "none",
        cursor: "pointer",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontWeight: 600,
        fontSize: "14px",
        color: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        outline: "none",
        letterSpacing: "0.01em",
        transition: "background 200ms ease",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = hoverColor;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = color;
      }}
    >
      {icon}
      {children}
    </motion.button>
  );
}

/* Permission step hint */
function StepHint({ number, children }: { number: string; children: ReactNode }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "flex-start",
      gap: "10px",
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: "8px",
      padding: "10px 12px",
      textAlign: "left",
    }}>
      <span style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "11px",
        color: "rgba(255,255,255,0.25)",
        flexShrink: 0,
        marginTop: "1px",
        letterSpacing: "0.02em",
      }}>
        {number}.
      </span>
      <span style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: "12px",
        color: "rgba(255,255,255,0.45)",
        lineHeight: 1.55,
      }}>
        {children}
      </span>
    </div>
  );
}

/* Frame slot */
interface FrameSlotProps {
  state: "empty" | "active" | "captured";
  thumbnail: string | null;
}
function FrameSlot({ state, thumbnail }: FrameSlotProps) {
  const isActive   = state === "active";
  const isCaptured = state === "captured";

  return (
    <motion.div
      animate={isActive ? { scale: [1, 1.04, 1] } : { scale: 1 }}
      transition={
        isActive
          ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
          : { duration: 0.2 }
      }
      className="capture-slot"
      style={{
        width: "80px", height: "60px",
        borderRadius: "10px",
        overflow: "hidden",
        position: "relative",
        flexShrink: 0,
        border: isActive
          ? "1.5px solid #7C5CFF"
          : isCaptured
          ? "1px solid rgba(255,255,255,0.18)"
          : "1px dashed rgba(255,255,255,0.10)",
        background: isCaptured ? "transparent" : "rgba(255,255,255,0.03)",
        boxShadow: isActive ? "0 0 14px rgba(124,92,255,0.35)" : "none",
        transition: "border 200ms ease, box-shadow 200ms ease",
      }}
    >
      <AnimatePresence>
        {isCaptured && thumbnail && (
          <motion.img
            key="thumb"
            src={thumbnail}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            style={{
              position: "absolute", inset: 0,
              width: "100%", height: "100%",
              objectFit: "cover",
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* Mini frame slot */
interface MiniFrameSlotProps {
  state: "empty" | "active" | "captured";
  thumbnail: string | null;
  isFlashing: boolean;
}
function MiniFrameSlot({ state, thumbnail, isFlashing }: MiniFrameSlotProps) {
  const isActive   = state === "active";
  const isCaptured = state === "captured";

  return (
    <motion.div
      initial={isCaptured ? { scale: 0.95, opacity: 0 } : { scale: 1, opacity: 1 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="mini-frame-slot"
      style={{
        width: "48px",
        height: "64px",
        borderRadius: "7px",
        overflow: "hidden",
        position: "relative",
        flexShrink: 0,
        border: isActive
          ? "1.5px solid rgba(255,255,255,0.60)"
          : isCaptured
          ? "1px solid rgba(255,255,255,0.18)"
          : "1px dashed rgba(255,255,255,0.22)",
        background: isCaptured
          ? "transparent"
          : "rgba(239,234,228,0.07)",
        boxShadow: isActive
          ? "0 0 0 3px rgba(255,255,255,0.10), 0 2px 12px rgba(0,0,0,0.30)"
          : isCaptured
          ? "0 2px 8px rgba(0,0,0,0.20)"
          : "none",
        transition: "border 200ms ease, box-shadow 200ms ease, background 200ms ease",
      }}
    >
      {/* Active pulse ring */}
      {isActive && (
        <motion.div
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(255,255,255,0.06)",
            borderRadius: "6px",
            pointerEvents: "none",
            zIndex: 2,
          }}
        />
      )}

      {/* Thumbnail (captured state) */}
      <AnimatePresence>
        {isCaptured && thumbnail && (
          <motion.img
            key="thumb"
            src={thumbnail}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "absolute", inset: 0,
              width: "100%", height: "100%",
              objectFit: "cover",
            }}
          />
        )}
      </AnimatePresence>

      {/* Flash burst overlay (fires on capture) */}
      <AnimatePresence>
        {isFlashing && (
          <motion.div
            key="slot-flash"
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: "easeOut" }}
            style={{
              position: "absolute",
              inset: 0,
              background: "#FFFFFF",
              borderRadius: "6px",
              pointerEvents: "none",
              zIndex: 5,
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}