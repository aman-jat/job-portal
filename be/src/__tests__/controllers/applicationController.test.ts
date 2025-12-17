import request from 'supertest';
import app from '../../app';
import User, { UserRole } from '../../models/User';
import Company from '../../models/Company';
import Job from '../../models/Job';

describe('Application Controller', () => {
  let jobSeekerToken: string;
  let hrToken: string;
  let jobId: string;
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

    // Create job
    const job = new Job({
      title: 'Test Job',
      description: 'Test description',
      skills: ['JavaScript'],
      salaryRange: { min: 50000, max: 70000, currency: 'USD' },
      location: 'Remote',
      jobType: 'full-time',
      experienceLevel: 'mid',
      company: companyId,
      postedBy: hrUserId,
    });
    await job.save();
    jobId = job._id.toString();

    // Create job seeker
    const seekerResponse = await request(app).post('/api/auth/register').send({
      email: 'seeker@test.com',
      password: 'password123',
      name: 'Job Seeker',
      role: UserRole.JOBSEEKER,
    });
    jobSeekerToken = seekerResponse.body.token;
  });

  describe('POST /api/applications', () => {
    it('should apply to job successfully', async () => {
      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({
          jobId,
          coverLetter: 'I am very interested in this position',
        })
        .expect(201);

      expect(response.body).toHaveProperty('application');
      expect(response.body.application.status).toBe('pending');
      expect(response.body.application.coverLetter).toBe(
        'I am very interested in this position'
      );
    });

    it('should apply to job without cover letter', async () => {
      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ jobId })
        .expect(201);

      expect(response.body.application.status).toBe('pending');
    });

    it('should fail to apply to non-existent job', async () => {
      const fakeJobId = '507f1f77bcf86cd799439011';
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ jobId: fakeJobId })
        .expect(404);
    });

    it('should fail to apply twice to same job', async () => {
      // First application
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ jobId })
        .expect(201);

      // Second application
      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ jobId })
        .expect(400);

      expect(response.body.message).toContain('already applied');
    });

    it('should fail to apply as HR', async () => {
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ jobId })
        .expect(403);
    });

    it('should increment job applications count', async () => {
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ jobId });

      const job = await Job.findById(jobId);
      expect(job?.applicationsCount).toBe(1);
    });
  });

  describe('GET /api/applications/my-applications', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ jobId, coverLetter: 'Test cover letter' });
    });

    it('should get all applications for current user', async () => {
      const response = await request(app)
        .get('/api/applications/my-applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('applications');
      expect(response.body.applications.length).toBeGreaterThan(0);
      expect(response.body.applications[0]).toHaveProperty('job');
    });

    it('should return empty array if no applications', async () => {
      // Create new job seeker
      const newSeekerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'newseeker@test.com',
          password: 'password123',
          name: 'New Seeker',
          role: UserRole.JOBSEEKER,
        });

      const response = await request(app)
        .get('/api/applications/my-applications')
        .set('Authorization', `Bearer ${newSeekerResponse.body.token}`)
        .expect(200);

      expect(response.body.applications).toHaveLength(0);
    });
  });

  describe('GET /api/applications/job/:jobId', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ jobId });
    });

    it('should get applications for job as HR', async () => {
      const response = await request(app)
        .get(`/api/applications/job/${jobId}`)
        .set('Authorization', `Bearer ${hrToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('applications');
      expect(response.body.applications.length).toBeGreaterThan(0);
    });

    it('should fail to get applications as job seeker', async () => {
      await request(app)
        .get(`/api/applications/job/${jobId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(403);
    });

    it('should fail to get applications for non-existent job', async () => {
      const fakeJobId = '507f1f77bcf86cd799439011';
      await request(app)
        .get(`/api/applications/job/${fakeJobId}`)
        .set('Authorization', `Bearer ${hrToken}`)
        .expect(404);
    });
  });

  describe('PUT /api/applications/:id/status', () => {
    let applicationId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ jobId });
      applicationId = response.body.application._id;
    });

    it('should update application status as HR', async () => {
      const response = await request(app)
        .put(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ status: 'reviewing' })
        .expect(200);

      expect(response.body.application.status).toBe('reviewing');
    });

    it('should update to shortlisted status', async () => {
      const response = await request(app)
        .put(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ status: 'shortlisted' })
        .expect(200);

      expect(response.body.application.status).toBe('shortlisted');
    });

    it('should update to accepted status', async () => {
      const response = await request(app)
        .put(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ status: 'accepted' })
        .expect(200);

      expect(response.body.application.status).toBe('accepted');
    });

    it('should update to rejected status', async () => {
      const response = await request(app)
        .put(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ status: 'rejected' })
        .expect(200);

      expect(response.body.application.status).toBe('rejected');
    });

    it('should fail with invalid status', async () => {
      const response = await request(app)
        .put(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ status: 'invalid_status' })
        .expect(400);

      expect(response.body.message).toContain('Invalid status');
    });

    it('should fail to update status as job seeker', async () => {
      await request(app)
        .put(`/api/applications/${applicationId}/status`)
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ status: 'reviewing' })
        .expect(403);
    });
  });

  describe('GET /api/applications/:id', () => {
    let applicationId: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .send({ jobId });
      applicationId = response.body.application._id;
    });

    it('should get application as applicant', async () => {
      const response = await request(app)
        .get(`/api/applications/${applicationId}`)
        .set('Authorization', `Bearer ${jobSeekerToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('application');
      expect(response.body.application._id).toBe(applicationId);
    });

    it('should get application as job poster', async () => {
      const response = await request(app)
        .get(`/api/applications/${applicationId}`)
        .set('Authorization', `Bearer ${hrToken}`)
        .expect(200);

      expect(response.body.application._id).toBe(applicationId);
    });

    it('should fail to get application as other user', async () => {
      // Create another job seeker
      const otherSeekerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'other@test.com',
          password: 'password123',
          name: 'Other Seeker',
          role: UserRole.JOBSEEKER,
        });

      await request(app)
        .get(`/api/applications/${applicationId}`)
        .set('Authorization', `Bearer ${otherSeekerResponse.body.token}`)
        .expect(403);
    });
  });
});
