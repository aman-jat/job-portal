# Job Portal API - Postman Collection

This directory contains Postman collection and environment files for testing the Job Portal API.

## Files

- **Job-Portal-API.postman_collection.json** - Complete API collection with all endpoints
- **Job-Portal-Local.postman_environment.json** - Environment configuration for local development

## How to Import

### Import Collection

1. Open Postman
2. Click **Import** button (top left)
3. Select `Job-Portal-API.postman_collection.json`
4. Click **Import**

### Import Environment

1. Click the **Environments** icon (left sidebar)
2. Click **Import**
3. Select `Job-Portal-Local.postman_environment.json`
4. Click **Import**
5. Select "Job Portal - Local" from the environment dropdown (top right)

## Collection Structure

The collection is organized into the following folders:

### 1. Health Check

- **Health Check** - Check API health status
- **Root Endpoint** - Get API information

### 2. Authentication

- **Register Job Seeker** - Create a new job seeker account
- **Register HR** - Create a new HR account
- **Register Admin** - Create a new admin account
- **Login** - Authenticate and get JWT token
- **Get Current User** - Get authenticated user details

### 3. User Profile

- **Get Profile** - Retrieve user profile
- **Update Profile** - Update user information (skills, experience, education, etc.)
- **Upload Profile Picture** - Upload profile image
- **Upload Resume** - Upload resume PDF

### 4. Resume Parsing

- **Parse Resume** - Parse uploaded resume to extract information
- **Apply Parsed Data** - Apply extracted data to user profile

### 5. Companies

- **Create Company** - Create a new company (Admin only)
- **Get My Company** - Get company details for HR/Admin
- **Get Company by ID** - Get specific company details
- **Update Company** - Update company information (Admin only)
- **Add HR Member** - Add HR user to company (Admin only)
- **Remove HR Member** - Remove HR user from company (Admin only)

### 6. Jobs

- **Create Job** - Post a new job (HR/Admin only)
- **Get All Jobs** - List all jobs with filters and pagination
- **Get My Jobs** - Get jobs posted by current user (HR/Admin only)
- **Get Job by ID** - Get specific job details
- **Update Job** - Update job information (HR/Admin only)
- **Delete Job** - Delete a job posting (HR/Admin only)

### 7. Applications

- **Apply to Job** - Submit job application (Job Seeker only)
- **Get My Applications** - Get all applications by current user (Job Seeker only)
- **Get Job Applications** - Get all applications for a specific job (HR/Admin only)
- **Get Application by ID** - Get specific application details
- **Update Application Status** - Update application status (HR/Admin only)

## Authentication

The collection uses **Bearer Token** authentication. After logging in or registering, the auth token is automatically saved to the collection variable `{{authToken}}` and used for subsequent requests.

## Variables

The collection uses the following variables:

- `baseUrl` - API base URL (default: http://localhost:5000)
- `authToken` - JWT authentication token (auto-populated on login)
- `userId` - Current user ID (auto-populated on login)
- `companyId` - Company ID (auto-populated when creating a company)
- `jobId` - Job ID (auto-populated when creating a job)
- `applicationId` - Application ID (auto-populated when applying to a job)

## User Roles

The API supports the following user roles:

- **jobseeker** - Can apply to jobs, manage profile
- **hr** - Can post jobs, view applications, manage company
- **admin** - Can create companies, manage HR members, post jobs
- **superadmin** - Full system access

## Testing Workflow

### For Job Seekers:

1. Register as job seeker or login
2. Update profile with skills and experience
3. Upload resume (optional)
4. Parse resume to auto-fill profile (optional)
5. Browse available jobs
6. Apply to jobs
7. Check application status

### For HR/Recruiters:

1. Register as HR or login
2. Create or join a company (admin creates, HR joins)
3. Post job openings
4. View applications for posted jobs
5. Update application statuses

### For Admins:

1. Register as admin or login
2. Create company
3. Add HR members to company
4. Post jobs
5. Manage applications

## Query Parameters for Get Jobs

The "Get All Jobs" endpoint supports the following query parameters:

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `search` - Text search in title and description
- `skills` - Comma-separated list of skills (e.g., "JavaScript,React")
- `minSalary` - Minimum salary filter
- `maxSalary` - Maximum salary filter
- `jobType` - Job type (full-time, part-time, contract, internship)
- `experienceLevel` - Experience level (entry, mid, senior, lead)

## Application Statuses

Available application statuses:

- `pending` - Initial status
- `shortlisted` - Candidate shortlisted for interview
- `interviewing` - Interview in progress
- `rejected` - Application rejected
- `accepted` - Offer accepted

## File Uploads

For file upload endpoints (Profile Picture, Resume):

1. Select the request
2. Go to **Body** tab
3. Select **form-data**
4. Set key name (e.g., "profilePicture" or "resume")
5. Change type to **File**
6. Click **Select Files** and choose your file

## Notes

- Make sure your backend server is running on `http://localhost:5000` before testing
- The collection automatically saves authentication tokens after login/register
- Some endpoints require specific user roles (check endpoint descriptions)
- File uploads support images (jpg, jpeg, png) for profile pictures and PDF for resumes

## Troubleshooting

**401 Unauthorized Error:**

- Make sure you're logged in
- Check if the `authToken` variable is set
- Token might be expired - try logging in again

**403 Forbidden Error:**

- Your user role doesn't have permission for this endpoint
- Check the required role in the endpoint description

**404 Not Found Error:**

- Check if the resource ID (jobId, companyId, etc.) is correct
- Make sure the resource exists in the database

**500 Server Error:**

- Check server logs for detailed error information
- Ensure MongoDB is running and connected

## Support

For issues or questions, please check the API documentation or contact the development team.
