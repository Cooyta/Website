import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { use2FA } from '@/hooks/use2FA';
import { Shield } from 'lucide-react';

interface TwoFactorVerifyProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerified: () => void;
}

export const TwoFactorVerify = ({ open, onOpenChange, onVerified }: TwoFactorVerifyProps) => {
  const { verifyToken, loading } = use2FA();
  const [token, setToken] = useState('');

  const handleVerify = async () => {
    const verified = await verifyToken(token, false);
    if (verified) {
      onVerified();
      onOpenChange(false);
      setToken('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Two-Factor Authentication
          </DialogTitle>
          <DialogDescription>
            Enter the 6-digit code from your authenticator app
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="2fa-token">Authentication Code</Label>
            <Input
              id="2fa-token"
              value={token}
              onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              maxLength={6}
              className="text-center text-2xl tracking-widest"
              autoFocus
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Lost your authenticator? Use one of your backup codes instead.
          </p>

          <Button
            onClick={handleVerify}
            disabled={loading || token.length !== 6}
            className="w-full"
          >
            Verify
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};