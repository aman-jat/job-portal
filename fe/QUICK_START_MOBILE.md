# 📱 Quick Start - Run on Mobile (3 Simple Steps)

## ✅ Step 1: Install Expo Go App

**On your phone**, download Expo Go:

- Android: Search "Expo Go" in Google Play Store
- iOS: Search "Expo Go" in App Store

## ✅ Step 2: Scan QR Code

1. **Look at your terminal/command prompt** where you ran `npm start`
2. You should see a **QR code** (made of black and white squares)
3. **Scan the QR code**:
   - **iPhone**: Open Camera app → Point at QR code → Tap notification
   - **Android**: Open Expo Go app → Tap "Scan QR Code" → Point at QR code

## ✅ Step 3: Wait for App to Load

- The app will download and open on your phone
- First load may take 1-2 minutes
- You'll see the Job Portal app!

---

## 🎉 That's It!

Your app should now be running on your phone!

---

## ⚠️ Important Notes

### Both devices must be on the same WiFi

- Your phone and computer must be connected to the **same WiFi network**
- If you're on different networks, it won't work

### If you can't see the QR code

Look in your terminal for text like:

```
› Metro waiting on exp://192.168.122.11:3000
```

You can manually enter this URL in Expo Go app:

1. Open Expo Go
2. Tap "Enter URL manually"
3. Type: `exp://192.168.122.11:3000`

---

## 🔧 Already Done for You

✅ API configuration updated to use your computer's IP
✅ Backend is running and accessible from mobile
✅ Expo development server is running

---

## 🐛 Quick Troubleshooting

### "Unable to connect"

- Check both devices are on same WiFi
- Make sure backend is running: `npm run dev` in backend folder
- Try restarting the Expo server: Press Ctrl+C, then run `npm start` again

### "Network request failed"

- Backend might not be running
- Check firewall settings (allow Node.js)

### App shows blank screen

- Shake your phone to open developer menu
- Tap "Reload"

---

## 📞 Current Configuration

- **Your Computer IP**: 192.168.122.11
- **Backend URL**: http://192.168.122.11:5000
- **Expo Server**: Running (check terminal for QR code)
- **API Config**: Already updated ✅

---

## 🎯 What to Do Now

1. **Open Expo Go app** on your phone
2. **Scan the QR code** from your terminal
3. **Wait** for the app to load
4. **Start testing** the Job Portal app!

---

**Need the detailed guide?** Check `MOBILE_SETUP.md` for comprehensive instructions and troubleshooting.
