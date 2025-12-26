import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const InvestorRelations = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <Card>
        <CardHeader>
          <CardTitle>Investor Relations</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Welcome to our Investor Relations page. Here you will find information regarding our financial performance, business growth, and investor resources.</p>
          <h3 className="text-lg font-semibold mt-4">Financial Reports</h3>
          <p>Access our latest quarterly and annual financial reports, earnings call transcripts, and investor presentations.</p>
          <h3 className="text-lg font-semibold mt-4">Business Growth Insights</h3>
          <p>Learn about our strategic initiatives, market expansion, and technological advancements driving our growth in the AI-powered e-commerce sector.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default InvestorRelations;
