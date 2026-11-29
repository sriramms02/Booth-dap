## 🔗 NATIVE SHARE SYSTEM (CRITICAL UX)

Replace custom share UI with **native device share behavior**.

---

## 🎯 GOAL

Use the browser’s **native share sheet** instead of building custom share buttons.

The experience should feel like:

* iOS share sheet
* macOS share popup
* Android share panel

---

## ⚙️ BEHAVIOR

On clicking "Share":

### If device supports native sharing:

Trigger:

* navigator.share()

Payload:

* title: "Boothy Dap"
* text: "Check out our photo strip"
* url: "https://boothy-dap.figma.site/share/{id}"

---

### If NOT supported (fallback):

Show minimal fallback UI:

* Input field with shareable link
* Copy button

NO:

* WhatsApp button
* Telegram button
* Social icons

Keep it clean and minimal

---

## 🧩 UI REQUIREMENTS

### Share Button

* Keep as primary secondary action
* No dropdown or modal by default

---

### Fallback UI (only if needed)

* Small inline card (below button)
* Same aesthetic as system (clean, subtle)
* Rounded 10–12px
* Light border
* Minimal text

---

## 🎨 DESIGN STYLE

* Do NOT replicate OS UI exactly
* Just trigger native behavior

Fallback UI should match:

* vintage aesthetic
* soft background (#FFFDF9)
* minimal borders

---

## ⚠️ IMPORTANT CONSTRAINTS

* No social share buttons
* No heavy UI
* No modal unless fallback required

---

## 🎯 FIGMA MAKE OUTPUT

* Show Share button
* Optionally show fallback state
* Represent interaction flow clearly

---

## 🧠 DEV NOTE (FOR IMPLEMENTATION)

Use:
navigator.share({
title: "Boothy Dap",
text: "Check out our photo strip",
url: generatedLink
})
