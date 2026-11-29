## 🎞️ STRIP PREVIEW FIX — REAL FRAME RATIO (CRITICAL)

Update the preview inside strip selection cards to accurately reflect real photobooth output.

---

## 🎯 PROBLEM

Current preview uses generic rounded rectangles that do not match actual photo strip proportions.

---

## ✅ FIX

### FRAME RATIO

Each preview frame must follow:

* Aspect ratio: **4:3 (width : height)**
* Height = width × 0.75

---

## 🧩 LAYOUT PER CARD

### LITE (3)

* 3 frames stacked vertically
* Equal spacing between frames

### CORE (4)

* 4 frames stacked vertically

### MAX (6)

* 6 frames stacked vertically

---

## 📐 FRAME DESIGN

Each frame should:

* Have subtle rounded corners (6–8px max)
* Background: soft neutral (not flat grey)
* No heavy shadows
* Slight inner padding inside card

---

## 📦 STRIP FEEL (IMPORTANT)

The group of frames should feel like:
→ a **mini photobooth strip preview**

Apply:

* Vertical alignment centered
* Consistent gap between frames (6–10px)
* Slight top & bottom padding
* Maintain realistic proportions (not stretched)

---

## 🎨 COLOR TREATMENT

* Default (unselected):

  * muted neutral tone

* Selected card:

  * apply soft accent tint to frames (not entire card)
  * subtle highlight only

---

## ✨ OPTIONAL DETAIL (HIGH QUALITY)

* Add very subtle “strip border illusion”:

  * thin container inside card
  * makes it feel like printed strip

---

## ⚠️ CONSTRAINTS

* Do NOT use generic placeholder blocks
* Do NOT stretch frames to fill card
* Do NOT break 4:3 ratio

---

## 🎯 GOAL

At a glance, user should feel:
→ “this is exactly how my final strip will look”

not:
→ “this is a UI placeholder”
