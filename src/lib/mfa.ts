// src/lib/mfa.ts

import * as crypto from 'crypto';

// TOTP (Time-based One-Time Password) implementation
export class TOTP {
  private static readonly DIGITS = 6;
  private static readonly TIME_STEP = 30; // 30 seconds
  private static readonly ALGORITHM = 'SHA1';

  /**
   * Generate a TOTP secret key
   */
  static generateSecret(): string {
    return crypto.randomBytes(32).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  }

  /**
   * Generate a TOTP code from a secret
   */
  static generateCode(secret: string, timeStep: number = Date.now() / 1000 / this.TIME_STEP): string {
    const key = this.base32ToBuffer(secret);
    const timeBuffer = Buffer.alloc(8);
    timeBuffer.writeUInt32BE(Math.floor(timeStep), 4);

    const hmac = crypto.createHmac(this.ALGORITHM, key);
    hmac.update(timeBuffer);
    const hash = hmac.digest();

    const offset = hash[hash.length - 1] & 0x0f;
    const code = (
      ((hash[offset] & 0x7f) << 24) |
      ((hash[offset + 1] & 0xff) << 16) |
      ((hash[offset + 2] & 0xff) << 8) |
      (hash[offset + 3] & 0xff)
    ) % Math.pow(10, this.DIGITS);

    return code.toString().padStart(this.DIGITS, '0');
  }

  /**
   * Verify a TOTP code
   */
  static verifyCode(secret: string, code: string, window: number = 1): boolean {
    const currentTimeStep = Math.floor(Date.now() / 1000 / this.TIME_STEP);

    // Check current time step and adjacent windows
    for (let i = -window; i <= window; i++) {
      const testCode = this.generateCode(secret, currentTimeStep + i);
      if (testCode === code) {
        return true;
      }
    }

    return false;
  }

  /**
   * Generate backup codes
   */
  static generateBackupCodes(count: number = 10): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
  }

  /**
   * Generate QR code URL for TOTP setup
   */
  static generateQRCodeURL(secret: string, accountName: string, issuer: string = 'Bor Marketplace'): string {
    const params = new URLSearchParams({
      secret,
      issuer,
      algorithm: this.ALGORITHM,
      digits: this.DIGITS.toString(),
      period: this.TIME_STEP.toString()
    });

    return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}?${params.toString()}`;
  }

  /**
   * Convert base32 string to buffer
   */
  private static base32ToBuffer(base32: string): Buffer {
    const base32Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = '';
    const bytes: number[] = [];

    for (let i = 0; i < base32.length; i++) {
      const char = base32.charAt(i).toUpperCase();
      const index = base32Chars.indexOf(char);
      if (index === -1) continue;

      bits += index.toString(2).padStart(5, '0');
    }

    for (let i = 0; i < bits.length; i += 8) {
      const byte = bits.substr(i, 8);
      if (byte.length === 8) {
        bytes.push(parseInt(byte, 2));
      }
    }

    return Buffer.from(bytes);
  }
}

// Account lockout utilities
export class AccountLockout {
  private static readonly MAX_ATTEMPTS = 5;
  private static readonly LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

  static shouldLockout(attempts: number, lastAttempt: Date): boolean {
    if (attempts >= this.MAX_ATTEMPTS) {
      const timeSinceLastAttempt = Date.now() - lastAttempt.getTime();
      return timeSinceLastAttempt < this.LOCKOUT_DURATION;
    }
    return false;
  }

  static getRemainingLockoutTime(lastAttempt: Date): number {
    const timeSinceLastAttempt = Date.now() - lastAttempt.getTime();
    return Math.max(0, this.LOCKOUT_DURATION - timeSinceLastAttempt);
  }

  static resetAttempts(): { attempts: number; lastAttempt: null } {
    return { attempts: 0, lastAttempt: null };
  }

  static recordFailedAttempt(currentAttempts: number, lastAttempt: Date | null): { attempts: number; lastAttempt: Date } {
    return {
      attempts: currentAttempts + 1,
      lastAttempt: new Date()
    };
  }
}