## 🎞️ PHOTO STRIP CARD — REALISTIC VINTAGE STYLE

Update the photo strip component to feel like a **real printed photobooth strip**, while maintaining clean UI consistency.

---

## 🧩 STRUCTURE

* Single vertical strip
* Frames stacked with **tight but visible spacing**
* Entire strip behaves as a **physical object**

---

## 📐 STRIP CONTAINER

* Background: #FFFFFF
* Border: 1px solid rgba(0,0,0,0.10)
* Radius: 6px (slightly sharp, not soft)
* Shadow: 0 12px 30px rgba(0,0,0,0.10)
* Padding:

  * Top: 16px
  * Bottom: 20px
  * Left/Right: 12px

---

## 🖼️ PHOTO FRAMES

Each frame:

* Width: 100%
* Aspect ratio: 4:3
* Border radius: 4px
* Background: #EAE6DF (placeholder tone)
* Overflow: hidden

Spacing between frames:

* 8px (NOT divider lines)

👉 Important:
No thick white dividers — use spacing like real strips

---

## 🎞️ STRIP DETAILS (REALISM)

Add subtle physical cues:

* Very light inner border:
  inset 0 0 0 1px rgba(0,0,0,0.04)

* Slight vertical grain texture (optional)

* Bottom watermark area:
  padding-top: 10px

---

## ✍️ WATERMARK

"boothy dap"

* Font: Inter 500 10px
* Color: rgba(0,0,0,0.45)
* Letter-spacing: 0.08em
* Align: center

---

## 🎨 COLOR FEEL

* Strip = neutral white (like print)
* Frames = slightly warm tint
* No harsh contrast
* Blend with page background (#FAF7F2)

---

## ✨ POSITIONING / HERO STYLE (LANDING USE)

* Slight rotation:
  rotate(-6deg) or rotate(4deg)

* Optional:

  * floating animation (very slow)
  * subtle parallax feel

---

## ⚠️ WHAT TO AVOID

* No thick borders
* No glassmorphism
* No heavy shadows
* No neon colors
* No perfect symmetry (slight imperfection = realism)

---

## 🎯 GOAL

Make it feel like:
→ you just printed this strip from a real photobooth
→ and placed it on a soft paper surface
