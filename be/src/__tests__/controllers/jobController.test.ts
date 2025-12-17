import request from 'supertest';
import app from '../../app';
import User, { UserRole } from '../../models/User';
import Company from '../../models/Company';

describe('Job Controller', () => {
  let hrToken: string;
  let jobSeekerToken: string;
  let companyId: string;
  let hrUserId: string;

  beforeEach(async () => {
    // Create HR user
    const hrResponse = await request(app).post('/api/auth/register').send({
      email: 'hr@test.com',
      password: 'password123',
      name: 'HR User',
      role: UserRole.HR,
    });
    hrToken = hrResponse.body.token;
    hrUserId = hrResponse.body.user.id;

    // Create company
    const company = new Company({
      name: 'Test Company',
      description: 'A test company',
      industry: 'Technology',
      location: 'New York',
      admin: hrUserId,
    });
    await company.save();
    companyId = company._id.toString();

    // Update HR user with company
    await User.findByIdAndUpdate(hrUserId, { company: companyId });

    // Create job seeker user
    const seekerResponse = await request(app).post('/api/auth/register').send({
      email: 'seeker@test.com',
      password: 'password123',
      name: 'Job Seeker',
      role: UserRole.JOBSEEKER,
    });
    jobSeekerToken = seekerResponse.body.token;
  });

  describe('POST /api/jobs', () => {
    it('should create a job successfully as HR', async () => {
      const jobData = {
        title: 'Senior Developer',
        description: 'We are looking for a senior developer',
        skills: ['JavaScript', 'TypeScript', 'React'],
        salaryRange: {
          min: 80000,
          max: 120000,
          currency: 'USD',
        },
        location: 'Remote',
        jobType: 'full-time',
        experienceLevel: 'senior',
      };

      const response = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${hrToken}`)
        .send(jobData)
        .expect(201);

      expect(response.body).toHaveProperty('job');
      expect(response.body.job.title).toBe(jobData.title);
      expect(response.body.job.skills).toEqual(jobData.skills);
      expect(response.body.job.status).toBe('active');
    });

    it('should fail to create job without company', async () => {
      // Create a new HR without company
      const newHrResponse = await request(app).post('/api/auth/register').send({
        email: 'newhr@test.com',
        password: 'password123',
        name: 'New HR',
        role: UserRole.HR,
      });

      const jobData = {
        title: 'Developer',
        description: 'Job description',
        skills: ['JavaScript'],
        salaryRange: { min: 50000, max: 70000, currency: 'USD' },
        location: 'Remote',
        jobType: 'full-time',
        experienceLevel: 'mid',
      };

      const response = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${newHrResponse.body.token}`)
        .send(jobData)
        .expect(400);

      expect(response.body.message).toContain('company');
    });

    it('should fail to create job as job seeker', async () => {
      const jobData = {
        title: 'Developer',
        description: 'Job description',
        skills: ['JavaScript'],
        salaryRange: { min: 50000, max: 70000, currency: 'USD' },
        location: 'Remote',
        jobType: 'full-time',
        experienceLevel: 'mid',
      };

      await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send(jobData)
        .expect(403);
    });
  });

  describe('GET /api/jobs', () => {
    beforeEach(async () => {
      // Create multiple jobs
      const jobs = [
        {
          title: 'Frontend Developer',
          description: 'React developer needed',
          skills: ['React', 'JavaScript'],
          salaryRange: { min: 60000, max: 90000, currency: 'USD' },
          location: 'New York',
          jobType: 'full-time',
          experienceLevel: 'mid',
          company: companyId,
          postedBy: hrUserId,
        },
        {
          title: 'Backend Developer',
          description: 'Node.js developer needed',
          skills: ['Node.js', 'TypeScript'],
          salaryRange: { min: 70000, max: 100000, currency: 'USD' },
          location: 'Remote',
          jobType: 'full-time',
          experienceLevel: 'senior',
          company: companyId,
          postedBy: hrUserId,
        },
      ];

      for (const job of jobs) {
        await request(app)
          .post('/api/jobs')
          .set('Authorization', `Bearer ${hrToken}`)
          .send(job);
      }
    });

    it('should get all jobs', async () => {
      const response = await request(app)
        .get('/api/jobs')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('jobs');
      expect(response.body.jobs.length).toBeGreaterThan(0);
      expect(response.body).toHaveProperty('pagination');
    });

    it('should filter jobs by skills', async () => {
      const response = await request(app)
        .get('/api/jobs?skills=React')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(200);

      expect(response.body.jobs.length).toBeGreaterThan(0);
      expect(response.body.jobs[0].skills).toContain('React');
    });

    it('should search jobs by text', async () => {
      const response = await request(app)
        .get('/api/jobs?search=Frontend')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(200);

      expect(response.body.jobs.length).toBeGreaterThan(0);
    });

    it('should filter jobs by job type', async () => {
      const response = await request(app)
        .get('/api/jobs?jobType=full-time')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(200);

      expect(response.body.jobs.length).toBeGreaterThan(0);
      response.body.jobs.forEach((job: any) => {
        expect(job.jobType).toBe('full-time');
      });
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/jobs?page=1&limit=1')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(200);

      expect(response.body.jobs.length).toBe(1);
      expect(response.body.pagination.limit).toBe(1);
    });
  });

  describe('GET /api/jobs/:id', () => {
    let jobId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${hrToken}`)
        .send({
          title: 'Test Job',
          description: 'Test description',
          skills: ['JavaScript'],
          salaryRange: { min: 50000, max: 70000, currency: 'USD' },
          location: 'Remote',
          jobType: 'full-time',
          experienceLevel: 'mid',
        });
      jobId = response.body.job._id;
    });

    it('should get job by id', async () => {
      const response = await request(app)
        .get(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('job');
      expect(response.body.job._id).toBe(jobId);
    });

    it('should return 404 for non-existent job', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      await request(app)
        .get(`/api/jobs/${fakeId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(404);
    });
  });

  describe('PUT /api/jobs/:id', () => {
    let jobId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${hrToken}`)
        .send({
          title: 'Original Title',
          description: 'Original description',
          skills: ['JavaScript'],
          salaryRange: { min: 50000, max: 70000, currency: 'USD' },
          location: 'Remote',
          jobType: 'full-time',
          experienceLevel: 'mid',
        });
      jobId = response.body.job._id;
    });

    it('should update job as the poster', async () => {
      const updates = {
        title: 'Updated Title',
        description: 'Updated description',
      };

      const response = await request(app)
        .put(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send(updates)
        .expect(200);

      expect(response.body.job.title).toBe(updates.title);
      expect(response.body.job.description).toBe(updates.description);
    });

    it('should fail to update job as non-poster', async () => {
      const updates = {
        title: 'Updated Title',
      };

      await request(app)
        .put(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send(updates)
        .expect(403);
    });
  });

  describe('DELETE /api/jobs/:id', () => {
    let jobId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${hrToken}`)
        .send({
          title: 'Job to Delete',
          description: 'Will be deleted',
          skills: ['JavaScript'],
          salaryRange: { min: 50000, max: 70000, currency: 'USD' },
          location: 'Remote',
          jobType: 'full-time',
          experienceLevel: 'mid',
        });
      jobId = response.body.job._id;
    });

    it('should delete job as the poster', async () => {
      await request(app)
        .delete(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${hrToken}`)
        .expect(200);

      // Verify job is deleted
      await request(app)
        .get(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(404);
    });

    it('should fail to delete job as non-poster', async () => {
      await request(app)
        .delete(`/api/jobs/${jobId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(403);
    });
  });

  describe('GET /api/jobs/my-jobs', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${hrToken}`)
        .send({
          title: 'My Job',
          description: 'My job description',
          skills: ['JavaScript'],
          salaryRange: { min: 50000, max: 70000, currency: 'USD' },
          location: 'Remote',
          jobType: 'full-time',
          experienceLevel: 'mid',
        });
    });

    it('should get jobs posted by current user', async () => {
      const response = await request(app)
        .get('/api/jobs/my-jobs')
        .set('Authorization', `Bearer ${hrToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('jobs');
      expect(response.body.jobs.length).toBeGreaterThan(0);
    });
  });
});
