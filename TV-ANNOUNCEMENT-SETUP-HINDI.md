TV ANNOUNCEMENT UPDATE
======================

The TV display now plays a short two-tone beep first, then announces the token,
customer name, and table number in Hindi (hi-IN), for example:
"टोकन नंबर 25। राहुल जी, कृपया टेबल नंबर 4 पर आइए।"

Setup:
1. Deploy the project files to the same Firebase Hosting / GitHub Pages location.
2. Open tv.html on the TV browser and sign in with the authorized admin Google account.
3. Click "CLICK TO START DISPLAY" once to enable browser audio.
4. Keep the TV browser tab open and the TV volume on.
5. From Admin > Live Queue, use the existing Call action to announce a guest.

Notes:
- Hindi voice availability depends on the TV/browser installed speech voices. If no
  Hindi voice is installed, the browser may use its default voice.
- Browser audio is blocked until the one-time start interaction is completed.
- The TV reads live Firestore guest updates; no manual page refresh is needed.
