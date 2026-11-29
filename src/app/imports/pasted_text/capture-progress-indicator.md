## 📸 CAPTURE PROGRESS — MINI PREVIEW STRIP (CRITICAL UX)

Add a real-time **capture progress indicator** near the shutter button.

---

## 🎯 CONCEPT

A horizontal row of small preview boxes that:

* represent total frames (3 / 4 / 6)
* fill sequentially as photos are captured

---

## 🧩 LAYOUT

Position:

* Below or slightly above the shutter button
* Center aligned
* Must feel integrated with camera UI

Spacing:

* Gap: 8px–12px between boxes
* Margin from button: 16px–24px

---

## 🔲 FRAME BOX DESIGN

Each box:

* Size: 48px × 64px (4:3 ratio)
* Border: 1px dashed rgba(0,0,0,0.25)
* Background: transparent initially
* Radius: 6px–8px (slightly sharp)

---

## 📥 FILLED STATE (AFTER CAPTURE)

When a photo is taken:

* Replace dashed box with:

  * actual captured frame thumbnail
  * or blurred preview (if processing delay)

Style:

* Border removed or softened
* Slight shadow: 0 2px 8px rgba(0,0,0,0.08)
* Optional: subtle scale-in animation (0.95 → 1)

---

## ✨ ACTIVE FRAME INDICATOR

Current frame (next to be captured):

* Slight highlight or glow
* Border: solid rgba(0,0,0,0.4)

---

## 🎬 ANIMATION

On capture:

* Quick flash inside the box
* Image drops in with:

  * fade + scale (200–300ms)

---

## 🧠 LOGIC

* Total boxes = gridCount
* Fill order: left → right
* Auto-update after each capture
* No user interaction needed

---

## 🎨 STYLE ALIGNMENT

* Use vintage theme colors:

  * Empty: soft neutral (#EFEAE4)
  * Filled: natural photo tones
* Keep minimal and tactile

---

## ⚠️ CONSTRAINTS

* Do NOT overcrowd UI
* Keep focus on camera
* Ensure visibility on mobile

---

## 🎯 GOAL

User should instantly understand:
→ how many shots left
→ what has been captured
→ progress without thinking
