import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { 
  Users, Heart, MessageSquare, Shield, Ban, 
  AlertTriangle, ThumbsUp, Flag, Scale
} from 'lucide-react'

const CommunityGuidelines = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <div className="text-center space-y-4">
        <Users className="h-16 w-16 mx-auto text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">Community Guidelines</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Our community thrives when everyone contributes positively. These guidelines help us maintain a safe, 
          welcoming, and productive environment for all.
        </p>
      </div>

      {/* Core Values */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="text-center">
          <CardContent className="pt-6">
            <Heart className="h-12 w-12 mx-auto mb-4 text-red-500" />
            <h3 className="font-semibold text-lg mb-2">Respect</h3>
            <p className="text-sm text-muted-foreground">
              Treat every member with dignity and consideration, regardless of their background.
            </p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <Shield className="h-12 w-12 mx-auto mb-4 text-blue-500" />
            <h3 className="font-semibold text-lg mb-2">Safety</h3>
            <p className="text-sm text-muted-foreground">
              Maintain a secure environment where everyone feels protected from harm.
            </p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <ThumbsUp className="h-12 w-12 mx-auto mb-4 text-green-500" />
            <h3 className="font-semibold text-lg mb-2">Authenticity</h3>
            <p className="text-sm text-muted-foreground">
              Be genuine in your interactions and honest in your listings and reviews.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="prose dark:prose-invert max-w-none pt-6 space-y-8">
          {/* Expected Behavior */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <ThumbsUp className="h-6 w-6 text-green-500" />
              Expected Behavior
            </h2>
            <ul className="list-none space-y-3">
              {[
                'Communicate respectfully and professionally with all members',
                'Provide accurate descriptions and honest reviews',
                'Respond to inquiries and messages in a timely manner',
                'Resolve disputes amicably and in good faith',
                'Report violations when you see them',
                'Protect your account security and personal information',
                'Follow all applicable laws and regulations',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <ThumbsUp className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <Separator />

          {/* Prohibited Behavior */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Ban className="h-6 w-6 text-red-500" />
              Prohibited Behavior
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  Harassment & Abuse
                </h3>
                <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                  <li>Bullying, intimidation, or targeted harassment</li>
                  <li>Hate speech based on race, gender, religion, or other protected characteristics</li>
                  <li>Threats of violence or harm</li>
                  <li>Sexual harassment or unwanted advances</li>
                  <li>Doxxing or sharing private information</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  Fraud & Deception
                </h3>
                <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                  <li>Misrepresenting products, services, or identity</li>
                  <li>Creating fake reviews or manipulating ratings</li>
                  <li>Attempting to circumvent platform fees</li>
                  <li>Phishing or scam attempts</li>
                  <li>Using fake or stolen accounts</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Spam & Manipulation
                </h3>
                <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                  <li>Posting repetitive or irrelevant content</li>
                  <li>Mass unsolicited messaging</li>
                  <li>Artificially boosting engagement</li>
                  <li>Posting misleading links or content</li>
                </ul>
              </div>
            </div>
          </section>

          <Separator />

          {/* Reporting */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Flag className="h-6 w-6 text-blue-500" />
              Reporting Violations
            </h2>
            <p className="text-muted-foreground">
              If you encounter content or behavior that violates these guidelines, please report it immediately. 
              You can report:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-1">
              <li>Using the "Report" button on posts, listings, or profiles</li>
              <li>Contacting our Trust & Safety team at safety@bor.com</li>
              <li>Submitting a detailed report through our Help Center</li>
            </ul>
            <p className="text-muted-foreground">
              All reports are reviewed by our team and kept confidential. We take reports seriously and 
              will take action when our guidelines are violated.
            </p>
          </section>

          <Separator />

          {/* Enforcement */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Scale className="h-6 w-6 text-purple-500" />
              Enforcement Actions
            </h2>
            <p className="text-muted-foreground">
              Depending on the severity and frequency of violations, we may take the following actions:
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Badge variant="outline">Level 1</Badge>
                    Warning
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">
                    A formal notification for minor or first-time violations.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Badge variant="secondary">Level 2</Badge>
                    Restriction
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">
                    Temporary limits on certain features or activities.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Badge>Level 3</Badge>
                    Suspension
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">
                    Temporary account suspension for serious violations.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Badge variant="destructive">Level 4</Badge>
                    Permanent Ban
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">
                    Permanent removal for severe or repeated violations.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  )
}

export default CommunityGuidelines

