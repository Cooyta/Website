// src/lib/securityAudit.ts

import { supabase } from '@/integrations/supabase/client';

export interface SecurityEvent {
  event_type: 'login' | 'logout' | 'password_change' | '2fa_enabled' | '2fa_disabled' | 'api_key_created' | 'api_key_deleted' | 'suspicious_activity' | 'failed_login' | 'rate_limit_exceeded' | 'intrusion_attempt';
  user_id?: string;
  ip_address?: string;
  user_agent?: string;
  metadata?: Record<string, unknown>;
  severity: 'low' | 'medium' | 'high' | 'critical';
  source: 'frontend' | 'backend' | 'api';
}

export class SecurityAuditLogger {
  private static readonly BATCH_SIZE = 10;
  private static eventQueue: SecurityEvent[] = [];
  private static flushTimer: NodeJS.Timeout | null = null;

  static async logEvent(event: Omit<SecurityEvent, 'timestamp'>) {
    const fullEvent: SecurityEvent & { timestamp: string } = {
      ...event,
      timestamp: new Date().toISOString(),
    };

    this.eventQueue.push(fullEvent);

    // Flush immediately for high severity events
    if (event.severity === 'critical' || event.severity === 'high') {
      await this.flush();
    } else {
      // Batch lower severity events
      this.scheduleFlush();
    }
  }

  private static scheduleFlush() {
    if (this.flushTimer) return;

    this.flushTimer = setTimeout(async () => {
      await this.flush();
      this.flushTimer = null;
    }, 5000); // Flush every 5 seconds
  }

  private static async flush() {
    if (this.eventQueue.length === 0) return;

    const events = this.eventQueue.splice(0);
    const eventsToInsert = events.map(event => ({
      event_type: event.event_type,
      user_id: event.user_id,
      ip_address: event.ip_address,
      user_agent: event.user_agent,
      metadata: event.metadata || {},
      severity: event.severity,
      source: event.source,
    }));

    try {
      const { error } = await supabase
        .from('security_audit_log')
        .insert(eventsToInsert);

      if (error) {
        console.error('Failed to log security events:', error);
        // In a production system, you might want to retry or send to a fallback logging system
      }
    } catch (error) {
      console.error('Security audit logging error:', error);
    }
  }

  // Convenience methods for common security events
  static async logLogin(userId: string, ipAddress?: string, userAgent?: string, success: boolean = true) {
    await this.logEvent({
      event_type: success ? 'login' : 'failed_login',
      user_id: userId,
      ip_address: ipAddress,
      user_agent: userAgent,
      severity: success ? 'low' : 'medium',
      source: 'frontend',
      metadata: { success },
    });
  }

  static async logLogout(userId: string, ipAddress?: string) {
    await this.logEvent({
      event_type: 'logout',
      user_id: userId,
      ip_address: ipAddress,
      severity: 'low',
      source: 'frontend',
    });
  }

  static async logPasswordChange(userId: string, ipAddress?: string) {
    await this.logEvent({
      event_type: 'password_change',
      user_id: userId,
      ip_address: ipAddress,
      severity: 'medium',
      source: 'frontend',
    });
  }

  static async log2FAChange(userId: string, enabled: boolean, ipAddress?: string) {
    await this.logEvent({
      event_type: enabled ? '2fa_enabled' : '2fa_disabled',
      user_id: userId,
      ip_address: ipAddress,
      severity: 'medium',
      source: 'frontend',
      metadata: { enabled },
    });
  }

  static async logAPIKeyEvent(userId: string, action: 'created' | 'deleted', keyName: string, ipAddress?: string) {
    await this.logEvent({
      event_type: action === 'created' ? 'api_key_created' : 'api_key_deleted',
      user_id: userId,
      ip_address: ipAddress,
      severity: 'medium',
      source: 'frontend',
      metadata: { keyName, action },
    });
  }

  static async logRateLimitExceeded(identifier: string, userId?: string, ipAddress?: string) {
    await this.logEvent({
      event_type: 'rate_limit_exceeded',
      user_id: userId,
      ip_address: ipAddress,
      severity: 'medium',
      source: 'backend',
      metadata: { identifier },
    });
  }

  static async logSuspiciousActivity(activity: string, userId?: string, ipAddress?: string, metadata?: Record<string, unknown>) {
    await this.logEvent({
      event_type: 'suspicious_activity',
      user_id: userId,
      ip_address: ipAddress,
      severity: 'high',
      source: 'backend',
      metadata: { activity, ...metadata },
    });
  }

  static async logIntrusionAttempt(attackType: string, ipAddress: string, metadata?: Record<string, unknown>) {
    await this.logEvent({
      event_type: 'intrusion_attempt',
      ip_address: ipAddress,
      severity: 'critical',
      source: 'backend',
      metadata: { attackType, ...metadata },
    });
  }

  // Cleanup method for graceful shutdown
  static async shutdown() {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
    }
    await this.flush();
  }
}

// Initialize shutdown handler
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    SecurityAuditLogger.shutdown();
  });
}

export default SecurityAuditLogger;