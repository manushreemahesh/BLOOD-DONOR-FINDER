# Blood Donor Finder — Ready-to-run (Demo)
This is a self-contained React + Vite demo implementing the features described in your PPT:
- Donor registration (saved to browser localStorage)
- Find donors by blood group and distance using browser geolocation
- Donor profile, request simulation and admin dashboard

How to run:
1. Ensure Node.js (v18+) and npm are installed.
2. Unzip/extract and in terminal:
   ```
   cd blood-donor-ready
   npm install
   npm run dev
   ```
3. Open the printed local URL (usually http://localhost:5173)

Notes:
- This demo uses `localStorage` as the database. It's intentionally offline-friendly.
- SMS/email notifications are simulated (for real alerts integrate Twilio/SMTP and a backend).
