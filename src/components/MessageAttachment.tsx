import { useState } from 'react';
import { FileText, Download, Play, Pause, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface MessageAttachmentProps {
  attachmentUrl: string;
  attachmentType: string;
  attachmentName: string;
  voiceDuration?: number;
}

export const MessageAttachment = ({
  attachmentUrl,
  attachmentType,
  attachmentName,
  voiceDuration,
}: MessageAttachmentProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio] = useState(() => {
    if (attachmentType.startsWith('audio/')) {
      return new Audio();
    }
    return null;
  });

  const [publicUrl, setPublicUrl] = useState<string | null>(null);

  // Get public URL for the attachment
  useState(() => {
    const getUrl = async () => {
      const { data } = supabase.storage
        .from('chat-attachments')
        .getPublicUrl(attachmentUrl);
      setPublicUrl(data.publicUrl);
      if (audio) {
        audio.src = data.publicUrl;
        audio.onended = () => setIsPlaying(false);
      }
    };
    getUrl();
  });

  const handlePlayPause = () => {
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleDownload = async () => {
    if (!publicUrl) return;
    
    const link = document.createElement('a');
    link.href = publicUrl;
    link.download = attachmentName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (attachmentType.startsWith('image/')) {
    return (
      <div className="relative max-w-sm">
        <img
          src={publicUrl || ''}
          alt={attachmentName}
          className="rounded-lg max-h-64 w-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
          onClick={() => window.open(publicUrl || '', '_blank')}
        />
      </div>
    );
  }

  if (attachmentType.startsWith('audio/')) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted max-w-sm">
        <Button
          onClick={handlePlayPause}
          size="icon"
          variant="outline"
          className="rounded-full h-10 w-10 shrink-0"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Voice Message</span>
          </div>
          {voiceDuration && (
            <span className="text-xs text-muted-foreground">
              {formatDuration(voiceDuration)}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Document files
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted max-w-sm">
      <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center shrink-0">
        <FileText className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{attachmentName}</p>
        <p className="text-xs text-muted-foreground capitalize">
          {attachmentType.split('/')[1]} file
        </p>
      </div>
      <Button
        onClick={handleDownload}
        size="icon"
        variant="ghost"
        className="shrink-0"
      >
        <Download className="h-4 w-4" />
      </Button>
    </div>
  );
};