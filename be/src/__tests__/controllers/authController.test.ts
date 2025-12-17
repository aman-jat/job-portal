import request from 'supertest';
import app from '../../app';
import User, { UserRole } from '../../models/User';

describe('Auth Controller', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new job seeker successfully', async () => {
      const userData = {
        email: 'jobseeker@test.com',
        password: 'password123',
        name: 'John Doe',
        role: UserRole.JOBSEEKER,
        phone: '+1234567890',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(userData.email);
      expect(response.body.user.name).toBe(userData.name);
      expect(response.body.user.role).toBe(userData.role);
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should register a new HR successfully', async () => {
      const userData = {
        email: 'hr@test.com',
        password: 'password123',
        name: 'Jane HR',
        role: UserRole.HR,
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.user.role).toBe(UserRole.HR);
    });

    it('should register a new admin successfully', async () => {
      const userData = {
        email: 'admin@test.com',
        password: 'password123',
        name: 'Admin User',
        role: UserRole.ADMIN,
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.user.role).toBe(UserRole.ADMIN);
    });

    it('should fail to register with missing fields', async () => {
      const userData = {
        email: 'test@test.com',
        password: 'password123',
        // missing name and role
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should fail to register with duplicate email', async () => {
      const userData = {
        email: 'duplicate@test.com',
        password: 'password123',
        name: 'Test User',
        role: UserRole.JOBSEEKER,
      };

      // First registration
      await request(app).post('/api/auth/register').send(userData).expect(201);

      // Duplicate registration
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.message).toContain('already exists');
    });

    it('should fail to register as superadmin', async () => {
      const userData = {
        email: 'superadmin@test.com',
        password: 'password123',
        name: 'Super Admin',
        role: UserRole.SUPERADMIN,
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(403);

      expect(response.body.message).toContain('superadmin');
    });

    it('should fail with invalid role', async () => {
      const userData = {
        email: 'test@test.com',
        password: 'password123',
        name: 'Test User',
        role: 'invalid_role',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.message).toContain('Invalid role');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a test user
      const user = new User({
        email: 'login@test.com',
        password: 'password123',
        name: 'Login Test',
        role: UserRole.JOBSEEKER,
      });
      await user.save();
    });

    it('should login successfully with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@test.com',
          password: 'password123',
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe('login@test.com');
    });

    it('should fail login with incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@test.com',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body.message).toContain('Invalid credentials');
    });

    it('should fail login with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'password123',
        })
        .expect(401);

      expect(response.body.message).toContain('Invalid credentials');
    });

    it('should fail login with missing fields', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@test.com',
          // missing password
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });

  describe('GET /api/auth/me', () => {
    let token: string;

    beforeEach(async () => {
      // Register and get token
      const response = await request(app).post('/api/auth/register').send({
        email: 'me@test.com',
        password: 'password123',
        name: 'Me Test',
        role: UserRole.JOBSEEKER,
      });
      token = response.body.token;
    });

    it('should get current user with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe('me@test.com');
    });

    it('should fail without token', async () => {
      const response = await request(app).get('/api/auth/me').expect(401);

      expect(response.body.message).toContain('No token provided');
    });

    it('should fail with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid_token')
        .expect(401);

      expect(response.body.message).toContain('Invalid or expired token');
    });
  });
});
