import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Events: React.FC = () => {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-4">Community Events</h2>
            <p className="text-muted-foreground mb-6">
              Stay updated on upcoming events, workshops, and product launches.
            </p>
            <p className="text-sm text-muted-foreground">
              Event listings and community gatherings will be available soon.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Events;
