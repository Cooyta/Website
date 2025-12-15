import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { use2FA } from '@/hooks/use2FA';
import QRCode from 'qrcode';
import { Shield, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface TwoFactorSetupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TwoFactorSetup = ({ open, onOpenChange }: TwoFactorSetupProps) => {
  const { generateSecret, verifyToken, loading } = use2FA();
  const [step, setStep] = useState<'generate' | 'scan' | 'verify'>('generate');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [token, setToken] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    const result = await generateSecret();
    if (result) {
      setSecret(result.secret);
      setBackupCodes(result.backupCodes);
      
      // Generate QR code
      const qrDataUrl = await QRCode.toDataURL(result.otpauthUrl);
      setQrCode(qrDataUrl);
      setStep('scan');
    }
  };

  const handleVerify = async () => {
    const verified = await verifyToken(token, true);
    if (verified) {
      setStep('verify');
      setTimeout(() => {
        onOpenChange(false);
        resetState();
      }, 2000);
    }
  };

  const copyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
    setCopied(true);
    toast.success('Backup codes copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const resetState = () => {
    setStep('generate');
    setQrCode('');
    setSecret('');
    setBackupCodes([]);
    setToken('');
    setCopied(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Set Up Two-Factor Authentication
          </DialogTitle>
          <DialogDescription>
            Add an extra layer of security to your account
          </DialogDescription>
        </DialogHeader>

        {step === 'generate' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Two-factor authentication (2FA) adds an extra layer of security by requiring a code from your authenticator app when signing in.
            </p>
            <Button onClick={handleGenerate} disabled={loading} className="w-full">
              Generate QR Code
            </Button>
          </div>
        )}

        {step === 'scan' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
              </p>
              {qrCode && (
                <img src={qrCode} alt="2FA QR Code" className="w-48 h-48 border rounded-lg" />
              )}
              <div className="w-full space-y-2">
                <Label>Or enter this code manually:</Label>
                <div className="flex items-center gap-2">
                  <Input value={secret} readOnly className="font-mono text-xs" />
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(secret);
                      toast.success('Secret copied to clipboard');
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Backup Codes (Save these securely!)</Label>
              <div className="bg-muted p-3 rounded-md font-mono text-xs space-y-1">
                {backupCodes.map((code, i) => (
                  <div key={i}>{code}</div>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={copyBackupCodes}
                className="w-full"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Backup Codes
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="verify-token">Enter 6-digit code from your app</Label>
              <Input
                id="verify-token"
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                className="text-center text-2xl tracking-widest"
              />
            </div>

            <Button onClick={handleVerify} disabled={loading || token.length !== 6} className="w-full">
              Verify & Enable 2FA
            </Button>
          </div>
        )}

        {step === 'verify' && (
          <div className="py-8 text-center space-y-4">
            <div className="flex justify-center">
              <div className="h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <Check className="h-8 w-8 text-green-500" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-lg">2FA Enabled!</h3>
              <p className="text-sm text-muted-foreground">
                Your account is now protected with two-factor authentication
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};