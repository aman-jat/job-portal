# 📱 Running Job Portal App on Your Mobile Device

## Quick Setup Guide

### Step 1: Install Expo Go App

Download and install Expo Go on your phone:

- **Android**: [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
- **iOS**: [App Store](https://apps.apple.com/app/expo-go/id982107779)

### Step 2: Connect to Same WiFi Network

**IMPORTANT**: Make sure your phone and computer are connected to the **same WiFi network**.

### Step 3: Scan QR Code

1. **The Expo development server is now running** in your terminal
2. You should see a **QR code** displayed in the terminal
3. Scan the QR code with:
   - **iOS**: Open the Camera app and point it at the QR code
   - **Android**: Open the Expo Go app and tap "Scan QR Code"

### Step 4: Wait for App to Load

The app will download and open on your phone. This may take a minute on the first load.

---

## 🔧 Important Configuration

### Your Computer's IP Address

Your computer's local IP address is: **192.168.122.11**

### Update API Configuration for Mobile

Since your phone can't access `localhost`, you need to update the API URL:

**File to edit**: `src/services/api.ts`

Change line 4 from:

```typescript
const API_BASE_URL = 'http://localhost:5000/api';
```

To:

```typescript
const API_BASE_URL = 'http://192.168.122.11:5000/api';
```

This allows your mobile app to connect to the backend running on your computer.

---

## 📋 Alternative Methods

### Method 1: Using Expo Go (Recommended - Already Set Up)

✅ **Current Status**: Development server is running

- Look for the QR code in your terminal
- Scan it with your phone
- App will load automatically

### Method 2: Manual Connection

If QR code scanning doesn't work:

1. Open Expo Go app on your phone
2. Tap "Enter URL manually"
3. Enter: `exp://192.168.122.11:3000`
4. Tap "Connect"

### Method 3: Run Directly on Android Emulator

If you have Android Studio installed:

```bash
npm run android
```

This will launch the app in an Android emulator on your computer.

---

## 🔍 Troubleshooting

### "Unable to connect to server"

**Solution 1**: Check WiFi Connection

- Ensure phone and computer are on the same WiFi network
- Disable VPN if you're using one
- Try disconnecting and reconnecting to WiFi

**Solution 2**: Check Firewall

- Windows Firewall might be blocking the connection
- Allow Node.js through firewall:
  1. Open Windows Defender Firewall
  2. Click "Allow an app through firewall"
  3. Find Node.js and check both Private and Public

**Solution 3**: Update API URL

- Make sure you updated the API base URL in `src/services/api.ts`
- Use your computer's IP: `http://192.168.122.11:5000/api`

### "Network request failed" when testing features

**Problem**: The app can't reach your backend API

**Solution**: Update the API configuration:

1. Open `src/services/api.ts`
2. Change `localhost` to `192.168.122.11`
3. Save the file
4. The app will automatically reload

### QR Code not showing

**Solution**:

```bash
# Stop the current server (Ctrl+C)
# Clear cache and restart
npx expo start -c
```

### App loads but shows blank screen

**Solution**:

1. Check the terminal for error messages
2. Shake your phone to open the developer menu
3. Tap "Reload"
4. Check if backend is running: `http://192.168.122.11:5000/health`

---

## 🎯 Current Setup Status

✅ Expo development server is running
✅ Your computer's IP: 192.168.122.11
✅ Backend running on: http://localhost:5000
⚠️ Need to update API URL in code for mobile to work

---

## 📱 Testing on Mobile

### What You Can Test:

- User registration and login
- Profile management
- Job browsing
- Job applications
- Resume upload
- All mobile-specific features

### Developer Menu on Mobile:

- **Shake your device** to open the developer menu
- Options available:
  - Reload app
  - Debug Remote JS
  - Show Performance Monitor
  - Toggle Element Inspector

---

## 🔄 Making Changes

When you edit code:

1. Save the file
2. The app will **automatically reload** on your phone (Hot Reload)
3. No need to restart the server

---

## 🚀 Quick Commands Reference

```bash
# Start development server (shows QR code)
npm start

# Run on web browser
npm run web

# Run on Android emulator
npm run android

# Run on iOS simulator (Mac only)
npm run ios

# Clear cache and restart
npx expo start -c
```

---

## 📞 Need Help?

1. **Check terminal output** for error messages
2. **Shake device** to access developer menu
3. **Check both devices are on same WiFi**
4. **Verify backend is running**: Visit http://192.168.122.11:5000/health in your phone's browser

---

## ✨ Next Steps

1. ✅ Expo Go app installed on phone
2. ✅ Development server running
3. ⚠️ **Update API URL** in `src/services/api.ts` (see above)
4. 📱 **Scan QR code** from terminal
5. 🎉 Start testing the app!

---

**Your Setup:**

- Computer IP: `192.168.122.11`
- Backend: `http://192.168.122.11:5000`
- Frontend: Expo Go app on your phone
- Connection: Scan QR code in terminal
