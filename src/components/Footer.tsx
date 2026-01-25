import { Link } from 'react-router-dom'

export const Footer = () => {
  return (
    <footer className="border-t bg-card py-12 mt-auto">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-sm">
          {/* About */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground">Company</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-primary transition-colors">How It Works</Link></li>
              <li><Link to="/careers" className="hover:text-primary transition-colors">Careers</Link></li>
              <li><Link to="/press" className="hover:text-primary transition-colors">Press & Media</Link></li>
              <li><Link to="/advertise" className="hover:text-primary transition-colors">Advertise</Link></li>
              <li><Link to="/investors" className="hover:text-primary transition-colors">Investor Relations</Link></li>
              <li><Link to="/industries" className="hover:text-primary transition-colors">Industries</Link></li>
            </ul>
          </div>

          {/* Help */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground">Support</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link to="/help" className="hover:text-primary transition-colors">Help Center</Link></li>
              <li><Link to="/buyer-protection" className="hover:text-primary transition-colors">Buyer Protection</Link></li>
              <li><Link to="/shipping" className="hover:text-primary transition-colors">Shipping Info</Link></li>
              <li><Link to="/returns" className="hover:text-primary transition-colors">Returns & Refunds</Link></li>
              <li><Link to="/disputes" className="hover:text-primary transition-colors">Dispute Resolution</Link></li>
            </ul>
          </div>

          {/* Sell */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground">Sell on Bor</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link to="/seller" className="hover:text-primary transition-colors">Start Selling</Link></li>
              <li><Link to="/seller-policy" className="hover:text-primary transition-colors">Seller Policy</Link></li>
              <li><Link to="/pricing" className="hover:text-primary transition-colors">Fees & Pricing</Link></li>
              <li><Link to="/artisans" className="hover:text-primary transition-colors">For Artisans</Link></li>
              <li><Link to="/brands" className="hover:text-primary transition-colors">For Brands</Link></li>
            </ul>
          </div>

          {/* Community */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground">Community</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link to="/forum" className="hover:text-primary transition-colors">Community Forum</Link></li>
              <li><Link to="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
              <li><Link to="/communities" className="hover:text-primary transition-colors">Groups</Link></li>
              <li><Link to="/events" className="hover:text-primary transition-colors">Events</Link></li>
              <li><Link to="/rewards" className="hover:text-primary transition-colors">Rewards</Link></li>
              <li><Link to="/community-guidelines" className="hover:text-primary transition-colors">Guidelines</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground">Legal</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link to="/cookies" className="hover:text-primary transition-colors">Cookie Policy</Link></li>
              <li><Link to="/accessibility" className="hover:text-primary transition-colors">Accessibility</Link></li>
              <li><Link to="/gdpr" className="hover:text-primary transition-colors">GDPR</Link></li>
              <li><Link to="/dmca" className="hover:text-primary transition-colors">DMCA</Link></li>
              <li><Link to="/copyright" className="hover:text-primary transition-colors">Copyright</Link></li>
              <li><Link to="/security" className="hover:text-primary transition-colors">Security</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
              B
            </div>
            <span className="font-semibold text-foreground">Bor</span>
          </div>
          <p>&copy; {new Date().getFullYear()} Bor Marketplace Inc. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
              Twitter
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
              Instagram
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
              Facebook
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
