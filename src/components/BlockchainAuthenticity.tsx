import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Shield, CheckCircle, ExternalLink, QrCode, Copy, Eye } from 'lucide-react';
import { toast } from 'sonner';

interface AuthenticityCertificate {
  id: string;
  productId: string;
  certificateId: string;
  blockchainTxHash: string;
  ipfsHash: string;
  timestamp: string;
  issuer: string;
  status: 'verified' | 'pending' | 'failed';
  metadata: {
    material: string;
    origin: string;
    productionDate: string;
    certifications: string[];
  };
}

interface BlockchainAuthenticityProps {
  productId: string;
  certificate?: AuthenticityCertificate;
  className?: string;
}

export const BlockchainAuthenticity: React.FC<BlockchainAuthenticityProps> = ({
  productId,
  certificate,
  className
}) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    isValid: boolean;
    details: string;
    timestamp?: string;
  } | null>(null);

  const verifyOnBlockchain = async () => {
    if (!certificate) return;

    setIsVerifying(true);
    try {
      // Simulate blockchain verification
      // In production, this would query the actual blockchain
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock verification result
      const isValid = Math.random() > 0.1; // 90% success rate for demo

      setVerificationResult({
        isValid,
        details: isValid
          ? 'Certificate verified on blockchain. Product authenticity confirmed.'
          : 'Certificate verification failed. Contact seller for clarification.',
        timestamp: new Date().toISOString()
      });

      toast.success(isValid ? 'Authenticity verified!' : 'Verification failed');
    } catch (error) {
      toast.error('Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const viewOnBlockchain = (txHash: string) => {
    // In production, link to actual blockchain explorer
    const explorerUrl = `https://etherscan.io/tx/${txHash}`;
    window.open(explorerUrl, '_blank');
  };

  if (!certificate) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center">
          <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">Authenticity Certificate</h3>
          <p className="text-muted-foreground">
            This product does not have a blockchain authenticity certificate.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-green-600" />
          Blockchain Authenticity
          <Badge variant={certificate.status === 'verified' ? 'default' : 'secondary'}>
            {certificate.status}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Certificate Overview */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Certificate ID</p>
            <p className="font-mono text-sm">{certificate.certificateId}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Issuer</p>
            <p className="text-sm">{certificate.issuer}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Timestamp</p>
            <p className="text-sm">{new Date(certificate.timestamp).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-600">Verified</span>
            </div>
          </div>
        </div>

        {/* Product Metadata */}
        <div className="border-t pt-4">
          <h4 className="font-medium mb-3">Product Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Material</p>
              <p className="text-sm font-medium">{certificate.metadata.material}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Origin</p>
              <p className="text-sm font-medium">{certificate.metadata.origin}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Production Date</p>
              <p className="text-sm font-medium">
                {new Date(certificate.metadata.productionDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Certifications</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {certificate.metadata.certifications.map((cert, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {cert}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Blockchain Details */}
        <div className="border-t pt-4">
          <h4 className="font-medium mb-3">Blockchain Verification</h4>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Transaction Hash</p>
              <div className="flex items-center gap-2">
                <code className="text-xs bg-muted px-2 py-1 rounded flex-1 truncate">
                  {certificate.blockchainTxHash}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(certificate.blockchainTxHash)}
                >
                  <Copy className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => viewOnBlockchain(certificate.blockchainTxHash)}
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground mb-1">IPFS Hash</p>
              <div className="flex items-center gap-2">
                <code className="text-xs bg-muted px-2 py-1 rounded flex-1 truncate">
                  {certificate.ipfsHash}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(certificate.ipfsHash)}
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Verification Result */}
        {verificationResult && (
          <div className={`border-t pt-4 ${verificationResult.isValid ? 'border-green-200' : 'border-red-200'}`}>
            <div className={`p-3 rounded-lg ${verificationResult.isValid ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle className={`h-4 w-4 ${verificationResult.isValid ? 'text-green-600' : 'text-red-600'}`} />
                <span className="font-medium">
                  {verificationResult.isValid ? 'Verification Successful' : 'Verification Failed'}
                </span>
              </div>
              <p className="text-sm">{verificationResult.details}</p>
              {verificationResult.timestamp && (
                <p className="text-xs mt-1 opacity-75">
                  Verified at: {new Date(verificationResult.timestamp).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t">
          <Button
            onClick={verifyOnBlockchain}
            disabled={isVerifying}
            className="flex-1"
          >
            {isVerifying ? 'Verifying...' : 'Verify on Blockchain'}
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <QrCode className="h-4 w-4 mr-2" />
                QR Code
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Authenticity QR Code</DialogTitle>
              </DialogHeader>
              <div className="flex justify-center p-4">
                {/* In production, generate actual QR code */}
                <div className="w-48 h-48 bg-muted rounded-lg flex items-center justify-center">
                  <QrCode className="h-16 w-16 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground ml-2">QR Code</span>
                </div>
              </div>
              <p className="text-sm text-center text-muted-foreground">
                Scan to verify authenticity on mobile devices
              </p>
            </DialogContent>
          </Dialog>
        </div>

        {/* Trust Indicators */}
        <div className="bg-green-50 dark:bg-green-950 p-3 rounded-lg">
          <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
            <Shield className="h-4 w-4" />
            <span className="text-sm font-medium">Authenticity Guaranteed</span>
          </div>
          <p className="text-xs text-green-700 dark:text-green-300 mt-1">
            This product has been verified on the blockchain and comes with a lifetime authenticity guarantee.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};