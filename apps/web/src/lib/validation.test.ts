import { describe, it, expect } from 'vitest';
import { 
  signUpSchema, 
  signInSchema, 
  createCommentSchema, 
  createReviewSchema,
  sanitizeInput,
  validateData
} from './validation';

describe('Validation Schemas', () => {
  describe('signUpSchema', () => {
    it('validates correct signup data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'Password123!',
        username: 'testuser'
      };

      const result = validateData(signUpSchema, validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe(validData.email);
      }
    });

    it('rejects weak password', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'weak',
        username: 'testuser'
      };

      const result = validateData(signUpSchema, invalidData);
      expect(result.success).toBe(false);
    });

    it('rejects invalid email', () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'Password123!',
        username: 'testuser'
      };

      const result = validateData(signUpSchema, invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('signInSchema', () => {
    it('validates correct signin data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'password123'
      };

      const result = validateData(signInSchema, validData);
      expect(result.success).toBe(true);
    });
  });

  describe('createCommentSchema', () => {
    it('validates correct comment', () => {
      const validData = {
        content: 'This is a valid comment'
      };

      const result = validateData(createCommentSchema, validData);
      expect(result.success).toBe(true);
    });

    it('rejects empty comment', () => {
      const invalidData = {
        content: ''
      };

      const result = validateData(createCommentSchema, invalidData);
      expect(result.success).toBe(false);
    });

    it('rejects too long comment', () => {
      const invalidData = {
        content: 'a'.repeat(501)
      };

      const result = validateData(createCommentSchema, invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('createReviewSchema', () => {
    it('validates correct review', () => {
      const validData = {
        rating: 5,
        title: 'Great product',
        content: 'This product exceeded my expectations with excellent quality and fast shipping.',
        verified_purchase: true
      };

      const result = validateData(createReviewSchema, validData);
      expect(result.success).toBe(true);
    });

    it('rejects invalid rating', () => {
      const invalidData = {
        rating: 6,
        title: 'Great product',
        content: 'Good product',
        verified_purchase: false
      };

      const result = validateData(createReviewSchema, invalidData);
      expect(result.success).toBe(false);
    });
  });
});

describe('Utility Functions', () => {
  describe('sanitizeInput', () => {
    it('trims whitespace', () => {
      expect(sanitizeInput('  test  ')).toBe('test');
    });

    it('removes HTML tags', () => {
      expect(sanitizeInput('<script>alert("xss")</script>test')).toBe('test');
    });

    it('limits length', () => {
      const longInput = 'a'.repeat(10001);
      expect(sanitizeInput(longInput)).toHaveLength(10000);
    });
  });
});