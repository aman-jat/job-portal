import User, { UserRole } from '../../models/User';

describe('User Model', () => {
  describe('Password Hashing', () => {
    it('should hash password before saving', async () => {
      const user = new User({
        email: 'hash@test.com',
        password: 'plainpassword',
        name: 'Hash Test',
        role: UserRole.JOBSEEKER,
      });

      await user.save();

      expect(user.password).not.toBe('plainpassword');
      expect(user.password.length).toBeGreaterThan(20);
    });

    it('should not rehash password if not modified', async () => {
      const user = new User({
        email: 'nohash@test.com',
        password: 'password123',
        name: 'No Hash Test',
        role: UserRole.JOBSEEKER,
      });

      await user.save();
      const firstHash = user.password;

      user.name = 'Updated Name';
      await user.save();

      expect(user.password).toBe(firstHash);
    });
  });

  describe('comparePassword Method', () => {
    it('should return true for correct password', async () => {
      const user = new User({
        email: 'compare@test.com',
        password: 'correctpassword',
        name: 'Compare Test',
        role: UserRole.JOBSEEKER,
      });

      await user.save();

      const isMatch = await user.comparePassword('correctpassword');
      expect(isMatch).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const user = new User({
        email: 'compare2@test.com',
        password: 'correctpassword',
        name: 'Compare Test 2',
        role: UserRole.JOBSEEKER,
      });

      await user.save();

      const isMatch = await user.comparePassword('wrongpassword');
      expect(isMatch).toBe(false);
    });
  });

  describe('User Validation', () => {
    it('should require email', async () => {
      const user = new User({
        password: 'password123',
        name: 'Test User',
        role: UserRole.JOBSEEKER,
      });

      await expect(user.save()).rejects.toThrow();
    });

    it('should require password', async () => {
      const user = new User({
        email: 'test@test.com',
        name: 'Test User',
        role: UserRole.JOBSEEKER,
      });

      await expect(user.save()).rejects.toThrow();
    });

    it('should require name', async () => {
      const user = new User({
        email: 'test@test.com',
        password: 'password123',
        role: UserRole.JOBSEEKER,
      });

      await expect(user.save()).rejects.toThrow();
    });

    it('should require role', async () => {
      const user = new User({
        email: 'test@test.com',
        password: 'password123',
        name: 'Test User',
      });

      await expect(user.save()).rejects.toThrow();
    });

    it('should enforce unique email', async () => {
      const user1 = new User({
        email: 'unique@test.com',
        password: 'password123',
        name: 'User 1',
        role: UserRole.JOBSEEKER,
      });
      await user1.save();

      const user2 = new User({
        email: 'unique@test.com',
        password: 'password123',
        name: 'User 2',
        role: UserRole.JOBSEEKER,
      });

      await expect(user2.save()).rejects.toThrow();
    });

    it('should convert email to lowercase', async () => {
      const user = new User({
        email: 'UPPERCASE@TEST.COM',
        password: 'password123',
        name: 'Test User',
        role: UserRole.JOBSEEKER,
      });

      await user.save();
      expect(user.email).toBe('uppercase@test.com');
    });
  });

  describe('JobSeeker Fields', () => {
    it('should allow jobseeker-specific fields', async () => {
      const user = new User({
        email: 'jobseeker@test.com',
        password: 'password123',
        name: 'Job Seeker',
        role: UserRole.JOBSEEKER,
        skills: ['JavaScript', 'TypeScript', 'React'],
        summary: 'Experienced developer',
        experiences: [
          {
            company: 'Tech Corp',
            position: 'Developer',
            startDate: new Date('2020-01-01'),
            endDate: new Date('2022-01-01'),
            current: false,
            description: 'Worked on various projects',
          },
        ],
        projects: [
          {
            title: 'E-commerce Platform',
            description: 'Built a full-stack e-commerce platform',
            technologies: ['React', 'Node.js', 'MongoDB'],
            startDate: new Date('2021-01-01'),
          },
        ],
        certificates: [
          {
            name: 'AWS Certified Developer',
            issuer: 'Amazon',
            issueDate: new Date('2021-06-01'),
          },
        ],
      });

      await user.save();

      expect(user.skills).toHaveLength(3);
      expect(user.experiences).toHaveLength(1);
      expect(user.projects).toHaveLength(1);
      expect(user.certificates).toHaveLength(1);
    });
  });

  describe('Timestamps', () => {
    it('should have createdAt and updatedAt timestamps', async () => {
      const user = new User({
        email: 'timestamp@test.com',
        password: 'password123',
        name: 'Timestamp Test',
        role: UserRole.JOBSEEKER,
      });

      await user.save();

      expect(user.createdAt).toBeDefined();
      expect(user.updatedAt).toBeDefined();
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });
  });
});
