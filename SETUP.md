# Our Place — Setup Guide 🌸
## Matt & Jessi's app — step by step

---

## STEP 1 — Create a free Firebase project (5 mins)

1. Go to **https://console.firebase.google.com**
2. Click **"Add project"** → name it `ourplace` → click through (disable Google Analytics if you want)
3. Once created, click the **"</>" (Web)** icon to add a web app
4. Name it `ourplace` → click **"Register app"**
5. You'll see a `firebaseConfig` block like this — **copy it**:

```js
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "ourplace-xxx.firebaseapp.com",
  databaseURL: "https://ourplace-xxx-default-rtdb.firebaseio.com",
  projectId: "ourplace-xxx",
  storageBucket: "ourplace-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

6. In the left sidebar → **Build → Realtime Database → Create database**
7. Choose **"Start in test mode"** → pick any location → click Enable

---

## STEP 2 — Paste config into app.js

Open **app.js** and find the `FIREBASE_CONFIG` block at the top.
Replace each `"PASTE_YOUR_..."` with your actual values.

---

## STEP 3 — Add Firebase SDK to index.html

Open **index.html** and find this line near the bottom:
```html
<script src="app.js"></script>
```

**Add these lines ABOVE it:**
```html
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js"></script>
```

So it looks like:
```html
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js"></script>
<script src="app.js"></script>
```

---

## STEP 4 — Deploy to Netlify

1. Go to **https://app.netlify.com** → Sign up (free)
2. Click **"Add new site" → "Deploy manually"**
3. Drag the entire **ourplace-final** folder onto the drop zone
4. Netlify gives you a URL like `https://amazing-name-123.netlify.app`
5. That's your app — it has HTTPS automatically ✅

---

## STEP 5 — Add to iPhone home screen

Both of you do this:

1. Open the Netlify URL in **Safari** (must be Safari, not Chrome)
2. Tap the **Share button** (box with arrow pointing up)
3. Scroll down → tap **"Add to Home Screen"**
4. Name it **Our Place** → tap **Add**

It'll appear with the flower icon 🌸 and open fullscreen like a real app.

> **iOS 16.4+**: If you don't see "Add to Home Screen", tap the Share button,
> then scroll the icons row (not the list) — it's the icon that looks like a phone with a +

---

## What syncs live between phones ✅
- 📍 Location (each tap "Share my location")
- 💬 Messages (appear instantly on both phones)
- 🌸 Moods (update in real time)
- 🦋 Avatars (synced across devices)

---

## Files in this folder
| File | What it does |
|------|-------------|
| `index.html` | The app UI |
| `app.js` | All the logic + Firebase config goes here |
| `manifest.json` | Makes it a PWA (installable) |
| `sw.js` | Service worker (offline support) |
| `icon.png` | 192×192 home screen icon |
| `icon-512.png` | 512×512 icon |
