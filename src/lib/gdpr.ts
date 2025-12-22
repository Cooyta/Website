import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Order = Database['public']['Tables']['orders']['Row'];
type Product = Database['public']['Tables']['products']['Row'];
type Post = Database['public']['Tables']['posts']['Row'];
type UserInteraction = Database['public']['Tables']['user_interactions']['Row'];
type SecurityLog = Database['public']['Tables']['security_audit_log']['Row'];
type UserPreference = Database['public']['Tables']['user_preferences']['Row'];
type AuditLog = Database['public']['Tables']['admin_actions']['Row'];

export interface UserDataExport {
  profile: Profile | null;
  orders: Order[];
  products: Product[];
  posts: Post[];
  interactions: UserInteraction[];
  securityLogs: SecurityLog[];
  preferences: UserPreference | null;
  auditLogs: AuditLog[];
  exportDate: string;
}

export interface DataErasureResult {
  success: boolean;
  deletedRecords: {
    profile: boolean;
    orders: number;
    products: number;
    posts: number;
    interactions: number;
    securityLogs: number;
    auditLogs: number;
  };
  errors: string[];
}

export class GDPRManager {
  /**
   * Export all user data for GDPR compliance
   */
  static async exportUserData(userId: string): Promise<UserDataExport> {
    const exportData: UserDataExport = {
      profile: null,
      orders: [],
      products: [],
      posts: [],
      interactions: [],
      securityLogs: [],
      preferences: null,
      auditLogs: [],
      exportDate: new Date().toISOString(),
    };

    try {
      // Get user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      exportData.profile = profile;

      // Get orders
      const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .eq('buyer_id', userId);
      exportData.orders = orders || [];

      // Get products (if seller)
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('seller_id', userId);
      exportData.products = products || [];

      // Get posts
      const { data: posts } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId);
      exportData.posts = posts || [];

      // Get user interactions
      const { data: interactions } = await supabase
        .from('user_interactions')
        .select('*')
        .eq('user_id', userId);
      exportData.interactions = interactions || [];

      // Get user preferences
      const { data: preferences } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', userId)
        .single();
      exportData.preferences = preferences;

      // Get security audit logs (last 90 days only)
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

      const { data: securityLogs } = await supabase
        .from('security_audit_log')
        .select('*')
        .eq('user_id', userId)
        .gte('timestamp', ninetyDaysAgo.toISOString());
      exportData.securityLogs = securityLogs || [];

      // Get audit logs (last 90 days only)
      const { data: auditLogs } = await supabase
        .from('admin_actions')
        .select('*')
        .eq('admin_id', userId)
        .gte('created_at', ninetyDaysAgo.toISOString());
      exportData.auditLogs = auditLogs || [];

    } catch (error) {
      console.error('Error exporting user data:', error);
      throw new Error('Failed to export user data');
    }

