import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AboutUs = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>About Us</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Welcome to our AI-powered marketplace! We are dedicated to connecting buyers and sellers with innovative technology and a vibrant community.</p>
          <h3 className="text-lg font-semibold mt-4">Our Vision & Mission</h3>
          <p>Our vision is to revolutionize e-commerce by leveraging artificial intelligence to create a seamless, personalized, and engaging shopping experience for everyone. Our mission is to empower individuals and businesses to thrive in a dynamic marketplace, fostering creativity, sustainability, and connection.</p>
          <h3 className="text-lg font-semibold mt-4">Leadership Team</h3>
          <p>Our team is composed of passionate innovators, engineers, and designers committed to building the future of online retail.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AboutUs;
