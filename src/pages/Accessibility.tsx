import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SEO } from "@/components/SEO"

const Accessibility = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <SEO
        title="Accessibility"
        description="Bor's commitment to digital accessibility. Learn about our WCAG 2.1 AA compliance, assistive technology support, and accessibility features."
      />
      <Card>
        <CardHeader>
          <CardTitle>Accessibility Statement</CardTitle>
          <p className="text-sm text-muted-foreground mt-2">Last updated: January 2025</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Table of Contents */}
          <nav aria-label="Table of Contents" className="bg-muted/50 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-3">Table of Contents</h2>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li><a href="#commitment" className="text-primary hover:underline">Our Commitment</a></li>
              <li><a href="#standards" className="text-primary hover:underline">Standards Compliance</a></li>
              <li><a href="#assistive-technology" className="text-primary hover:underline">Assistive Technology Support</a></li>
              <li><a href="#keyboard-navigation" className="text-primary hover:underline">Keyboard Navigation</a></li>
              <li><a href="#screen-readers" className="text-primary hover:underline">Screen Reader Compatibility</a></li>
              <li><a href="#color-contrast" className="text-primary hover:underline">Color Contrast</a></li>
              <li><a href="#text-resizing" className="text-primary hover:underline">Text Resizing</a></li>
              <li><a href="#alternative-text" className="text-primary hover:underline">Alternative Text for Images</a></li>
              <li><a href="#platform-features" className="text-primary hover:underline">Accessibility Features</a></li>
              <li><a href="#known-issues" className="text-primary hover:underline">Known Issues & Roadmap</a></li>
              <li><a href="#contact" className="text-primary hover:underline">Contact & Feedback</a></li>
            </ol>
          </nav>

          {/* Section 1: Our Commitment */}
          <section id="commitment">
            <h3 className="text-lg font-semibold mt-4">1. Our Commitment</h3>
            <p className="mt-2">
              Bor is committed to ensuring digital accessibility for people with disabilities. We are continually improving the user experience for everyone and applying the relevant accessibility standards to guarantee we provide equal access to all users.
            </p>
            <p className="mt-2">
              We believe that the internet should be available and accessible to anyone, regardless of their abilities. Our goal is to provide a seamless, accessible, and inclusive experience for all our users, including those who rely on assistive technologies.
            </p>
          </section>

          {/* Section 2: Standards Compliance */}
          <section id="standards">
            <h3 className="text-lg font-semibold mt-4">2. Standards Compliance</h3>
            <p className="mt-2">
              Bor strives to conform to the Web Content Accessibility Guidelines (WCAG) 2.1 at Level AA. These guidelines explain how to make web content more accessible for people with disabilities and more user-friendly for everyone.
            </p>
            <p className="mt-2">
              The guidelines have three levels of accessibility: A, AA, and AAA. We have chosen Level AA as our target for the Bor marketplace. We regularly audit our platform to identify and address accessibility issues.
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>WCAG 2.1 Level A requirements</li>
              <li>WCAG 2.1 Level AA requirements</li>
              <li>Section 508 of the Rehabilitation Act</li>
              <li>EN 301 549 (European accessibility standard)</li>
            </ul>
          </section>

          {/* Section 3: Assistive Technology Support */}
          <section id="assistive-technology">
            <h3 className="text-lg font-semibold mt-4">3. Assistive Technology Support</h3>
            <p className="mt-2">
              Bor is designed to be compatible with the following assistive technologies:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Screen readers (JAWS, NVDA, VoiceOver, TalkBack)</li>
              <li>Screen magnification software</li>
              <li>Speech recognition software (Dragon NaturallySpeaking)</li>
              <li>Alternative input devices</li>
              <li>Browser accessibility extensions and plugins</li>
            </ul>
            <p className="mt-2">
              We test our platform regularly with these technologies to ensure compatibility and a smooth user experience.
            </p>
          </section>

          {/* Section 4: Keyboard Navigation */}
          <section id="keyboard-navigation">
            <h3 className="text-lg font-semibold mt-4">4. Keyboard Navigation</h3>
            <p className="mt-2">
              All functionality on the Bor marketplace is accessible via keyboard navigation. Users can navigate through the site using:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li><kbd className="px-2 py-1 bg-muted rounded text-sm">Tab</kbd> - Move forward through interactive elements</li>
              <li><kbd className="px-2 py-1 bg-muted rounded text-sm">Shift + Tab</kbd> - Move backward through interactive elements</li>
              <li><kbd className="px-2 py-1 bg-muted rounded text-sm">Enter</kbd> - Activate links and buttons</li>
              <li><kbd className="px-2 py-1 bg-muted rounded text-sm">Space</kbd> - Activate buttons and checkboxes</li>
              <li><kbd className="px-2 py-1 bg-muted rounded text-sm">Arrow keys</kbd> - Navigate within menus and components</li>
              <li><kbd className="px-2 py-1 bg-muted rounded text-sm">Escape</kbd> - Close modals and dialogs</li>
            </ul>
            <p className="mt-2">
              Focus indicators are visible on all interactive elements to help keyboard users track their position on the page.
            </p>
          </section>

          {/* Section 5: Screen Reader Compatibility */}
          <section id="screen-readers">
            <h3 className="text-lg font-semibold mt-4">5. Screen Reader Compatibility</h3>
            <p className="mt-2">
              Our platform is optimized for screen reader users with the following features:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Semantic HTML structure with proper heading hierarchy</li>
              <li>ARIA landmarks to identify page regions (navigation, main content, footer)</li>
              <li>ARIA labels and descriptions for interactive elements</li>
              <li>Live regions for dynamic content updates</li>
              <li>Skip links to bypass repetitive content</li>
              <li>Accessible form labels and error messages</li>
            </ul>
          </section>

          {/* Section 6: Color Contrast */}
          <section id="color-contrast">
            <h3 className="text-lg font-semibold mt-4">6. Color Contrast</h3>
            <p className="mt-2">
              We ensure that our color choices meet WCAG 2.1 AA contrast requirements:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Text has a minimum contrast ratio of 4.5:1 against backgrounds</li>
              <li>Large text has a minimum contrast ratio of 3:1</li>
              <li>UI components and graphical objects have a minimum contrast ratio of 3:1</li>
              <li>Color is not used as the only means of conveying information</li>
            </ul>
            <p className="mt-2">
              Our platform supports both light and dark themes, both designed with accessibility in mind.
            </p>
          </section>

          {/* Section 7: Text Resizing */}
          <section id="text-resizing">
            <h3 className="text-lg font-semibold mt-4">7. Text Resizing</h3>
            <p className="mt-2">
              Users can resize text up to 200% without loss of content or functionality. Our responsive design ensures that:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Text can be resized using browser zoom controls</li>
              <li>Content reflows appropriately at different zoom levels</li>
              <li>No horizontal scrolling is required at standard zoom levels</li>
              <li>Text spacing can be adjusted without breaking layouts</li>
            </ul>
          </section>

          {/* Section 8: Alternative Text for Images */}
          <section id="alternative-text">
            <h3 className="text-lg font-semibold mt-4">8. Alternative Text for Images</h3>
            <p className="mt-2">
              We are committed to providing meaningful alternative text for all images:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Informative images include descriptive alt text</li>
              <li>Decorative images are marked appropriately to be ignored by screen readers</li>
              <li>Complex images include extended descriptions where necessary</li>
              <li>Product images include detailed descriptions for marketplace listings</li>
            </ul>
            <p className="mt-2">
              We encourage all sellers to provide descriptive alt text for their product images to ensure accessibility for all buyers.
            </p>
          </section>

          {/* Section 9: Platform Features */}
          <section id="platform-features">
            <h3 className="text-lg font-semibold mt-4">9. Accessibility Features</h3>
            <p className="mt-2">
              The Bor marketplace includes the following accessibility features:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Consistent navigation across all pages</li>
              <li>Clear and descriptive link text</li>
              <li>Accessible forms with proper labels and validation messages</li>
              <li>Captions and transcripts for video content (where applicable)</li>
              <li>No content that flashes more than three times per second</li>
              <li>Timeout warnings with options to extend sessions</li>
              <li>Error prevention and recovery mechanisms</li>
              <li>Mobile-responsive design for accessibility on all devices</li>
            </ul>
          </section>

          {/* Section 10: Known Issues & Roadmap */}
          <section id="known-issues">
            <h3 className="text-lg font-semibold mt-4">10. Known Issues & Roadmap</h3>
            <p className="mt-2">
              We are continuously working to improve accessibility. Current known issues and planned improvements include:
            </p>
            <h4 className="font-medium mt-3">Known Issues:</h4>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Some third-party embedded content may not be fully accessible</li>
              <li>Older PDF documents may lack proper accessibility tags</li>
              <li>Some user-generated content may not include alternative text</li>
            </ul>
            <h4 className="font-medium mt-3">Roadmap:</h4>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Implement automated accessibility testing in our development pipeline</li>
              <li>Add accessibility prompts for sellers uploading product images</li>
              <li>Improve keyboard navigation for complex interactive components</li>
              <li>Conduct regular third-party accessibility audits</li>
              <li>Expand language support for screen reader users</li>
            </ul>
          </section>

          {/* Section 11: Contact & Feedback */}
          <section id="contact">
            <h3 className="text-lg font-semibold mt-4">11. Contact & Feedback</h3>
            <p className="mt-2">
              We welcome your feedback on the accessibility of the Bor marketplace. If you encounter any accessibility barriers or have suggestions for improvement, please contact us:
            </p>
            <div className="mt-4 p-4 bg-muted/50 rounded-lg">
              <p><strong>Accessibility Team Email:</strong> <a href="mailto:accessibility@bor.com" className="text-primary hover:underline">accessibility@bor.com</a></p>
              <p className="mt-2"><strong>Response Time:</strong> We aim to respond to accessibility feedback within 5 business days.</p>
            </div>
            <p className="mt-4">
              When contacting us, please provide:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>The URL of the page where you encountered the issue</li>
              <li>A description of the accessibility barrier</li>
              <li>The assistive technology you are using (if applicable)</li>
              <li>Your preferred method of contact</li>
            </ul>
            <p className="mt-4">
              We are committed to addressing accessibility issues promptly and will work with you to find a solution or provide the information you need in an accessible format.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  )
}

export default Accessibility
