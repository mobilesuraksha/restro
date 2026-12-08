# Firebase Setup – Customer and Admin Login

1. Firebase Console > Authentication > Sign-in method > Google enable karein.
2. Authentication > Settings > Authorized domains mein apna hosted domain (jaise mobilesuraksha.github.io) add karein.
3. `admin.html` aur `tv.html` mein `rishabhsisodiya86@gmail.com` ko ek hi exact admin Gmail se replace karein.
4. Firestore Database mein is package ki `firestore.rules` publish karein; rules ko app ke actual fields/queries se match karna zaroori hai.
5. ZIP ki sabhi files ek hi folder/root mein upload karein.

## Login behavior
- `index.html` sabse pehle customer Google login screen kholta hai.
- Customer ek baar per browser/device Google se login karta hai; Firebase `browserLocalPersistence` se session us device par saved rehta hai.
- Har alag device/browser par pehli baar login karna padega. Isse adhiktam 5 devices par use kar sakte hain; koi shared 5-device limit code mein hard-coded nahi hai.
- Login ke baad customer tracking page khulta hai; `Book Token` se booking page khulta hai. Booking ke liye mobile number mandatory hai.
- `admin.html` aur `tv.html` apne Google login screen se khulte hain; sirf configured admin Gmail ko access milta hai.
- Browser ka site data clear, logout, ya Google session revoke karne par dobara login karna pad sakta hai.

## Important
- `rishabhsisodiya86@gmail.com` replace karna mandatory hai.
- Firestore Rules aur database fields ko deployed code ke saath verify karein.
- Google login ke liye internet required hai.

## Naya (v7) setup
1. `firestore.rules` ko Firebase Console > Firestore > Rules me publish karein (orders, products, settings ke naye rules).
2. Admin > **Delivery & Logo**: restaurant ka naam, logo, location (GPS button), services ON/OFF, booking/advance km limit, delivery slabs 2/3/5/7/10 km + fee set karke SAVE karein.
3. Admin > **Menu / Products**: items + photo add karein (photo browser me chhoti karke Firestore me save hoti hai, Storage ki zarurat nahi).
4. Admin > **Orders**: naye order par beep aata hai; status Accept → Banana → Ready → Delivery → Delivered.
5. `tvorder.html` TV par kholein: Running aur Advance orders time ke hisab se; "CLICK TO START" dabayein (sound ke liye).
6. Customer home par Table / Advance / Ghar se Order tabhi khulte hain jab wo admin ki set ki hui km limit ke andar ho. Google Review aur Track hamesha khule rehte hain.
7. Note: km ki jaanch customer ke phone se hoti hai (browser GPS), isliye ye sakht security nahi, sirf practical limit hai.
