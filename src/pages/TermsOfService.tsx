import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TermsOfService = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Terms of Service</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Welcome to our Terms of Service. These terms govern your use of our AI-powered marketplace. By accessing or using our services, you agree to be bound by these terms.</p>
          <h3 className="text-lg font-semibold mt-4">1. Acceptance of Terms</h3>
          <p>By creating an account or using our services, you agree to comply with and be bound by these Terms of Service.</p>
          <h3 className="text-lg font-semibold mt-4">2. User Conduct</h3>
          <p>You agree to use our services responsibly and in compliance with all applicable laws and regulations.</p>
          <h3 className="text-lg font-semibold mt-4">3. Intellectual Property</h3>
          <p>All content and intellectual property on our platform are owned by us or our licensors.</p>
          <h3 className="text-lg font-semibold mt-4">4. Disclaimers & Limitation of Liability</h3>
          <p>Our services are provided "as is" without warranties. We are not liable for unknown damages arising from your use of our services.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default TermsOfService;
