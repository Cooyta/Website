import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PrivacyPolicy = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Privacy Policy</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Welcome to our Privacy Policy. This policy describes how we collect, use, and share your personal information when you use our AI-powered marketplace.</p>
          <h3 className="text-lg font-semibold mt-4">1. Information We Collect</h3>
          <p>We collect information you provide directly to us, such as your name, email address, and payment information, as well as information collected automatically through your use of our services.</p>
          <h3 className="text-lg font-semibold mt-4">2. How We Use Your Information</h3>
          <p>We use your information to provide, maintain, and improve our services, process transactions, personalize your experience, and communicate with you.</p>
          <h3 className="text-lg font-semibold mt-4">3. Sharing Your Information</h3>
          <p>We may share your information with third-party service providers, business partners, and as required by law.</p>
          <h3 className="text-lg font-semibold mt-4">4. Your Choices & Rights</h3>
          <p>You have certain rights regarding your personal information, including the right to access, correct, or delete your data.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PrivacyPolicy;
