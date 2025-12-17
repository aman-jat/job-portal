# Backend Testing Guide

This document describes the test suite for the Job Portal Backend API.

## Test Framework

- **Jest**: Testing framework
- **Supertest**: HTTP assertions
- **MongoDB Memory Server**: In-memory MongoDB for isolated tests
- **ts-jest**: TypeScript support for Jest

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Structure

```
src/__tests__/
├── setup.ts                          # Test setup and teardown
├── controllers/
│   ├── authController.test.ts        # Auth endpoints tests
│   ├── jobController.test.ts         # Job CRUD tests
│   └── applicationController.test.ts # Application tests
├── models/
│   └── User.test.ts                  # User model tests
├── middleware/
│   └── auth.test.ts                  # Auth middleware tests
└── utils/
    └── jwt.test.ts                   # JWT utility tests
```

## Test Coverage

### Auth Controller Tests

- ✅ User registration (all roles)
- ✅ Duplicate email prevention
- ✅ SuperAdmin registration prevention
- ✅ Invalid role validation
- ✅ User login with correct credentials
- ✅ Login failure with wrong password
- ✅ Login failure with non-existent email
- ✅ Get current user with valid token
- ✅ Token validation and error handling

### User Model Tests

- ✅ Password hashing before save
- ✅ Password comparison method
- ✅ Field validation (email, password, name, role)
- ✅ Unique email constraint
- ✅ Email lowercase conversion
- ✅ JobSeeker-specific fields
- ✅ Timestamps (createdAt, updatedAt)

### Job Controller Tests

- ✅ Create job as HR/Admin
- ✅ Prevent job creation without company
- ✅ Authorization checks (HR/Admin only)
- ✅ Get all jobs with pagination
- ✅ Filter jobs by skills
- ✅ Search jobs by text
- ✅ Filter by job type and experience level
- ✅ Get job by ID
- ✅ Update job (only by poster)
- ✅ Delete job (only by poster)
- ✅ Get jobs posted by current user

### Application Controller Tests

- ✅ Apply to job successfully
- ✅ Apply with/without cover letter
- ✅ Prevent duplicate applications
- ✅ Increment job applications count
- ✅ Get user's applications
- ✅ Get applications for a job (HR only)
- ✅ Update application status (HR only)
- ✅ All status transitions (pending → reviewing → shortlisted → accepted/rejected)
- ✅ Invalid status validation
- ✅ Access control for viewing applications

### Middleware Tests

- ✅ Authenticate with valid token
- ✅ Fail without authorization header
- ✅ Fail with invalid token format
- ✅ Fail with invalid token
- ✅ Fail if user deleted
- ✅ Authorize with correct role
- ✅ Authorize with multiple allowed roles
- ✅ Fail authorization with wrong role
- ✅ Fail if not authenticated

### JWT Utility Tests

- ✅ Generate valid tokens
- ✅ Generate different tokens for different payloads
- ✅ Verify and decode valid tokens
- ✅ Throw error for invalid tokens
- ✅ Token lifecycle (generate → verify)

## Test Database

Tests use **MongoDB Memory Server** which:

- Creates an in-memory MongoDB instance
- Provides complete isolation between tests
- Automatically cleans up after each test
- No need for a running MongoDB instance

## Test Patterns

### Setup and Teardown

```typescript
beforeAll(async () => {
  // Connect to in-memory MongoDB
});

afterAll(async () => {
  // Disconnect and stop MongoDB
});

afterEach(async () => {
  // Clear all collections
});
```

### Creating Test Users

```typescript
const response = await request(app).post('/api/auth/register').send({
  email: 'test@test.com',
  password: 'password123',
  name: 'Test User',
  role: UserRole.JOBSEEKER,
});

const token = response.body.token;
```

### Making Authenticated Requests

```typescript
const response = await request(app)
  .get('/api/jobs')
  .set('Authorization', `Bearer ${token}`)
  .expect(200);
```

### Testing Error Cases

```typescript
it('should fail with invalid data', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      /* missing required fields */
    })
    .expect(400);

  expect(response.body).toHaveProperty('message');
});
```

## Coverage Goals

Target coverage: **80%+**

Current coverage areas:

- ✅ Controllers: All major endpoints
- ✅ Models: Validation and methods
- ✅ Middleware: Auth and authorization
- ✅ Utils: JWT operations

## Best Practices

1. **Isolation**: Each test is independent
2. **Cleanup**: Database cleared after each test
3. **Descriptive Names**: Test names clearly describe what they test
4. **Arrange-Act-Assert**: Clear test structure
5. **Edge Cases**: Test both success and failure scenarios
6. **Authorization**: Test access control thoroughly

## Adding New Tests

1. Create test file in appropriate directory
2. Import required dependencies
3. Set up test data in `beforeEach`
4. Write descriptive test cases
5. Test both success and error paths
6. Run tests to verify

Example:

```typescript
import request from 'supertest';
import app from '../../server';

describe('Feature Name', () => {
  beforeEach(async () => {
    // Setup test data
  });

  it('should do something successfully', async () => {
    const response = await request(app)
      .post('/api/endpoint')
      .send({ data })
      .expect(200);

    expect(response.body).toHaveProperty('expectedField');
  });

  it('should fail with invalid input', async () => {
    await request(app).post('/api/endpoint').send({ invalidData }).expect(400);
  });
});
```

## Continuous Integration

Tests should be run:

- Before every commit
- In CI/CD pipeline
- Before deployment

## Troubleshooting

### Tests Hanging

- Check for unclosed database connections
- Ensure all async operations are awaited

### Random Failures

- Check for test interdependencies
- Verify database cleanup between tests

### Timeout Errors

- Increase Jest timeout if needed
- Check for infinite loops or blocking operations

## Future Enhancements

- [ ] Integration tests for complete user flows
- [ ] Performance tests
- [ ] Load testing
- [ ] E2E tests with real database
- [ ] Mock external services
- [ ] Test data factories
