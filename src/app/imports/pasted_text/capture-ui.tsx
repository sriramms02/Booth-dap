CONTEXT (carry forward from Page 1)
Design system, colors, and typography are already established.
This is Page 2 of 3: Landing → [Capture] → Preview
State coming in: gridCount (3 | 4 | 6)

PAGE 2 — CAPTURE
LAYOUT
Full viewport. No scroll. No overflow.
Background: #0B0B0F.
Layer order (back to front):

<video> — full bleed camera feed
Vignette overlay
Flash overlay
Countdown display
Grid sidebar
Top HUD


LAYER 1 — CAMERA FEED
<video> element:
Position: absolute inset 0
Width: 100%, Height: 100%
Object-fit: cover
Transform: scaleX(-1)  ← mirror for natural selfie view
Muted, autoplay, playsinline
z-index: 1
When camera is loading: show solid #0B0B0F background (no spinner).

LAYER 2 — VIGNETTE
Position: absolute inset 0
Pointer-events: none
z-index: 2
Background: radial-gradient(ellipse at center,
transparent 35%,
rgba(11,11,15,0.75) 100%)

LAYER 3 — FLASH OVERLAY
id="flash-overlay"
Position: fixed inset 0
Background: #FFFFFF
Opacity: 0 (default — invisible)
Pointer-events: none
z-index: 9999
ON CAPTURE EVENT:
Animate opacity 0 → 0.92 in 80ms (instant in)
Then opacity 0.92 → 0 in 320ms (slow fade out)
Use GSAP or CSS keyframe animation.
Trigger once per frame capture.

LAYER 4 — COUNTDOWN DISPLAY
Position: absolute inset 0
Display: flex, items-center, justify-center
Pointer-events: none
z-index: 20
This layer has 2 states that swap with AnimatePresence:
STATE A — "GET READY" (shows for 2000ms before frame 1 only):
Text: "GET READY"
Font: Inter Tight 600 18px rgba(255,255,255,0.60)
Letter-spacing: 0.16em
Text-transform: uppercase
Animate in: opacity 0→1, translateY 8→0, 300ms
STATE B — COUNTING (shows during 3, 2, 1 — 1000ms each):
Flex column, items-center, gap 12px
PROGRESS RING (above number):
SVG 96×96px. Rotate -90deg (arc starts at top).
Outer circle: r=40, stroke rgba(255,255,255,0.10), stroke-width 2, fill none
Progress arc: r=40, stroke #7C5CFF, stroke-width 2.5,
stroke-linecap round, fill none
Animation: stroke-dasharray = circumference (~251px)
stroke-dashoffset animates 0 → 251 over 1000ms linear
Resets on each new number.
NUMBER (id="countdown-number"):
Font: JetBrains Mono 800
Size: clamp(80px, 18vw, 130px)
Color: #FFFFFF
Tabular-nums
text-shadow: 0 0 48px rgba(124,92,255,0.45)
Animate each number change:
  From: scale 1.5, opacity 0
  To:   scale 1.0, opacity 1
  Duration: 380ms, easing: back.out(1.7)
  Use GSAP gsap.fromTo on #countdown-number
BETWEEN STATES: AnimatePresence mode="wait"
Exit: opacity 0, scale 0.8, 200ms

LAYER 5 — GRID SIDEBAR (frame thumbnails)
Shows N frame slots matching gridCount.
Each slot fills in order as photos are captured.
DESKTOP (md+ ≥768px):
Position: absolute right 24px, top 50%, translateY -50%
Flex column, gap 10px
z-index: 30
MOBILE (<768px):
Position: absolute bottom 28px, left 50%, translateX -50%
Flex row, gap 8px
z-index: 30
EACH FRAME SLOT:
Desktop:  width 80px,  height 60px
Mobile:   width 52px,  height 40px
Radius: 12px
Overflow: hidden
STATE — EMPTY (not yet captured):
Background: rgba(255,255,255,0.04)
Border: 1px dashed rgba(255,255,255,0.12)
STATE — ACTIVE (currently counting down):
Border: 1.5px solid #7C5CFF
Box-shadow: 0 0 14px rgba(124,92,255,0.35)
Pulsing scale animation: 1.0 → 1.04 → 1.0, 1.2s loop, ease-in-out
STATE — CAPTURED (photo taken):
Border: 1px solid rgba(255,255,255,0.20)
Shows <img> thumbnail:
Width/height: 100%, object-fit cover
Transform: scaleX(-1) (match mirrored preview)
Animate in: translateY 8→0, opacity 0→1, 280ms ease-out
All transitions between states: 200ms.

