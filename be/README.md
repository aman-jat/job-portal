# Job Portal Backend API

A comprehensive job portal backend built with Express.js, TypeScript, and MongoDB featuring multi-role authentication, resume parsing, and job management capabilities.

## Features

- **Multi-Role Authentication**: Support for SuperAdmin, Admin, HR, and JobSeeker roles
- **JWT-based Security**: Secure authentication with role-based access control
- **Resume Parsing**: Automatic extraction of experiences, skills, projects, and certificates from PDF resumes
- **Company Management**: Admins can create companies and manage HR members
- **Job Posting**: HR and Admins can post, update, and manage job listings
- **Job Applications**: Job seekers can apply to jobs and track application status
- **File Uploads**: Support for profile pictures and resume uploads

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Resume Parsing**: pdf-parse
- **Security**: Helmet, bcryptjs

## Installation

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

- `MONGODB_URI`: Your MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `PORT`: Server port (default: 5000)

3. Start MongoDB (if running locally):

```bash
mongod
```

4. Run the development server:

```bash
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### User Profile

- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/profile-picture` - Upload profile picture
- `POST /api/users/resume` - Upload resume

### Resume Parsing

- `POST /api/resume/parse` - Parse uploaded resume
- `POST /api/resume/apply-parsed-data` - Apply parsed data to profile

### Companies

- `POST /api/companies` - Create company (Admin only)
- `GET /api/companies/:id` - Get company details
- `PUT /api/companies/:id` - Update company (Admin only)
- `POST /api/companies/:id/hr` - Add HR member (Admin only)
- `DELETE /api/companies/:id/hr/:hrId` - Remove HR member (Admin only)
- `GET /api/companies/my-company` - Get my company

### Jobs

- `POST /api/jobs` - Create job posting (HR/Admin)
- `GET /api/jobs` - Get all jobs (with filters)
- `GET /api/jobs/:id` - Get job details
- `PUT /api/jobs/:id` - Update job (HR/Admin)
- `DELETE /api/jobs/:id` - Delete job (HR/Admin)
- `GET /api/jobs/my-jobs` - Get my posted jobs

### Applications

- `POST /api/applications` - Apply to job (JobSeeker)
- `GET /api/applications/my-applications` - Get my applications
- `GET /api/applications/job/:jobId` - Get job applications (HR/Admin)
- `GET /api/applications/:id` - Get application details
- `PUT /api/applications/:id/status` - Update application status (HR/Admin)

## User Roles

1. **SuperAdmin**: Full system access (for developers)
2. **Admin**: Company owner, can manage company and HR members
3. **HR**: Company member, can post jobs and manage applications
4. **JobSeeker**: Can view jobs, apply, and manage profile

## Project Structure

```
src/
├── config/
│   ├── database.ts       # MongoDB connection
│   └── multer.ts         # File upload configuration
├── controllers/
│   ├── authController.ts
│   ├── userController.ts
│   ├── resumeController.ts
│   ├── companyController.ts
│   ├── jobController.ts
│   └── applicationController.ts
├── middleware/
│   └── auth.ts           # Authentication & authorization
├── models/
│   ├── User.ts
│   ├── Company.ts
│   ├── Job.ts
│   └── Application.ts
├── routes/
│   ├── authRoutes.ts
│   ├── userRoutes.ts
│   ├── resumeRoutes.ts
│   ├── companyRoutes.ts
│   ├── jobRoutes.ts
│   └── applicationRoutes.ts
├── utils/
│   └── jwt.ts            # JWT utilities
└── server.ts             # Main server file
```

## Development

```bash
# Run in development mode with hot reload
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

## Testing

You can test the API using tools like:

- Postman
- Thunder Client (VS Code extension)
- cURL

Example registration request:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe",
    "role": "jobseeker",
    "phone": "+1234567890"
  }'
```

## License

ISC
