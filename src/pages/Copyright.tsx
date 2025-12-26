// src/pages/Copyright.tsx
// Copyright notice page

import { Card, CardContent } from '@/components/ui/card'
import { SEO } from '@/components/SEO'

const Copyright = () => {
  const currentYear = new Date().getFullYear()

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <SEO 
        title="Copyright Notice" 
        description="Copyright information and intellectual property notice for Bor."
      />

      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Copyright Notice</h1>
        <p className="text-muted-foreground">
          Last updated: December {currentYear}
        </p>
      </div>

      <Card>
        <CardContent className="prose dark:prose-invert max-w-none py-8">
          <h2>Copyright © {currentYear} Bor</h2>
          <p>
            All rights reserved. All content, graphics, design elements, user interface, 
            visual interfaces, photographs, trademarks, logos, sounds, music, artwork, 
            computer code, and text on this website (collectively, the "Content") are 
            owned, controlled, or licensed by Bor and are protected by trade dress, 
            copyright, patent, and trademark laws.
          </p>

          <h2>Permitted Use</h2>
          <p>
            Except as expressly provided in these Terms of Service, no part of the 
            website and no Content may be copied, reproduced, republished, uploaded, 
            posted, publicly displayed, encoded, translated, transmitted, or distributed 
            in any way to any other computer, server, website, or other medium for 
            publication or distribution, without Bor's express prior written consent.
          </p>

          <h2>Trademarks</h2>
          <p>
            Bor, the Bor logo, and other Bor trademarks, service marks, graphics, and 
            logos used in connection with this website are trademarks or registered 
            trademarks of Bor. Other trademarks, service marks, graphics, and logos 
            used in connection with this website may be the trademarks of their 
            respective owners.
          </p>

          <h2>User Content</h2>
          <p>
            Users retain copyright ownership of content they create and post on the 
            platform. By posting content, users grant Bor a non-exclusive, royalty-free 
            license to use, display, and distribute that content in connection with 
            the operation of the service.
          </p>

          <h2>DMCA Notice</h2>
          <p>
            If you believe that your copyrighted work has been copied in a way that 
            constitutes copyright infringement and is accessible on this site, please 
            refer to our <a href="/dmca">DMCA Policy</a> for instructions on how to 
            report a potential infringement.
          </p>

          <h2>Contact</h2>
          <p>
            For copyright inquiries, please contact us at{' '}
            <a href="mailto:copyright@bor.com">copyright@bor.com</a>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default Copyright