LAYER 6 — TOP HUD
Position: absolute top 0 left 0 right 0
Padding: 20px 24px
Flex row, items-center, justify-between
z-index: 30
LEFT:
"boothy"
Font: Inter Tight 500 14px
Color: rgba(255,255,255,0.30)
Letter-spacing: 0.12em
Text-transform: uppercase
RIGHT (flex row, gap 16px, items-center):
Progress label:
"{currentFrame + 1} / {gridCount}"
Font: Inter 500 14px rgba(255,255,255,0.45)
Tabular-nums (no layout shift as number changes)
Cancel button:
32×32px circle
Background: transparent
Border: 1px solid rgba(255,255,255,0.10)
Icon: X (Lucide, 14px) rgba(255,255,255,0.30)
Hover: icon white, background rgba(255,255,255,0.08)
Tap: scale 0.92
Transition: 200ms
On click → stop camera stream → navigate to Landing (Page 1)

CAMERA PERMISSION ERROR STATE
Replaces camera feed when getUserMedia is denied.
Position: absolute inset 0, flex items-center justify-center, z-index 20.
CARD:
Width: 360px max (full width on mobile with 24px padding)
Background: rgba(26,26,36,0.90)
Backdrop-filter: blur(16px)
Border: 1px solid rgba(255,255,255,0.08)
Radius: 20px
Padding: 40px 32px
Flex column, items-center, gap 20px, text-center
Animate in: opacity 0→1, scale 0.94→1, 350ms ease-out
ICON CONTAINER:
56×56px, radius 16px
Background: rgba(124,92,255,0.12)
VideoOff icon (Lucide, 24px) color #7C5CFF
HEADING:
"Camera blocked"
Inter Tight 600 20px #FFFFFF
BODY:
"{error message from browser}"
Inter 400 14px rgba(255,255,255,0.50)
Line-height: 1.6, text-center
RETRY BUTTON:
Width: 100%, height 48px, radius 16px
Background: #7C5CFF hover #8F70FF
RefreshCw icon (Lucide 14px) + "Retry"
Inter 500 14px #FFFFFF
Hover scale 1.015, tap scale 0.97

AUTOMATIC CAPTURE SEQUENCE
This is the core interaction logic. No user clicks after arriving on this page.
FLOW:

Page mounts → request camera (getUserMedia, video only, facingMode: user)
Permission denied → show Error State
Permission granted → video stream starts
300ms pause → sequence begins

FOR EACH FRAME i (0 to gridCount-1):
Step A: If i === 0 → show "GET READY" for 2000ms
Step B: Show countdown 3 (1000ms) → 2 (1000ms) → 1 (1000ms)
Progress ring animates each second.
Number animates in with scale/opacity.
Step C: CAPTURE
Trigger flash overlay (80ms in, 320ms out)
Capture current video frame to offscreen canvas
Push JPEG dataURL to frames array
Frame slot i switches to CAPTURED, shows thumbnail
Step D: If i < gridCount-1 → wait 900ms → repeat from Step A (skip GET READY)
If i === gridCount-1 → wait 600ms → navigate to Preview (Page 3)
Cancel (✕ button) → stop sequence → stop camera → go to Landing

RESPONSIVE SUMMARY
Mobile <640px:
Sidebar: bottom horizontal bar
Slot size: 52×40px
Cancel button stays top-right
Countdown number: clamp(72px, 18vw, 110px)
Tablet 640–1024px:
Sidebar: right side, desktop slot sizes
Slight padding reduction on HUD
Desktop >1024px:
All layouts as described above
Camera feed fills full viewport regardless of aspect ratio