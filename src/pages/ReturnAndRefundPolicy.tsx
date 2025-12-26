import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ReturnAndRefundPolicy = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Return & Refund Policy</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Welcome to our Return & Refund Policy. This policy outlines the terms and conditions for returns and refunds on our AI-powered marketplace.</p>
          <h3 className="text-lg font-semibold mt-4">1. Eligibility for Returns</h3>
          <p>Items are eligible for return within 30 days of purchase, provided they are in their original condition and packaging.</p>
          <h3 className="text-lg font-semibold mt-4">2. Refund Process</h3>
          <p>Refunds will be processed within 7-10 business days after the returned item is received and inspected.</p>
          <h3 className="text-lg font-semibold mt-4">3. Non-Returnable Items</h3>
          <p>Certain items, such as personalized or digital products, may not be eligible for return.</p>
          <h3 className="text-lg font-semibold mt-4">4. Shipping Costs</h3>
          <p>Customers are responsible for return shipping costs unless the item is defective or incorrect.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReturnAndRefundPolicy;