    return exportData;
  }

  /**
   * Generate downloadable JSON file from user data
   */
  static downloadUserData(data: UserDataExport): void {
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = `bor-user-data-export-${data.exportDate.split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }

  /**
   * Implement right to erasure - permanently delete user account and all data
   */
  static async eraseUserData(userId: string): Promise<DataErasureResult> {
    const result: DataErasureResult = {
      success: false,
      deletedRecords: {
        profile: false,
        orders: 0,
        products: 0,
        posts: 0,
        interactions: 0,
        securityLogs: 0,
        auditLogs: 0,
      },
      errors: [],
    };

    try {
      // Delete in order of dependencies to avoid foreign key violations

      // 1. Delete audit logs
      const { count: auditLogsCount, error: auditLogsError } = await supabase
        .from('admin_actions')
        .delete({ count: 'exact' })
        .eq('admin_id', userId);

      if (auditLogsError) {
        result.errors.push(`Failed to delete audit logs: ${auditLogsError.message}`);
      } else {
        result.deletedRecords.auditLogs = auditLogsCount || 0;
      }

      // 2. Delete security audit logs
      const { count: securityLogsCount, error: securityLogsError } = await supabase
        .from('security_audit_log')
        .delete({ count: 'exact' })
        .eq('user_id', userId);

      if (securityLogsError) {
        result.errors.push(`Failed to delete security logs: ${securityLogsError.message}`);
      } else {
        result.deletedRecords.securityLogs = securityLogsCount || 0;
      }

      // 3. Delete user interactions
      const { count: interactionsCount, error: interactionsError } = await supabase
        .from('user_interactions')
        .delete({ count: 'exact' })
        .eq('user_id', userId);

      if (interactionsError) {
        result.errors.push(`Failed to delete interactions: ${interactionsError.message}`);
      } else {
        result.deletedRecords.interactions = interactionsCount || 0;
      }

      // 4. Delete posts and related data
      const { count: postsCount, error: postsError } = await supabase
        .from('posts')
        .delete({ count: 'exact' })
        .eq('user_id', userId);

      if (postsError) {
        result.errors.push(`Failed to delete posts: ${postsError.message}`);
      } else {
        result.deletedRecords.posts = postsCount || 0;
      }

      // 5. Delete products (this will cascade to variants, etc.)
      const { count: productsCount, error: productsError } = await supabase
        .from('products')
        .delete({ count: 'exact' })
        .eq('seller_id', userId);

      if (productsError) {
        result.errors.push(`Failed to delete products: ${productsError.message}`);
      } else {
        result.deletedRecords.products = productsCount || 0;
      }

      // 6. Delete orders (as buyer)
      const { count: ordersCount, error: ordersError } = await supabase
        .from('orders')
        .delete({ count: 'exact' })
        .eq('buyer_id', userId);

      if (ordersError) {
        result.errors.push(`Failed to delete orders: ${ordersError.message}`);
      } else {
        result.deletedRecords.orders = ordersCount || 0;
      }

      // 7. Delete user preferences
      const { error: preferencesError } = await supabase
        .from('user_preferences')
        .delete()
        .eq('user_id', userId);

      if (preferencesError) {
        result.errors.push(`Failed to delete preferences: ${preferencesError.message}`);
      }

      // 8. Delete API keys
      const { error: apiKeysError } = await supabase
        .from('api_keys')
        .delete()
        .eq('user_id', userId);

      if (apiKeysError) {
        result.errors.push(`Failed to delete API keys: ${apiKeysError.message}`);
      }

      // 9. Delete 2FA data
      const { error: twoFAError } = await supabase
        .from('user_2fa')
        .delete()
        .eq('user_id', userId);

      if (twoFAError) {
        result.errors.push(`Failed to delete 2FA data: ${twoFAError.message}`);
      }

      // 10. Delete account lockout data
      const { error: lockoutError } = await supabase
        .from('account_lockout')
        .delete()
        .eq('user_id', userId);

      if (lockoutError) {
        result.errors.push(`Failed to delete lockout data: ${lockoutError.message}`);
      }

      // 11. Finally, delete the profile (this should cascade to related data)
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (profileError) {
        result.errors.push(`Failed to delete profile: ${profileError.message}`);
        result.success = false;
      } else {
        result.deletedRecords.profile = true;
        result.success = result.errors.length === 0;
      }

    } catch (error) {
      console.error('Error during data erasure:', error);
      result.errors.push(`Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      result.success = false;
    }

    return result;
  }

  /**
   * Check if user has consented to data processing
   */
  static async checkConsent(userId: string): Promise<{
    marketingConsent: boolean;
    analyticsConsent: boolean;
    lastUpdated: string | null;
  }> {
    try {
      const { data, error } = await supabase
        .from('user_consent')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking consent:', error);
        return { marketingConsent: false, analyticsConsent: false, lastUpdated: null };
      }

      return {
        marketingConsent: data?.marketing_consent || false,
        analyticsConsent: data?.analytics_consent || false,
        lastUpdated: data?.updated_at || null,
      };
    } catch (error) {
      console.error('Error checking consent:', error);
      return { marketingConsent: false, analyticsConsent: false, lastUpdated: null };
    }
  }

  /**
   * Update user consent preferences
   */
  static async updateConsent(
    userId: string,
    marketingConsent: boolean,
    analyticsConsent: boolean
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('user_consent')
        .upsert({
          user_id: userId,
          marketing_consent: marketingConsent,
          analytics_consent: analyticsConsent,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { success: false, error: errorMessage };
    }
  }
}

// Legacy exports for backward compatibility
export type UserData = UserDataExport;

export const collectUserData = async (userId: string): Promise<UserData> => {
  return await GDPRManager.exportUserData(userId);
};

export const downloadUserData = (userData: UserData) => {
  GDPRManager.downloadUserData(userData);
};