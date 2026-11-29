PRODUCT CONTEXT
App name: Boothy dap
Type: Browser-based photobooth web app
Total pages: 3 (Landing → Capture → Preview)
You are building Page 1 of 3.

DESIGN SYSTEM (applies to all 3 pages — establish this now)
COLORS:
Page background:  #0B0B0F
Surface:          #111116
Elevated card:    #1A1A24
Accent:           #7C5CFF
Accent hover:     #8F70FF
Accent dim fill:  rgba(124,92,255,0.10)
Accent border:    rgba(124,92,255,0.55)
Accent glow:      rgba(124,92,255,0.20)
Text primary:     #FFFFFF
Text secondary:   rgba(255,255,255,0.45)
Text muted:       rgba(255,255,255,0.20)
Border default:   rgba(255,255,255,0.08)
Border hover:     rgba(255,255,255,0.14)
Playful:          #FF6B6B (retake/error states only)
TYPOGRAPHY:
Headline:  Inter Tight, 700
Body / UI: Inter, 400–500
Countdown: JetBrains Mono, 800 (Page 2 only)
RADIUS:   12px · 16px · 20px · 24px
SHADOWS:
Card:    0 24px 80px rgba(0,0,0,0.70)
Button:  0 4px 24px rgba(124,92,255,0.28)
Glow:    0 0 20px rgba(124,92,255,0.15)
GLASSMORPHISM (overlays only):
background: rgba(26,26,36,0.85)
backdrop-filter: blur(16px)
border: 1px solid rgba(255,255,255,0.08)
SPACING: 8px base. Components use 16/24/32/48/64px.
MOTION:
Page load stagger:   opacity 0→1 + translateY 16→0, 100ms delay each section
Card hover:          scale 1.0→1.02, spring stiffness 400 damping 25
Button hover:        scale 1.015
Button tap:          scale 0.975
Transition easing:   cubic-bezier(0.22, 1, 0.36, 1)

PAGE 1 — LANDING
LAYOUT
Full viewport height. Single centered column.
Max-width: 440px. Horizontally and vertically centered.
Gap between sections: 40px.
Minimum horizontal padding: 24px (never touches screen edge).
Background: #0B0B0F
Background effect: radial-gradient ellipse 600×400px at 50% 40%,
rgba(124,92,255,0.06) center → transparent edges. Pointer-events none.

SECTION 1 — WORDMARK (top of column)
Flex row, items-center, gap 8px.
"boothy" — Inter Tight 700 24px #FFFFFF
Badge "dap":
Font: Inter 500 10px #7C5CFF
Background: rgba(124,92,255,0.15)
Padding: 2px 7px
Radius: 6px
Animate in: opacity 0→1, translateY -12→0, 500ms, ease-out

SECTION 2 — HERO
Text-center.
H1: "Your moment. Your strip."
Font: Inter Tight 700
Size: clamp(36px, 8vw, 52px)
Color: #FFFFFF
Letter-spacing: -0.025em
Line-height: 1.08
Force line break after "moment." so it reads:
Line 1: "Your moment."
Line 2: "Your strip."
Subtitle: "Pick a layout and start shooting."
Font: Inter 400 16px
Color: rgba(255,255,255,0.40)
Margin-top: 12px
Animate in: opacity 0→1, translateY 16→0, 500ms delay 100ms

SECTION 3 — GRID SELECTOR
3 cards in a horizontal row. Gap: 12px. Width: 100% (each card = ~33%).
Default selected: 4 Strips card (middle card).
EACH CARD:
Height: 200px desktop / 160px tablet / 148px mobile
Radius: 20px
Padding: 16px 12px
Flex column, items-center, gap 12px
STATES:
Default:  bg rgba(255,255,255,0.03), border 1px solid rgba(255,255,255,0.08)
Hover:    scale 1.02, border rgba(124,92,255,0.40), box-shadow 0 0 16px rgba(124,92,255,0.12)
Selected: bg rgba(124,92,255,0.10), border 1.5px solid rgba(124,92,255,0.60),
box-shadow 0 0 24px rgba(124,92,255,0.18)
Tap:      scale 0.97
INSIDE CARD — TOP (strip thumbnail preview):
Vertical stack of N thin rounded rectangles centered in card.
Width: 80% of card. Radius: 4px. Gap between rects: 3px.
3-strip card: 3 rectangles, each height 28px
4-strip card: 4 rectangles, each height 22px
6-strip card: 6 rectangles, each height 14px, gap 2px

Rectangle colors:
  Default:  rgba(255,255,255,0.08)
  Selected: rgba(124,92,255,0.40)
Color transitions smoothly on select/deselect: 200ms
INSIDE CARD — BOTTOM (labels):
Label:   "3 Strips" / "4 Strips" / "6 Strips"
Inter 500 12px #FFFFFF, text-center
Caption: "Classic" / "Standard" / "Full Set"
Inter 400 10px rgba(255,255,255,0.28), margin-top 2px
SELECTED INDICATOR:
10px filled circle, background #7C5CFF
Position: absolute top-right, 10px inset
Animate: scale 0→1 on select, 200ms ease-back-out
Hidden when not selected
GRID SELECTOR — RESPONSIVE:
Desktop + Tablet: 3-column row as described
Mobile (<640px): horizontal scroll row, snap-type x mandatory
Each card: min-width 120px, flex-shrink 0
Overflow-x: auto, scrollbar hidden
Right edge has 20px fade gradient hint
Animate in: opacity 0→1, translateY 20→0, 550ms delay 200ms

SECTION 4 — CTA BUTTON
Width: 100%. Height: 56px. Radius: 20px.
Background: #7C5CFF. Hover: #8F70FF.
Font: Inter Tight 600 16px #FFFFFF.
Box-shadow: 0 4px 24px rgba(124,92,255,0.30)
Content: Camera icon (Lucide, 17px) + "Start Shooting" — flex row, gap 10px, centered.
Hover: scale 1.015. Tap: scale 0.975. Transition 200ms.
Below button (margin-top 12px):
Flex row, items-center, justify-center, gap 6px
Camera icon (Lucide 11px rgba(255,255,255,0.20))
"Camera access required · No data stored"
Inter 400 11px rgba(255,255,255,0.20)
Animate in: opacity 0→1, translateY 16→0, 500ms delay 300ms

NAVIGATION
"Start Shooting" button → navigate to Page 2 (Capture)
Pass selected gridCount (3 / 4 / 6) as state to next page.

RESPONSIVE SUMMARY
Mobile <640px:
H1 font-size: clamp(32px, 9vw, 42px)
Max-width: 100%
Grid: horizontal snap scroll
CTA button height: 52px
Tablet 640–1024px:
Max-width: 440px centered
All layouts as desktop
Desktop >1024px:
All layouts as described above