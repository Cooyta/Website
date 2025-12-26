import { useGroups } from '@/hooks/useGroups';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Search, Users, Lock, Plus, Calendar, MessageSquare, Shield, Settings } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface GroupEvent {
  id: string;
  title: string;
  description?: string;
  event_date: string;
  location?: string;
  max_attendees?: number;
  created_by: string;
  profiles?: { display_name: string; username: string };
  event_attendees?: { id: string }[];
}

const GroupsAndCommunities = () => {
  const { groups, loading, error } = useGroups();
  const { user } = useAuth();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEventDialog, setShowEventDialog] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('groups');

  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    isPrivate: false
  });

  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    eventDate: '',
    location: '',
    maxAttendees: ''
  });

  const [groupEvents, setGroupEvents] = useState<GroupEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  const handleCreateGroup = async () => {
    if (!user || !createForm.name.trim()) return;

    try {
      const { error } = await supabase
        .from('groups')
        .insert({
          name: createForm.name.trim(),
          description: createForm.description.trim(),
          owner_id: user.id,
          is_private: createForm.isPrivate
        });

      if (error) throw error;

      toast.success('Group created successfully!');
      setShowCreateDialog(false);
      setCreateForm({ name: '', description: '', isPrivate: false });
      // Refresh groups list
      window.location.reload();
    } catch (error) {
      toast.error('Failed to create group');
    }
  };

  const handleCreateEvent = async () => {
    if (!user || !selectedGroup || !eventForm.title.trim() || !eventForm.eventDate) return;

    try {
      const { error } = await supabase
        .from('group_events')
        .insert({
          group_id: selectedGroup,
          title: eventForm.title.trim(),
          description: eventForm.description.trim(),
          event_date: new Date(eventForm.eventDate).toISOString(),
          location: eventForm.location.trim(),
          max_attendees: eventForm.maxAttendees ? parseInt(eventForm.maxAttendees) : null,
          created_by: user.id
        });

      if (error) throw error;

      toast.success('Event created successfully!');
      setShowEventDialog(false);
      setEventForm({ title: '', description: '', eventDate: '', location: '', maxAttendees: '' });
      setSelectedGroup(null);
      fetchGroupEvents();
    } catch (error) {
      toast.error('Failed to create event');
    }
  };

  const fetchGroupEvents = async () => {
    setEventsLoading(true);
    try {
      const { data, error } = await supabase
        .from('group_events')
        .select(`
          *,
          profiles(username, display_name),
          event_attendees(id)
        `)
        .gte('event_date', new Date().toISOString())
        .order('event_date', { ascending: true })
        .limit(20);

      if (error) throw error;
      setGroupEvents(data || []);
    } catch (error) {
      // Failed to fetch events
    } finally {
      setEventsLoading(false);
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('group_members')
        .insert({
          group_id: groupId,
          user_id: user.id
        });

      if (error) throw error;
      toast.success('Joined group successfully!');
      // Refresh groups list
      window.location.reload();
    } catch (error) {
      toast.error('Failed to join group');
    }
  };

  const handleAttendEvent = async (eventId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('event_attendees')
        .insert({
          event_id: eventId,
          user_id: user.id,
          status: 'attending'
        });

      if (error) throw error;
      toast.success('RSVP confirmed!');
      fetchGroupEvents();
    } catch (error) {
      toast.error('Failed to RSVP');
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Community Hub</h1>
        <div className="flex gap-2">
          <Dialog open={showEventDialog} onOpenChange={setShowEventDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Calendar className="h-4 w-4" />
                Create Event
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Event</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="event-title">Event Title</Label>
                  <Input
                    id="event-title"
                    value={eventForm.title}
                    onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter event title"
                  />
                </div>
                <div>
                  <Label htmlFor="event-description">Description</Label>
                  <Textarea
                    id="event-description"
                    value={eventForm.description}
                    onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your event"
                  />
                </div>
                <div>
                  <Label htmlFor="event-date">Event Date & Time</Label>
                  <Input
                    id="event-date"
                    type="datetime-local"
                    value={eventForm.eventDate}
                    onChange={(e) => setEventForm(prev => ({ ...prev, eventDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="event-location">Location</Label>
                  <Input
                    id="event-location"
                    value={eventForm.location}
                    onChange={(e) => setEventForm(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Event location"
                  />
                </div>
                <div>
                  <Label htmlFor="max-attendees">Max Attendees (optional)</Label>
                  <Input
                    id="max-attendees"
                    type="number"
                    value={eventForm.maxAttendees}
                    onChange={(e) => setEventForm(prev => ({ ...prev, maxAttendees: e.target.value }))}
                    placeholder="Maximum number of attendees"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreateEvent} className="flex-1">
                    Create Event
                  </Button>
                  <Button variant="outline" onClick={() => setShowEventDialog(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Group
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Group</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="group-name">Group Name</Label>
                  <Input
                    id="group-name"
                    value={createForm.name}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter group name"
                  />
                </div>
                <div>
                  <Label htmlFor="group-description">Description</Label>
                  <Textarea
                    id="group-description"
                    value={createForm.description}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your group"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is-private"
                    checked={createForm.isPrivate}
                    onCheckedChange={(checked) => setCreateForm(prev => ({ ...prev, isPrivate: checked as boolean }))}
                  />
                  <Label htmlFor="is-private">Make this group private</Label>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreateGroup} className="flex-1">
                    Create Group
                  </Button>
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="groups" className="gap-2">
            <Users className="h-4 w-4" />
            Groups
          </TabsTrigger>
          <TabsTrigger value="events" className="gap-2" onClick={fetchGroupEvents}>
            <Calendar className="h-4 w-4" />
            Events
          </TabsTrigger>
          <TabsTrigger value="discussions" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            Discussions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="groups" className="mt-6">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search groups..."
                className="pl-10"
              />
            </div>
          </div>

          {loading && <div className="text-center py-12">Loading groups...</div>}
          {error && <div className="text-center py-12 text-red-500">Error: {error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <Card key={group.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={group.avatar_url} alt={group.name} />
                      <AvatarFallback>{group.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{group.name}</CardTitle>
                        {group.is_private && <Lock className="h-4 w-4 text-muted-foreground" />}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        by {group.profiles?.display_name}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {group.description || 'No description available'}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {group.member_count} members
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleJoinGroup(group.id)}
                    >
                      Join
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {groups.length === 0 && !loading && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No groups yet. Be the first to create one!</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="events" className="mt-6">
          {eventsLoading && <div className="text-center py-12">Loading events...</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupEvents.map((event) => (
              <Card key={event.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        by {event.profiles?.display_name}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {new Date(event.event_date).toLocaleDateString()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {event.description || 'No description available'}
                  </p>
                  {event.location && (
                    <p className="text-sm text-muted-foreground mb-2">
                      📍 {event.location}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {event.event_attendees?.length || 0} attending
                      {event.max_attendees && ` / ${event.max_attendees} max`}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAttendEvent(event.id)}
                    >
                      RSVP
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {groupEvents.length === 0 && !eventsLoading && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No upcoming events. Create the first one!</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="discussions" className="mt-6">
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Community Discussions</h3>
            <p className="text-muted-foreground mb-4">
              Join group discussions to connect with like-minded people and share ideas.
            </p>
            <Button variant="outline">
              Browse Group Discussions
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GroupsAndCommunities;
