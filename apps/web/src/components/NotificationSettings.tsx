import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, BellOff } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';

export const NotificationSettings = () => {
  const { permission, isSupported, requestPermission } = useNotifications();

  if (!isSupported) {
    return null;
  }

  if (permission === 'granted') {
    return (
      <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-green-600 dark:text-green-400" />
            <CardTitle className="text-sm">Notifications Enabled</CardTitle>
          </div>
          <CardDescription className="text-xs">
            You'll receive notifications for new messages
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <BellOff className="h-5 w-5" />
          <CardTitle className="text-sm">Enable Notifications</CardTitle>
        </div>
        <CardDescription className="text-xs">
          Get notified when you receive new messages
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Button 
          onClick={requestPermission} 
          size="sm" 
          className="w-full"
        >
          Enable Notifications
        </Button>
      </CardContent>
    </Card>
  );
};
