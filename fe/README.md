# Job Portal Mobile App

A comprehensive job portal mobile application built with React Native (Expo) and TypeScript, featuring multi-role authentication, job search, resume parsing, and application management.

## Features

### For Job Seekers

- **Job Search**: Browse and search for jobs with filters
- **Job Applications**: Apply to jobs with optional cover letters
- **Application Tracking**: Track all your applications and their statuses
- **Profile Management**: Upload profile picture and resume
- **Resume Parsing**: Automatically extract information from PDF resumes

### For HR & Admins

- **Job Posting**: Create and manage job postings
- **Application Management**: View and manage applications
- **Status Updates**: Update application statuses (pending, reviewing, shortlisted, accepted, rejected)
- **Analytics**: View application counts for each job

### Common Features

- **Multi-Role Authentication**: Support for Job Seekers, HR, and Admins
- **Secure Login**: JWT-based authentication with persistent sessions
- **Profile Management**: Update personal information and settings

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: React Navigation (Stack & Bottom Tabs)
- **State Management**: React Context API
- **API Client**: Axios
- **Storage**: AsyncStorage for persistent auth
- **Image Picker**: expo-image-picker
- **Document Picker**: expo-document-picker

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator
- Backend API running (see backend README)

## Installation

1. Install dependencies:

```bash
npm install
```

2. Update API configuration:
   Edit `src/services/api.ts` and update the `API_BASE_URL`:

```typescript
const API_BASE_URL = 'http://your-backend-url:5000/api';
// For local development:
// Android Emulator: 'http://10.0.2.2:5000/api'
// iOS Simulator: 'http://localhost:5000/api'
// Physical Device: 'http://YOUR_IP_ADDRESS:5000/api'
```

3. Start the development server:

```bash
npm start
```

4. Run on your preferred platform:

- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Scan QR code with Expo Go app on your physical device

## Project Structure

```
src/
├── context/
│   └── AuthContext.tsx          # Authentication context
├── navigation/
│   └── AppNavigator.tsx         # Navigation configuration
├── screens/
│   ├── auth/
│   │   ├── LoginScreen.tsx
│   │   └── RegisterScreen.tsx
│   ├── jobseeker/
│   │   ├── JobListScreen.tsx
│   │   ├── JobDetailScreen.tsx
│   │   └── MyApplicationsScreen.tsx
│   ├── hr/
│   │   ├── PostJobScreen.tsx
│   │   ├── MyJobsScreen.tsx
│   │   └── ApplicationsScreen.tsx
│   └── profile/
│       └── ProfileScreen.tsx
└── services/
    └── api.ts                   # API service layer
```

## User Roles

1. **Job Seeker**: Can browse jobs, apply, and track applications
2. **HR**: Can post jobs and manage applications for their company
3. **Admin**: Company owner, can manage company and HR members
4. **SuperAdmin**: Full system access (for developers)

## Key Screens

### Authentication

- **Login**: Email/password authentication
- **Register**: Sign up with role selection

### Job Seeker Flow

1. Browse jobs with search and filters
2. View detailed job information
3. Apply with optional cover letter
4. Track application status

### HR Flow

1. Post new job openings
2. View all posted jobs
3. Manage applications
4. Update application statuses

## API Integration

The app connects to the Express backend API. Make sure the backend is running before using the app.

### API Endpoints Used

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/jobs` - Get all jobs
- `POST /api/applications` - Apply to job
- `GET /api/applications/my-applications` - Get user's applications
- `POST /api/jobs` - Create job (HR/Admin)
- `GET /api/applications/job/:jobId` - Get job applications (HR/Admin)
- And more...

## Development

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on web
npm run web
```

## Building for Production

```bash
# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

Note: You'll need to set up EAS (Expo Application Services) for production builds.

## Troubleshooting

### Cannot connect to backend

- Make sure the backend server is running
- Check the API_BASE_URL in `src/services/api.ts`
- For Android Emulator, use `10.0.2.2` instead of `localhost`
- For physical devices, use your computer's IP address

### Image/Document picker not working

- Make sure you've granted the necessary permissions
- On iOS, permissions are requested automatically
- On Android, check app permissions in settings

## License

ISC
