import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { 
  Copyright, FileWarning, Mail, AlertTriangle, 
  CheckCircle, Shield, Scale, FileText
} from 'lucide-react'
import { Link } from 'react-router-dom'

const DMCA = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <div className="text-center space-y-4">
        <Copyright className="h-16 w-16 mx-auto text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">DMCA Policy</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Digital Millennium Copyright Act Notice and Takedown Policy
        </p>
      </div>

      {/* Overview */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <p className="text-muted-foreground">
            Bor respects the intellectual property rights of others and expects our users to do the same. 
            In accordance with the Digital Millennium Copyright Act of 1998 ("DMCA"), we will respond 
            expeditiously to claims of copyright infringement that are properly reported to our designated 
            Copyright Agent.
          </p>
          <p className="text-muted-foreground">
            If you believe that your copyrighted work has been copied in a way that constitutes copyright 
            infringement and is accessible on our platform, please notify our Copyright Agent as described below.
          </p>
        </CardContent>
      </Card>

      {/* Filing a DMCA Notice */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileWarning className="h-6 w-6 text-orange-500" />
            How to File a DMCA Notice
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">
            To file a DMCA takedown notice, please provide the following information in writing:
          </p>
          <div className="space-y-4">
            {[
              {
                number: 1,
                title: 'Identification of the copyrighted work',
                description: 'A description of the copyrighted work you claim has been infringed.',
              },
              {
                number: 2,
                title: 'Location of the infringing material',
                description: 'The URL or specific location on our site where the allegedly infringing material is located.',
              },
              {
                number: 3,
                title: 'Your contact information',
                description: 'Your name, address, telephone number, and email address.',
              },
              {
                number: 4,
                title: 'Good faith statement',
                description: 'A statement that you have a good faith belief that the use is not authorized by the copyright owner, its agent, or the law.',
              },
              {
                number: 5,
                title: 'Accuracy statement',
                description: 'A statement under penalty of perjury that the information in your notice is accurate and that you are the copyright owner or authorized to act on their behalf.',
              },
              {
                number: 6,
                title: 'Your signature',
                description: 'Your physical or electronic signature.',
              },
            ].map((item) => (
              <div key={item.number} className="flex gap-4 p-4 border rounded-lg">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="font-semibold text-primary">{item.number}</span>
                </div>
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Copyright Agent */}
      <Card className="border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-6 w-6" />
            Designated Copyright Agent
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Please send all DMCA notices to our designated Copyright Agent:
          </p>
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <p><strong>Bor Marketplace Inc.</strong></p>
            <p>Attn: Copyright Agent</p>
            <p>123 Commerce Street</p>
            <p>San Francisco, CA 94102</p>
            <p>Email: <a href="mailto:dmca@bor.com" className="text-primary hover:underline">dmca@bor.com</a></p>
          </div>
          <p className="text-sm text-muted-foreground">
            For fastest processing, please email your notice. We aim to respond within 24-48 hours.
          </p>
        </CardContent>
      </Card>

      {/* Counter-Notification */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-blue-500" />
            Counter-Notification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            If you believe your content was removed by mistake or misidentification, you may submit a 
            counter-notification containing:
          </p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>Your physical or electronic signature</li>
            <li>Identification of the material that was removed and its prior location</li>
            <li>A statement under penalty of perjury that you have a good faith belief the material was removed 
                or disabled as a result of mistake or misidentification</li>
            <li>Your name, address, and telephone number</li>
            <li>A statement that you consent to the jurisdiction of the federal court in your district and 
                that you will accept service of process from the party who filed the original DMCA notice</li>
          </ul>
          <p className="text-muted-foreground">
            Upon receipt of a valid counter-notification, we will forward it to the original complainant. 
            If they do not file a lawsuit within 10-14 business days, we may restore the content.
          </p>
        </CardContent>
      </Card>

      {/* Repeat Infringers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-red-500" />
            Repeat Infringers Policy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            In accordance with the DMCA and other applicable law, we have adopted a policy of 
            terminating, in appropriate circumstances and at our sole discretion, the accounts 
            of users who are deemed to be repeat infringers.
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-muted-foreground">First offense: Warning and content removal</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-muted-foreground">Second offense: Temporary suspension</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <span className="text-sm text-muted-foreground">Third offense: Permanent account termination</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Misrepresentation Warning */}
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-destructive" />
            Warning About Misrepresentation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Under Section 512(f) of the DMCA, any person who knowingly materially misrepresents that 
            material is infringing, or that it was removed or disabled by mistake or misidentification, 
            may be subject to liability for damages, including costs and attorneys' fees. Please ensure 
            all claims are made in good faith.
          </p>
        </CardContent>
      </Card>

      {/* Report Button */}
      <div className="text-center">
        <Button size="lg" asChild>
          <a href="mailto:dmca@bor.com">
            <FileText className="h-5 w-5 mr-2" />
            File a DMCA Notice
          </a>
        </Button>
      </div>
    </div>
  )
}

export default DMCA

