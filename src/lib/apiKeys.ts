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
  static generateKey(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    const bytes = new Uint8Array(32)

    if (!globalThis.crypto?.getRandomValues) {
      throw new Error('Secure random generation is not available in this environment')
    }

    globalThis.crypto.getRandomValues(bytes)

    let key = 'bor_'
    for (const byte of bytes) {
      key += chars[byte % chars.length]
    }

    return key
  }

  static validateKeyFormat(key: string): boolean {
    return /^bor_[A-Za-z0-9]{32}$/.test(key)
  }

  private static async sha256(value: string): Promise<string> {
    if (!globalThis.crypto?.subtle) {
      throw new Error('Secure hashing is not available in this environment')
    }

    const data = new TextEncoder().encode(value)
    const digest = await globalThis.crypto.subtle.digest('SHA-256', data)

    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
  }

  private static legacyHashKey(key: string): string {
    let hash = 0
    for (let i = 0; i < key.length; i++) {
      const char = key.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash &= hash
    }

    return hash.toString(36)
  }

  static async hashKey(key: string): Promise<string> {
    return this.sha256(key)
  }

  static async verifyKey(key: string, requiredPermission?: string): Promise<{
    valid: boolean;
    userId?: string;
    permissions?: string[];
  }> {
    if (!this.validateKeyFormat(key)) {
      return { valid: false };
    }

    try {
      const hashedKey = await this.hashKey(key)
      const legacyHash = this.legacyHashKey(key)

      const { data, error } = await supabase
        .from('api_keys')
        .select('user_id, permissions, expires_at, key_hash')
        .in('key_hash', [hashedKey, legacyHash])
        .limit(1)
        .maybeSingle()

      if (error || !data) {
        return { valid: false }
      }

      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        return { valid: false }
      }

      if (requiredPermission && !data.permissions.includes(requiredPermission)) {
        return { valid: false }
      }

      await supabase
        .from('api_keys')
        .update({ last_used: new Date().toISOString() })
        .eq('key_hash', data.key_hash)

      return {
        valid: true,
        userId: data.user_id,
        permissions: data.permissions,
      }
    } catch (error) {
      console.error('API key verification error:', error)
      return { valid: false }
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
