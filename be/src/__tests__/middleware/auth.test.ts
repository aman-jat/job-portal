import { Request, Response, NextFunction } from 'express';
import { authenticate, authorize, AuthRequest } from '../../middleware/auth';
import { generateToken } from '../../utils/jwt';
import User, { UserRole } from '../../models/User';

describe('Auth Middleware', () => {
  let mockRequest: Partial<AuthRequest>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {
      headers: {},
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    nextFunction = jest.fn();
  });

  describe('authenticate middleware', () => {
    it('should authenticate with valid token', async () => {
      const user = new User({
        email: 'test@test.com',
        password: 'password123',
        name: 'Test User',
        role: UserRole.JOBSEEKER,
      });
      await user.save();

      const token = generateToken({
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      });

      mockRequest.headers = {
        authorization: `Bearer ${token}`,
      };

      await authenticate(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should fail without authorization header', async () => {
      await authenticate(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'No token provided' })
      );
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should fail with invalid token format', async () => {
      mockRequest.headers = {
        authorization: 'InvalidFormat token',
      };

      await authenticate(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should fail with invalid token', async () => {
      mockRequest.headers = {
        authorization: 'Bearer invalid_token_string',
      };

      await authenticate(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Invalid or expired token' })
      );
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should fail if user no longer exists', async () => {
      const token = generateToken({
        userId: '507f1f77bcf86cd799439011',
        email: 'deleted@test.com',
        role: UserRole.JOBSEEKER,
      });

      mockRequest.headers = {
        authorization: `Bearer ${token}`,
      };

      await authenticate(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'User not found' })
      );
      expect(nextFunction).not.toHaveBeenCalled();
    });
  });

  describe('authorize middleware', () => {
    it('should authorize user with correct role', () => {
      mockRequest.user = {
        userId: '123',
        email: 'test@test.com',
        role: UserRole.HR,
      };

      const middleware = authorize(UserRole.HR, UserRole.ADMIN);
      middleware(mockRequest as any, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should authorize with multiple allowed roles', () => {
      mockRequest.user = {
        userId: '123',
        email: 'test@test.com',
        role: UserRole.ADMIN,
      };

      const middleware = authorize(UserRole.HR, UserRole.ADMIN);
      middleware(mockRequest as any, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
    });

    it('should fail authorization with wrong role', () => {
      mockRequest.user = {
        userId: '123',
        email: 'test@test.com',
        role: UserRole.JOBSEEKER,
      };

      const middleware = authorize(UserRole.HR, UserRole.ADMIN);
      middleware(mockRequest as any, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'You do not have permission to access this resource',
        })
      );
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should fail if user not authenticated', () => {
      const middleware = authorize(UserRole.HR);
      middleware(mockRequest as any, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Not authenticated' })
      );
      expect(nextFunction).not.toHaveBeenCalled();
    });
  });
});
