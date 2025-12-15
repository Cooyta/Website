import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Post } from './PostCard';

interface EditPostFormProps {
  post: Post;
  onPostUpdated: (updatedPost: Partial<Post>) => void;
  setOpen: (open: boolean) => void;
}

export const EditPostForm = ({ post, onPostUpdated, setOpen }: EditPostFormProps) => {
  const { user } = useAuth();
  const [content, setContent] = useState(post.content);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setContent(post.content);
  }, [post]);

  const handleUpdatePost = async () => {
    if (!content.trim()) {
      toast.error('Post content cannot be empty.');
      return;
    }
    if (!user || user.id !== post.user_id) {
        toast.error('You are not authorized to edit this post.');
        return;
    }

    setIsSubmitting(true);

    const updatedFields = {
        content,
        updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('posts')
      .update(updatedFields)
      .eq('id', post.id)
      .select()
      .single();

    setIsSubmitting(false);

    if (error) {
      toast.error('Failed to update post. Please try again.');
      console.error('Error updating post:', error);
    } else {
      toast.success('Post updated successfully!');
      onPostUpdated(data as Partial<Post>);
      setOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      <Textarea
        placeholder="What's on your mind?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={5}
      />
      {/* Note: Image editing is not implemented in this form for simplicity. */}
      <div className="text-sm text-muted-foreground">
        Image editing is not yet supported.
      </div>
      <Button onClick={handleUpdatePost} disabled={isSubmitting} className="w-full">
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isSubmitting ? 'Saving...' : 'Save Changes'}
      </Button>
    </div>
  );
};
