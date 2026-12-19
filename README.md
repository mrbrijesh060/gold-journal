# Intraday Intelligence — Gold Journal, offline phone app (PWA)

XAUUSD trading journal. Saara data phone ke browser storage me rehta hai (koi server nahi).

## Files
| File | Kya hai |
|---|---|
| `index.html` | Page ka dhaancha (header, bottom menu) |
| `style.css` | Rang aur design — `:root` me colours badlo |
| `app.js` | Saara logic: calculations (`calc`), screens (`VIEWS`), forms, backup |
| `manifest.webmanifest` | App ka naam, icon, theme (install ke liye) |
| `sw.js` | Offline cache |
| `icon-*.png` | App icon |

## App ke andar customise (code ke bina)
More → **Customise**: setups, sessions, emotions, mistakes, bias, checklist, golden rules.
More → **Settings**: balance, risk %, daily loss %, max trades, contract size, minimum R:R.

## Code update karne ka tareeka
1. Pehle phone par **More → Backup Download** karo.
2. Files edit karo.
3. `sw.js` me `VERSION` badhao (`gold-journal-v1` → `gold-journal-v2`).
4. Folder dobara host karo (same jagah). Phone par app 2 baar kholo — naya version aa jayega.
   Data same rehta hai jab tak address (URL) same hai.

## Computer par chalana
```
python -m http.server 8765 --directory .
```
Phir browser me http://localhost:8765 kholo.
