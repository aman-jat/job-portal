# Job Portal Frontend - Running Guide

This is an **Expo React Native** application that can run on Web, iOS, and Android.

## 🚀 Quick Start

### Prerequisites

- Node.js installed (v18 or higher recommended)
- npm or yarn package manager
- For mobile: Expo Go app on your phone (optional)

### Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

## 📱 Running the App

### Option 1: Web Browser (Recommended for Development)

Run the app in your web browser:

```bash
npm run web
```

The app will automatically open in your default browser at `http://localhost:8081` or similar.

**Benefits:**

- ✅ Fastest development experience
- ✅ No additional setup required
- ✅ Hot reload enabled
- ✅ Browser DevTools available

### Option 2: Mobile Device (Using Expo Go)

1. **Install Expo Go App:**

   - iOS: Download from App Store
   - Android: Download from Google Play Store

2. **Start the development server:**

   ```bash
   npm start
   ```

3. **Scan the QR code:**

   - iOS: Use Camera app to scan QR code
   - Android: Use Expo Go app to scan QR code

4. The app will load on your mobile device

**Benefits:**

- ✅ Test on real device
- ✅ Access to native features
- ✅ Real mobile experience

### Option 3: Android Emulator

1. **Setup Android Studio and create an emulator** (if not already done)

2. **Start the emulator**

3. **Run the app:**
   ```bash
   npm run android
   ```

### Option 4: iOS Simulator (Mac only)

1. **Install Xcode** (if not already done)

2. **Run the app:**
   ```bash
   npm run ios
   ```

## 🔧 Available Scripts

- `npm start` - Start Expo development server (shows QR code)
- `npm run web` - Run on web browser
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS simulator (Mac only)

## 🌐 Connecting to Backend

### Update API Base URL

The app needs to connect to your backend API. Update the API base URL in your configuration:

**For Web Development:**

- Backend URL: `http://localhost:5000`
- This should work as-is when running both frontend and backend locally

**For Mobile Device (Expo Go):**

- You need to use your computer's local IP address instead of `localhost`
- Find your IP address:
  - Windows: `ipconfig` (look for IPv4 Address)
  - Mac/Linux: `ifconfig` (look for inet address)
- Update backend URL to: `http://YOUR_IP_ADDRESS:5000`
- Example: `http://192.168.1.100:5000`

**Configuration File Location:**
Check these files for API configuration:

- `src/services/api.ts` or similar
- `src/config/` directory
- Look for `baseURL` or `API_URL` constants

### Ensure Backend is Running

Make sure your backend server is running before starting the frontend:

```bash
# In the backend directory (job-portal-backend)
npm run dev
```

Backend should be running on `http://localhost:5000`

## 📂 Project Structure

```
job-portal-app/
├── src/
│   ├── components/     # Reusable UI components
│   ├── screens/        # App screens/pages
│   ├── navigation/     # Navigation configuration
│   ├── services/       # API services
│   ├── context/        # React Context (state management)
│   ├── types/          # TypeScript types
│   └── utils/          # Utility functions
├── assets/             # Images, fonts, etc.
├── App.tsx            # Root component
├── index.ts           # Entry point
└── package.json       # Dependencies
```

## 🔥 Hot Reload

The app supports hot reload - changes you make to the code will automatically reflect in the running app without needing to restart.

## 🐛 Troubleshooting

### "Metro Bundler failed to start"

```bash
# Clear cache and restart
npx expo start -c
```

### "Cannot connect to backend"

- Check if backend is running on `http://localhost:5000`
- For mobile: Use your computer's IP address instead of localhost
- Check firewall settings

### "Module not found" errors

```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

### Web version not working

```bash
# Install web dependencies
npx expo install react-dom react-native-web
```

### Port already in use

```bash
# Kill the process using the port
# Windows:
netstat -ano | findstr :8081
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:8081 | xargs kill -9
```

## 📱 Testing on Mobile

### Using Expo Go (Easiest)

1. Install Expo Go app on your phone
2. Run `npm start`
3. Scan QR code with:
   - iOS: Camera app
   - Android: Expo Go app

### Important Notes for Mobile Testing:

- Your phone and computer must be on the same WiFi network
- Update API base URL to use your computer's IP address
- Some features may not work on Expo Go (need development build)

## 🔐 Environment Variables

If your app uses environment variables, create a `.env` file:

```env
API_URL=http://localhost:5000
```

## 📊 Development Tips

1. **Use Web for rapid development** - Fastest feedback loop
2. **Test on mobile periodically** - Ensure mobile compatibility
3. **Check console logs** - Both browser console and terminal
4. **Use React DevTools** - Available for web and mobile

## 🚀 Production Build

### Web Build

```bash
npx expo export:web
```

Output will be in `web-build/` directory

### Mobile Build

For production mobile apps, you'll need to create a development build or use EAS Build:

```bash
npx expo build:android
npx expo build:ios
```

## 📞 Support

If you encounter issues:

1. Check Expo documentation: https://docs.expo.dev
2. Check React Native documentation: https://reactnative.dev
3. Clear cache: `npx expo start -c`
4. Reinstall dependencies: `rm -rf node_modules && npm install`

## 🎯 Current Status

✅ Frontend is currently running on web
✅ Backend is running on http://localhost:5000
✅ You can access the app in your browser

## Next Steps

1. Open your browser (should auto-open to the app)
2. Test the authentication flow
3. Create a user account
4. Test job browsing and application features
5. Use the Postman collection to verify backend integration
