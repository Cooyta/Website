import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 border-t bg-card py-8 h-[12rem] overflow-y-auto">
      <div className="container mx-auto px-4 text-sm text-muted-foreground h-full">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-2">
            <h4 className="font-semibold text-foreground">About Findora</h4>
            <ul className="space-y-1">
              <li><Link to="/about-us" className="hover:text-primary">About Us</Link></li>
              <li><Link to="/investor-relations" className="hover:text-primary">Investor Relations</Link></li>
              <li><Link to="/press-and-media" className="hover:text-primary">Press & Media</Link></li>
              <li><Link to="/careers" className="hover:text-primary">Careers</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-foreground">Help & Support</h4>
            <ul className="space-y-1">
              <li><Link to="/help-and-support-center" className="hover:text-primary">Help Center</Link></li>
              <li><Link to="/community-forum" className="hover:text-primary">Community Forum</Link></li>
              <li><Link to="/blog" className="hover:text-primary">Blog</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-foreground">Policies</h4>
            <ul className="space-y-1">
              <li><Link to="/terms-of-service" className="hover:text-primary">Terms of Service</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-primary">Privacy Policy</Link></li>
              <li><Link to="/return-and-refund-policy" className="hover:text-primary">Return & Refund Policy</Link></li>
              <li><Link to="/shipping-information" className="hover:text-primary">Shipping Information</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-foreground">Connect</h4>
            <ul className="space-y-1">
              <li><Link to="/groups-and-communities" className="hover:text-primary">Groups & Communities</Link></li>
              <li><Link to="/events" className="hover:text-primary">Events</Link></li>
              <li><Link to="/industries" className="hover:text-primary">Industries</Link></li>
              <li><Link to="/artisans" className="hover:text-primary">Artisans</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 text-center">
          &copy; {new Date().getFullYear()} Findora. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
