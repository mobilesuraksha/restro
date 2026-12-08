# Ram Kishan's Restaurant Queue System

## Files
- `index.html` — portal and customer QR code
- `entry.html` — guest/token registration
- `admin.html` — manager dashboard, queue and table management
- `mobile.html` — customer status lookup
- `tv.html` — live TV queue display
- `firestore.rules` — secure rules including booking-mode enforcement
- `sw.js` — PWA service worker

## Deploy
Upload **all files in this folder together** to the same GitHub Pages root (or the same hosting folder). Open `index.html`. Do not move individual HTML files into separate folders.

## Required Firebase setup
The pages are connected to the Firebase project configured in each HTML file and use Cloud Firestore collections:
- `guests`
- `tables`

The app code cannot change Firebase Console security rules. If Firestore is still in locked/production mode, the admin, registration and customer lookup pages will show `permission-denied` and cannot read/write data.

In Firebase Console, open **Firestore Database → Rules** and configure rules that match your intended authentication and access model. Do not use unrestricted public read/write rules for a live restaurant: anyone could read customer phone numbers, change queue statuses, or delete bookings. This build uses Firebase Authentication. Admin actions are restricted by the configured admin email in Firestore Rules. Apply the supplied rules in Firebase Console before live use.

## First-time setup
1. Create the Firestore database in the same Firebase project.
2. Add tables from **Admin → Floor Plan → Add New Table**. A guest can only be assigned when at least one free table exists.
3. In Admin → Booking Settings choose Online, Restaurant QR Only, or All Bookings OFF.
4. For QR Only, print the QR shown in Admin → Booking Settings and place it inside the restaurant. The booking page validates its token against Firestore.
5. Test a booking from the QR, confirm it appears in Admin, then check the phone number from `mobile.html`.
4. Open `tv.html` and tap **Click to Start Display** once to enable spoken announcements.

## Troubleshooting
- `permission-denied`: Firestore Rules are blocking the operation. Fix the rules/authentication in Firebase Console.
- `unavailable` / network error: check internet, Firebase project status and browser console.
- No tables available: add tables in Admin → Floor Plan and ensure they are free.
- GitHub Pages: wait for deployment to finish, then hard-refresh the site. The service worker cache version is bumped to `rk-system-v9`.

## Admin screen lock
The current demo PIN is `12345` in `admin.html`. It is visible in browser source and must not be treated as real security.

## Booking mode
Admin → Booking Settings controls online booking. Restaurant QR Only requires the current restaurant QR token, and Firestore Rules independently reject a booking without the matching token. The private token is not exposed in public settings. All Bookings OFF blocks customer-created bookings. OTP verification is not enabled. TV announcements play a beep first, then Hindi speech.

## v8 — Bulk Advance Order, Sweets/Restaurant, manual km, fast load
- **Bulk Advance Order** (`order.html?when=bulk`): sirf shop par aakar, pickup only. Admin → Delivery & Logo me bulk ON/OFF, kitne ghante pehle, minimum order ₹, advance % set hota hai. Qty customer khud type karta hai (sweets ke liye 0.5 kg bhi).
- **Indian Sweets / Restaurant**: har product me section + unit (plate/kg/pcs/box). Order page par Sab / Sweets / Restaurant chips; bulk me "Dono".
- **Manual km**: Table, Order, Advance, Bulk — sabme km khud likhein. `0` = sirf restaurant/shop ke andar (radius meter me set hota hai, default 150 m). "Koi limit nahi" tick = kahin se bhi.
- **Fast loading**: settings/menu turant cache se dikhte hain, background me refresh; service worker stale-while-revalidate (cache `rk-system-v8`).
- Naye `firestore.rules` zaroor publish karein (order type `bulk`).

## v9 — Reports + Staff Users
- **Admin → Reports**: kitna banana hai / kitna bana. Filter: Aaj, Kal, 7/15/30 din (aage ya pichhle), custom date; order type, department (Sweets/Restaurant), category, status, item naam. Views: Item-wise, Din-wise, Department. Excel/CSV download.
- **Admin → Users / Staff**: staff ka Gmail + permission (Queue & Tables, Orders, Menu, Reports). Staff apne Google se login karta hai aur sirf allowed tabs dekhta hai. Settings/Delivery/Users sirf admin.
- `firestore.rules` dobara publish karein (naya `staff` collection aur permissions).
- Fix: guest ke naam/phone me special characters se admin page toot/hack ho sakta tha — ab escape hota hai. Pehli baar login ke baad queue/tables ab sahi load hote hain.
