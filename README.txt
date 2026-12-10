ARENA 2.0 — Acode website starter

FILES
- index.html / style.css / app.js: public event website and registration form
- admin.html / admin.js: private admin dashboard
- firebase-config.js / firebase-admin-config.js: Firebase web app configuration
- firestore.rules: privacy rules for Firestore
- assets/: the two logos you supplied

IMPORTANT
The site is NOT ready to accept live registrations until Firebase is configured and rules are published.
The public website can create a registration document, but Firestore rules deny public reads. Only the verified
admin account aryank010626@gmail.com can read the registrations.

FIREBASE SETUP
1. Visit https://console.firebase.google.com/ and create a project named arena-2.
2. Add a Web App and copy the Firebase config.
3. Enable Firestore Database.
4. Enable Authentication > Sign-in method > Email/Password.
5. In Authentication > Users, create aryank010626@gmail.com with a strong password.
6. In both firebase-config.js and firebase-admin-config.js, replace the PASTE_ placeholders with the config values.
7. In Firestore > Rules, publish the contents of firestore.rules.
8. Test in a deployed HTTPS website. Do not use a local file:// preview for Firebase modules.
9. Before public launch, enable Firebase App Check (reCAPTCHA Enterprise or reCAPTCHA v3) and configure quotas/monitoring to reduce automated spam.
10. Test with a participant browser: submit a test registration; verify that the participant cannot read the registrations collection; sign in at /admin.html as the admin and verify that only the admin sees the list.

HOSTING
For reliable ES modules and Firebase, deploy the folder to Firebase Hosting or another HTTPS static host. GitHub Pages can also host the static files.
Do not share admin credentials. Never put the admin password in HTML or JavaScript.

CUSTOMISATION PENDING
- Free Fire is configured for exactly 4 players total: team leader + 3 members.
- Xtempo is configured for 4–5 students total: team leader + 3–4 members.
- Reel Making and Poster Making currently allow up to 21 people total (leader + 20 additional members) because their team-size limits have not yet been supplied.
- Only the team leader's email and mobile number are collected; other members' names and class/course are collected.
- Two remaining event names are pending.
- No dates or fees are displayed, as requested.
