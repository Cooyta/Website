// src/components/RightSidebar.tsx

import { Link } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { Card, CardContent } from "@/components/ui/card";

export function RightSidebar() {
  const { profile } = useUser();
  const { notifications } = useNotifications();

  return (
    <aside
      className="hidden lg:block w-64 border-l bg-background h-full p-4 sticky top-16"
    >
      <div className="flex flex-col gap-4">

        {/* PROFILE */}
        {profile && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-muted" />
            <div>
              <div className="font-semibold">
                {profile.username ?? profile.full_name ?? "User"}
              </div>
              <Link to="/account" className="text-sm text-primary">
                View Profile
              </Link>
            </div>
          </div>
        )}

        {/* NOTIFICATIONS */}
        <Card className="mt-4">
          <CardContent>
            <div className="font-semibold mb-2">Notifications</div>

            {notifications.length === 0 ? (
              <div className="text-sm text-muted-foreground">No notifications</div>
            ) : (
              <ul className="flex flex-col gap-2">
                {notifications.slice(0, 5).map((n) => (
                  <li key={n.id} className="text-sm">
                    {n.title ?? "Notification"}
                  </li>
                ))}
              </ul>
            )}

            <Link to="/notifications" className="text-sm text-primary">
              View all →
            </Link>
          </CardContent>
        </Card>

      </div>
    </aside>
  );
}
