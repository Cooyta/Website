import { useState, useEffect, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X, Send, Mic, Paperclip, Bot, User, CheckCheck } from 'lucide-react';
import { VoiceRecorder } from './VoiceRecorder';
import { FileAttachment } from './FileAttachment';
import { MessageAttachment } from './MessageAttachment';
import { MessageReactions, type ReactionType } from './MessageReactions';
import { useAIChat } from '@/hooks/useAIChat';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read: boolean;
  read_at: string | null;
  attachment_url?: string;
  attachment_type?: string;
  attachment_name?: string;
  voice_duration?: number;
}

interface ChatPopupProps {
  friend: {
    id: string;
    name: string;
    avatar: string;
  };
  conversationId: string | null;
  index: number;
  minimized: boolean;
  currentUserId?: string;
  messages: Message[];
  reactions: Record<string, unknown[]>;
  typingUsers: Record<string, boolean>;
  onClose: () => void;
  onToggleMinimize: () => void;
  onSendMessage: (content: string) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
  onReactionAdd: (messageId: string, reaction: ReactionType) => void;
  onReactionRemove: (reactionId: string) => void;
}

export const ChatPopup = ({
  friend,
  conversationId,
  index,
  minimized,
  currentUserId,
  messages: normalMessages,
  reactions,
  typingUsers,
  onClose,
  onToggleMinimize,
  onSendMessage,
  onTyping,
  onReactionAdd,
  onReactionRemove,
}: ChatPopupProps) => {
  const [chatMode, setChatMode] = useState<'normal' | 'ai'>('normal');
  const [message, setMessage] = useState('');
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [showFileAttachment, setShowFileAttachment] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize AI chat
  const aiChat = useAIChat(conversationId || undefined);

  const rightOffset = 4 + (index * 21); // 21rem spacing

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [normalMessages, aiChat.messages]);

  const handleMessageChange = (value: string) => {
    setMessage(value);

    // Handle typing indicator for normal chat
    if (chatMode === 'normal') {
      if (value.length > 0) {
        onTyping(true);
        
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        
        typingTimeoutRef.current = setTimeout(() => {
          onTyping(false);
        }, 2000);
      } else {
        onTyping(false);
      }
    }
  };

  const handleSend = async () => {
    if (!message.trim()) return;

    if (chatMode === 'normal') {
      await onSendMessage(message);
    } else {
      await aiChat.sendMessage(message);
    }
    
    setMessage('');
  };

  const handleVoiceRecording = async (audioBlob: Blob, duration: number) => {
    if (!currentUserId || !conversationId) return;

    try {
      const fileName = `${currentUserId}/${Date.now()}.webm`;
      const { error: uploadError } = await supabase.storage
        .from('chat-attachments')
        .upload(fileName, audioBlob);

      if (uploadError) throw uploadError;

      const { error: messageError } = await supabase.from('messages').insert({
        conversation_id: conversationId,
        sender_id: currentUserId,
        content: 'Voice message',
        attachment_url: fileName,
        attachment_type: 'audio/webm',
        attachment_name: 'voice-message.webm',
        voice_duration: duration,
      });

      if (messageError) throw messageError;

      setShowVoiceRecorder(false);
      toast.success('Voice message sent');
    } catch (error) {
      console.error('Error sending voice message:', error);
      toast.error('Failed to send voice message');
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!currentUserId || !conversationId) return;

    try {
      const fileName = `${currentUserId}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('chat-attachments')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { error: messageError } = await supabase.from('messages').insert({
        conversation_id: conversationId,
        sender_id: currentUserId,
        content: file.name,
        attachment_url: fileName,
        attachment_type: file.type,
        attachment_name: file.name,
      });

      if (messageError) throw messageError;

      setShowFileAttachment(false);
      toast.success('File sent');
    } catch (error) {
      console.error('Error sending file:', error);
      toast.error('Failed to send file');
    }
  };

  const isUserTyping = typingUsers[friend.id] === true;

  // Get messages based on mode
  const displayMessages = chatMode === 'normal' 
    ? normalMessages.filter(m => m.conversation_id === conversationId)
    : aiChat.messages.map((m, idx) => ({
        id: `ai-${idx}`,
        conversation_id: conversationId || '',
        sender_id: m.role === 'user' ? currentUserId || '' : 'ai',
        content: m.content,
        created_at: new Date().toISOString(),
        read: true,
        read_at: null,
        attachment_url: undefined,
        attachment_type: undefined,
        attachment_name: undefined,
        voice_duration: undefined,
      } as Message));

  return (
    <div 
      className={`fixed bottom-0 w-80 bg-card border border-border rounded-t-lg shadow-2xl z-50 flex flex-col transition-all duration-300 ease-in-out ${
        minimized ? 'h-14 animate-scale-in' : 'h-[32rem] animate-fade-in'
      }`}
      style={{ right: `${rightOffset}rem` }}
    >
      {/* Chat Header */}
      <div 
        className="flex items-center justify-between p-3 border-b bg-primary text-primary-foreground rounded-t-lg cursor-pointer"
        onClick={onToggleMinimize}
      >
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={friend.avatar} />
            <AvatarFallback>{friend.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium text-sm">{friend.name}</span>
            {chatMode === 'normal' && isUserTyping && (
              <span className="text-xs opacity-80">typing...</span>
            )}
            {chatMode === 'ai' && (
              <span className="text-xs opacity-80 flex items-center gap-1">
                <Bot className="h-3 w-3" /> AI Assistant
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 hover:bg-primary-foreground/20"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMinimize();
            }}
          >
            <span className="text-xs">{minimized ? '□' : '−'}</span>
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 hover:bg-primary-foreground/20"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Chat Content */}
      {!minimized && (
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Mode Tabs */}
          <Tabs value={chatMode} onValueChange={(v) => setChatMode(v as 'normal' | 'ai')} className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-none border-b">
              <TabsTrigger value="normal" className="gap-2">
                <User className="h-3 w-3" />
                Chat
              </TabsTrigger>
              <TabsTrigger value="ai" className="gap-2">
                <Bot className="h-3 w-3" />
                AI
              </TabsTrigger>
            </TabsList>

            <TabsContent value="normal" className="flex-1 flex flex-col mt-0 h-full">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3">
                  {displayMessages.map((msg) => {
                    const isOwn = msg.sender_id === currentUserId;
                    const messageReactions = reactions[msg.id] || [];
                    
                    return (
                      <div key={msg.id} className="space-y-1">
                        <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                          <div className={`${isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted'} p-3 rounded-lg max-w-[75%]`}>
                            {msg.attachment_url ? (
                              <MessageAttachment
                                attachmentUrl={msg.attachment_url}
                                attachmentType={msg.attachment_type || ''}
                                attachmentName={msg.attachment_name || ''}
                                voiceDuration={msg.voice_duration}
                              />
                            ) : (
                              <p className="text-sm">{msg.content}</p>
                            )}
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-xs ${isOwn ? 'opacity-70' : 'text-muted-foreground'}`}>
                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {isOwn && msg.read && (
                                <CheckCheck className={`h-3 w-3 ${msg.read_at ? 'text-blue-400' : 'opacity-70'}`} />
                              )}
                            </div>
                          </div>
                        </div>
                        {messageReactions.length > 0 && (
                          <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                            <div className="px-2">
                              <MessageReactions
                                messageId={msg.id}
                                reactions={messageReactions}
                                currentUserId={currentUserId}
                                onReactionAdd={(reaction) => onReactionAdd(msg.id, reaction)}
                                onReactionRemove={onReactionRemove}
                                compact
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="ai" className="flex-1 flex flex-col mt-0 h-full">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3">
                  {displayMessages.map((msg) => {
                    const isUser = msg.sender_id === currentUserId;
                    
                    return (
                      <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                        <div className={`${isUser ? 'bg-primary text-primary-foreground' : 'bg-muted'} p-3 rounded-lg max-w-[85%]`}>
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    );
                  })}
                  {aiChat.isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-muted p-3 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-primary animate-bounce" />
                          <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.2s' }} />
                          <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.4s' }} />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>

          {/* Voice Recorder / File Attachment */}
          {showVoiceRecorder && (
            <div className="p-3 border-t">
              <VoiceRecorder
                onRecordingComplete={handleVoiceRecording}
                onCancel={() => setShowVoiceRecorder(false)}
              />
            </div>
          )}

          {showFileAttachment && (
            <div className="p-3 border-t">
              <FileAttachment
                onFileSelect={handleFileUpload}
                onCancel={() => setShowFileAttachment(false)}
              />
            </div>
          )}

          {/* Chat Input */}
          {!showVoiceRecorder && !showFileAttachment && (
            <div className="p-3 border-t bg-card">
              <div className="flex gap-2">
                {chatMode === 'normal' && (
                  <>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setShowVoiceRecorder(true)}
                      className="shrink-0"
                    >
                      <Mic className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setShowFileAttachment(true)}
                      className="shrink-0"
                    >
                      <Paperclip className="h-4 w-4" />
                    </Button>
                  </>
                )}
                <Input
                  placeholder={chatMode === 'ai' ? 'Ask AI assistant...' : 'Type a message...'}
                  className="flex-1"
                  value={message}
                  onChange={(e) => handleMessageChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && message.trim()) {
                      handleSend();
                    }
                  }}
                  disabled={chatMode === 'ai' && aiChat.isLoading}
                />
                <Button 
                  size="icon"
                  onClick={handleSend}
                  disabled={(chatMode === 'ai' && aiChat.isLoading) || !message.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};