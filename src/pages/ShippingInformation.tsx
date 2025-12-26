import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ShippingInformation = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Shipping Information</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Welcome to our Shipping Information page. Here you will find details about our shipping methods, costs, and delivery times.</p>
          <h3 className="text-lg font-semibold mt-4">1. Shipping Methods</h3>
          <p>We offer various shipping methods, including standard, expedited, and international shipping, to meet your needs.</p>
          <h3 className="text-lg font-semibold mt-4">2. Shipping Costs</h3>
          <p>Shipping costs are calculated based on the weight of your order, destination, and selected shipping method.</p>
          <h3 className="text-lg font-semibold mt-4">3. Delivery Times</h3>
          <p>Delivery times vary depending on the shipping method and destination. Estimated delivery times will be provided at checkout.</p>
          <h3 className="text-lg font-semibold mt-4">4. Order Tracking</h3>
          <p>Track your order in real-time using the tracking number provided in your shipping confirmation email.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ShippingInformation;
