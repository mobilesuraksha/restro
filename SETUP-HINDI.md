# Firebase Setup – Customer and Admin Login

1. Firebase Console > Authentication > Sign-in method > Google enable karein.
2. Authentication > Settings > Authorized domains mein apna hosted domain (jaise mobilesuraksha.github.io) add karein.
3. `admin.html` aur `tv.html` mein `CHANGE_TO_YOUR_ADMIN_GMAIL@gmail.com` ko ek hi exact admin Gmail se replace karein.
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
- `CHANGE_TO_YOUR_ADMIN_GMAIL@gmail.com` replace karna mandatory hai.
- Firestore Rules aur database fields ko deployed code ke saath verify karein.
- Google login ke liye internet required hai.
