// src/lib/apiKeys.ts

import { supabase } from '@/integrations/supabase/client';

export interface APIKey {
  id: string;
  name: string;
  key: string;
  permissions: string[];
  last_used?: Date;
  created_at: Date;
  expires_at?: Date;
}

export class APIKeyManager {
  // Generate a secure API key
  static generateKey(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let key = 'bor_';
    for (let i = 0; i < 32; i++) {
      key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return key;
  }

  // Validate API key format
  static validateKeyFormat(key: string): boolean {
    return /^bor_[A-Za-z0-9]{32}$/.test(key);
  }

  // Hash API key for storage (simple hash for demo - use proper hashing in production)
  static hashKey(key: string): string {
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      const char = key.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(36);
  }

  // Verify API key permissions
  static async verifyKey(key: string, requiredPermission?: string): Promise<{
    valid: boolean;
    userId?: string;
    permissions?: string[];
  }> {
    if (!this.validateKeyFormat(key)) {
      return { valid: false };
    }

    try {
      const hashedKey = this.hashKey(key);

      const { data, error } = await supabase
        .from('api_keys')
        .select('user_id, permissions, expires_at')
        .eq('key_hash', hashedKey)
        .single();

      if (error || !data) {
        return { valid: false };
      }

      // Check expiration
      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        return { valid: false };
      }

      // Check permissions
      if (requiredPermission && !data.permissions.includes(requiredPermission)) {
        return { valid: false };
      }

      // Update last used timestamp
      await supabase
        .from('api_keys')
        .update({ last_used: new Date().toISOString() })
        .eq('key_hash', hashedKey);

      return {
        valid: true,
        userId: data.user_id,
        permissions: data.permissions,
      };
    } catch (error) {
      console.error('API key verification error:', error);
      return { valid: false };
    }
  }
}

// Default permissions
export const API_PERMISSIONS = {
  READ_PRODUCTS: 'read:products',
  WRITE_PRODUCTS: 'write:products',
  READ_ORDERS: 'read:orders',
  WRITE_ORDERS: 'write:orders',
  READ_USERS: 'read:users',
  WRITE_USERS: 'write:users',
  ADMIN: 'admin',
} as const;

export type APIPermission = typeof API_PERMISSIONS[keyof typeof API_PERMISSIONS];