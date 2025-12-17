import { generateToken, verifyToken } from '../../utils/jwt';
import { UserRole } from '../../models/User';

describe('JWT Utils', () => {
  describe('generateToken', () => {
    it('should generate a valid token', () => {
      const payload = {
        userId: '123',
        email: 'test@test.com',
        role: UserRole.JOBSEEKER,
      };

      const token = generateToken(payload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });

    it('should generate different tokens for different payloads', () => {
      const payload1 = {
        userId: '123',
        email: 'test1@test.com',
        role: UserRole.JOBSEEKER,
      };

      const payload2 = {
        userId: '456',
        email: 'test2@test.com',
        role: UserRole.HR,
      };

      const token1 = generateToken(payload1);
      const token2 = generateToken(payload2);

      expect(token1).not.toBe(token2);
    });
  });

  describe('verifyToken', () => {
    it('should verify and decode a valid token', () => {
      const payload = {
        userId: '123',
        email: 'test@test.com',
        role: UserRole.JOBSEEKER,
      };

      const token = generateToken(payload);
      const decoded = verifyToken(token);

      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.email).toBe(payload.email);
      expect(decoded.role).toBe(payload.role);
    });

    it('should throw error for invalid token', () => {
      expect(() => {
        verifyToken('invalid_token');
      }).toThrow('Invalid or expired token');
    });

    it('should throw error for malformed token', () => {
      expect(() => {
        verifyToken('not.a.token');
      }).toThrow('Invalid or expired token');
    });

    it('should throw error for empty token', () => {
      expect(() => {
        verifyToken('');
      }).toThrow('Invalid or expired token');
    });
  });

  describe('Token lifecycle', () => {
    it('should generate and verify token successfully', () => {
      const payload = {
        userId: '789',
        email: 'lifecycle@test.com',
        role: UserRole.ADMIN,
      };

      const token = generateToken(payload);
      const decoded = verifyToken(token);

      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.email).toBe(payload.email);
      expect(decoded.role).toBe(payload.role);
    });
  });
});
