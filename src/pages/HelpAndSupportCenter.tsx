import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const HelpAndSupportCenter = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Help & Support Center</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Welcome to our Help & Support Center. Find answers to your questions, contact our support team, or engage with our community forums.</p>
          <h3 className="text-lg font-semibold mt-4">FAQs</h3>
          <p>Browse our frequently asked questions for quick solutions to common issues.</p>
          <h3 className="text-lg font-semibold mt-4">Contact Support</h3>
          <p>Reach out to our support team via live chat, email, or phone for personalized assistance.</p>
          <h3 className="text-lg font-semibold mt-4">Community Forums</h3>
          <p>Connect with other users, share tips, and find solutions in our active community forums.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default HelpAndSupportCenter;
