# Firebase Setup (Hindi)

1. Firebase Console > Authentication > Sign-in method > Google ko Enable karein.
2. Authentication > Settings > Authorized domains mein `mobilesuraksha.github.io` add/verify karein.
3. `firestore.rules` kholen. `CHANGE_TO_YOUR_ADMIN_GMAIL@gmail.com` ko restaurant owner ke exact Gmail se replace karein.
4. Firestore Database > Rules mein updated `firestore.rules` publish karein.
5. Firebase project `restaurant-waiting` mein Firestore Database create/enable hona chahiye.
6. GitHub Pages par ZIP ki sabhi files upload karein. Browser cache clear karke site kholen.

## Login flow
- Customer Join page aur Track page Google sign-in ke bina data access nahi karenge.
- Booking mein Google UID + email + mandatory 10-digit mobile save hoga.
- Track page signed-in Google UID aur entered mobile dono match karke booking dikhata hai.
- Admin aur TV sirf upar configured admin Gmail se chalte hain.

## Important
- Purane `waiting-9617c` project ka data naye `restaurant-waiting` project mein automatically transfer nahi hota.
- Admin Gmail ko setup file aur rules dono mein ek jaisa set karna zaroori hai.
- Google Authentication enable kiye bina login kaam nahi karega.
