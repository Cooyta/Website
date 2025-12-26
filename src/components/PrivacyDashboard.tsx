import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Download,
  Trash2,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Settings
} from 'lucide-react';
import { GDPRManager } from '@/lib/gdpr';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export const PrivacyDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [consent, setConsent] = useState({
    marketingConsent: false,
    analyticsConsent: false,
    lastUpdated: null as string | null,
  });
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'completed' | 'error'>('idle');
  const [deleteStatus, setDeleteStatus] = useState<'idle' | 'confirming' | 'deleting' | 'completed'>('idle');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  useEffect(() => {
    if (user?.id) {
      GDPRManager.checkConsent(user.id).then(setConsent).catch(console.error);
    }
  }, [user?.id]);

  const loadConsent = async () => {
    if (!user?.id) return;

    try {
      const consentData = await GDPRManager.checkConsent(user.id);
      setConsent(consentData);
    } catch (error) {
      console.error('Error loading consent:', error);
    }
  };

  const handleConsentUpdate = async (type: 'marketing' | 'analytics', value: boolean) => {
    if (!user?.id) return;

    setLoading(true);
    try {
      const result = await GDPRManager.updateConsent(
        user.id,
        type === 'marketing' ? value : consent.marketingConsent,
        type === 'analytics' ? value : consent.analyticsConsent
      );

      if (result.success) {
        setConsent(prev => ({
          ...prev,
          [type === 'marketing' ? 'marketingConsent' : 'analyticsConsent']: value,
          lastUpdated: new Date().toISOString(),
        }));
        toast.success('Privacy preferences updated');
      } else {
        toast.error(result.error || 'Failed to update preferences');
      }
    } catch (error) {
      toast.error('Failed to update preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleDataExport = async () => {
    if (!user?.id) return;

    setExportStatus('exporting');
    try {
      const userData = await GDPRManager.exportUserData(user.id);
      GDPRManager.downloadUserData(userData);
      setExportStatus('completed');
      toast.success('Data export completed. Download should start automatically.');
    } catch (error) {
      console.error('Error exporting data:', error);
      setExportStatus('error');
      toast.error('Failed to export data. Please try again.');
    }
  };

  const handleAccountDeletion = async () => {
    if (!user?.id || deleteConfirmation !== 'DELETE') return;

    setDeleteStatus('deleting');
    try {
      const result = await GDPRManager.eraseUserData(user.id);

      if (result.success) {
        setDeleteStatus('completed');
        toast.success('Account deletion initiated. You will be logged out shortly.');
        // The user will be logged out by the auth context when the profile is deleted
      } else {
        setDeleteStatus('idle');
        toast.error(`Deletion failed: ${result.errors.join(', ')}`);
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      setDeleteStatus('idle');
      toast.error('Failed to delete account. Please contact support.');
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p>Please log in to access your privacy dashboard.</p>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Privacy Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your data, privacy preferences, and GDPR rights
          </p>
        </div>
      </div>

      {/* Consent Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Privacy Preferences
          </CardTitle>
          <CardDescription>
            Control how we use your data and communicate with you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="marketing-consent" className="text-base font-medium">
                Marketing Communications
              </Label>
              <p className="text-sm text-muted-foreground">
                Receive promotional emails and newsletters about new features and offers
              </p>
            </div>
            <Switch
              id="marketing-consent"
              checked={consent.marketingConsent}
              onCheckedChange={(checked) => handleConsentUpdate('marketing', checked)}
              disabled={loading}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="analytics-consent" className="text-base font-medium">
                Analytics & Personalization
              </Label>
              <p className="text-sm text-muted-foreground">
                Allow us to analyze your usage patterns to improve your experience
              </p>
            </div>
            <Switch
              id="analytics-consent"
              checked={consent.analyticsConsent}
              onCheckedChange={(checked) => handleConsentUpdate('analytics', checked)}
              disabled={loading}
            />
          </div>

          {consent.lastUpdated && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Last updated: {new Date(consent.lastUpdated).toLocaleDateString()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Export */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Data Export (GDPR Right of Access)
          </CardTitle>
          <CardDescription>
            Download all personal data we have stored about you
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This will include your profile information, posts, orders, interactions,
              security logs, and preferences. The export will be provided as a JSON file.
            </p>

            <div className="flex items-center gap-4">
              <Button
                onClick={handleDataExport}
                disabled={exportStatus === 'exporting'}
                className="flex items-center gap-2"
              >
                {exportStatus === 'exporting' ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Export My Data
                  </>
                )}
              </Button>

              {exportStatus === 'completed' && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Export completed
                </Badge>
              )}

              {exportStatus === 'error' && (
                <Badge variant="destructive">Export failed</Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Deletion */}
      <Card className="border-destructive/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="h-5 w-5" />
            Account Deletion (GDPR Right to Erasure)
          </CardTitle>
          <CardDescription>
            Permanently delete your account and all associated data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Warning:</strong> This action cannot be undone. All your data,
              including posts, orders, and account information, will be permanently deleted.
              This process may take up to 30 days to complete fully.
            </AlertDescription>
          </Alert>

          {deleteStatus === 'idle' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                If you proceed with account deletion, we will:
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                <li>• Delete your profile and personal information</li>
                <li>• Remove all your posts and content</li>
                <li>• Cancel any active orders or subscriptions</li>
                <li>• Delete payment information and transaction history</li>
                <li>• Remove your account from all systems</li>
              </ul>

              <Button
                variant="destructive"
                onClick={() => setDeleteStatus('confirming')}
                className="flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Delete My Account
              </Button>
            </div>
          )}

          {deleteStatus === 'confirming' && (
            <div className="space-y-4">
              <p className="text-sm font-medium">
                To confirm account deletion, please type "DELETE" in the field below:
              </p>

              <div className="space-y-2">
                <Label htmlFor="delete-confirmation">Confirmation</Label>
                <input
                  id="delete-confirmation"
                  type="text"
                  value={deleteConfirmation}
                  onChange={(e) => setDeleteConfirmation(e.target.value)}
                  placeholder="Type DELETE to confirm"
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setDeleteStatus('idle');
                    setDeleteConfirmation('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleAccountDeletion}
                  disabled={deleteConfirmation !== 'DELETE' || deleteStatus === 'deleting'}
                  className="flex items-center gap-2"
                >
                  {deleteStatus === 'deleting' ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />
                      Confirm Deletion
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {deleteStatus === 'completed' && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Your account deletion request has been processed. You will be logged out shortly.
                Please check your email for confirmation.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* GDPR Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            GDPR Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Your Rights Under GDPR:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• <strong>Right of Access:</strong> Request copies of your data</li>
                <li>• <strong>Right to Rectification:</strong> Correct inaccurate data</li>
                <li>• <strong>Right to Erasure:</strong> Delete your data (above)</li>
                <li>• <strong>Right to Restriction:</strong> Limit data processing</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Data Processing:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• <strong>Purpose:</strong> Provide marketplace services</li>
                <li>• <strong>Legal Basis:</strong> Contract performance</li>
                <li>• <strong>Retention:</strong> As long as account is active</li>
                <li>• <strong>Contact:</strong> privacy@bor-marketplace.com</li>
              </ul>
            </div>
          </div>

          <Separator />

          <p className="text-xs text-muted-foreground">
            For more information about how we process your data, please see our
            <a href="/privacy" className="text-primary hover:underline ml-1">Privacy Policy</a> and
            <a href="/terms" className="text-primary hover:underline ml-1">Terms of Service</a>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};