CONTEXT (carry forward from Pages 1 & 2)
Design system updated to a **light, vintage photobooth aesthetic**.

This is Page 3 of 3: Landing → Capture → [Preview]
State coming in: frames[] (array of N captured JPEG images), gridCount (3 | 4 | 6)

---

PAGE 3 — PREVIEW

LAYOUT
Full-height page. Flex column.
Background: #FAF7F2 (warm off-white). No horizontal scroll.

---

TOP BAR
Height: ~60px. Width: 100%.
Border-bottom: 1px solid rgba(0,0,0,0.06).
Padding: 0 24px.

LEFT:
"boothy"
Inter Tight 500 16px rgba(0,0,0,0.35)
Letter-spacing: 0.10em, uppercase

RIGHT:
"Your strip is ready"
Inter 400 12px rgba(0,0,0,0.40)

---

MAIN CONTENT
(unchanged layout)

---

LEFT COLUMN — PHOTO STRIP

STRIP CONTAINER:
Radius: 12px
Overflow: hidden
Background: #FFFFFF
Border: 1px solid rgba(0,0,0,0.08)
Box-shadow: 0 10px 40px rgba(0,0,0,0.08)

INSIDE STRIP:
(no change structure)

DIVIDER:
Background: #FFFFFF

WATERMARK:
"boothy dap"
Inter 500 10px #999999

LOADING SKELETON:
Background: #EFEAE4

---

RIGHT COLUMN — ACTIONS

HEADING:
"Looking good."
Inter Tight 700 26px #1A1A1A

Meta line:
Inter 400 13px rgba(0,0,0,0.45)

---

ACTION BUTTONS

── BUTTON 1: Download PNG ──
Background: #F7C6C7
Text: #1A1A1A
Box-shadow: 0 4px 14px rgba(0,0,0,0.08)
Hover: slightly darker peach tone

---

── BUTTON 2: Download JPG ──
Background: #FFFFFF
Border: 1px solid rgba(0,0,0,0.08)
Text: #1A1A1A

---

── BUTTON 3: Share ──
Background: #FFFDF9
Border: 1px solid rgba(0,0,0,0.08)
Text: #1A1A1A

---

DIVIDER
Background: rgba(0,0,0,0.06)

---

── BUTTON 4: Retake ──
Text: rgba(0,0,0,0.40)
Hover: #F7C6C7

---

SHARE PANEL

Background: #FFFDF9
Border: 1px solid rgba(0,0,0,0.08)

Input:
Background: #FFFFFF
Border: 1px solid rgba(0,0,0,0.08)
Text: rgba(0,0,0,0.50)

Copy button:
Background: rgba(247,198,199,0.30)
Border: 1px solid rgba(247,198,199,0.50)
Icon: #1A1A1A

---

METADATA ROW

Border-top: 1px solid rgba(0,0,0,0.06)

All text/icons:
rgba(0,0,0,0.45)

---

TOAST NOTIFICATION

Background: #FFFFFF
Border: 1px solid rgba(0,0,0,0.08)
Text: #1A1A1A
Icon: #F7C6C7

Box-shadow: 0 8px 30px rgba(0,0,0,0.10)

---

MOTION

* Softer easing
* Reduced scale intensity
* Warm flash (#FFF6EE)
* Gentle transitions

---

GOAL

The UI should feel like:
→ a soft, nostalgic, printed photobooth strip
→ clean, minimal, and tactile
