import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Careers = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Careers</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Join our innovative team and help us shape the future of AI-powered e-commerce. We are always looking for talented individuals to contribute to our mission.</p>
          <h3 className="text-lg font-semibold mt-4">Job Openings</h3>
          <p>Explore our current job openings across various departments, including engineering, product, design, marketing, and operations.</p>
          <h3 className="text-lg font-semibold mt-4">Internships & Freelance Opportunities</h3>
          <p>We offer exciting internship programs and freelance opportunities for those looking to gain experience and make an impact in a fast-paced environment.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Careers;
