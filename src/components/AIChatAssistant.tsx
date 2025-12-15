import React, { useState, useRef, useEffect } from 'react';
import { useAIChat } from '@/hooks/useAIChat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Loader2, Send, Bot, User, Sparkles, RefreshCw, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

interface AIChatAssistantProps {
  userId?: string;
  className?: string;
  placeholder?: string;
  title?: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const AIChatAssistant: React.FC<AIChatAssistantProps> = ({
  userId,
  className,
  placeholder = "Ask me about products, recommendations, or anything else...",
  title = "AI Assistant"
}) => {
  const { messages: hookMessages, isLoading, sendMessage, clearMessages } = useAIChat(userId);
  const [inputValue, setInputValue] = useState('');
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Convert hook messages to local format with timestamps
  useEffect(() => {
    const convertedMessages: Message[] = hookMessages.map((msg, index) => ({
      ...msg,
      timestamp: new Date(Date.now() - (hookMessages.length - index) * 1000) // Mock timestamps
    }));
    setLocalMessages(convertedMessages);
  }, [hookMessages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [localMessages, isLoading]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const message = inputValue.trim();
    setInputValue('');

    try {
      await sendMessage(message);
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    clearMessages();
    setLocalMessages([]);
    toast.success('Chat cleared');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessageContent = (content: string) => {
    // Simple parsing for product recommendations in the response
    const lines = content.split('\n');
    return lines.map((line, index) => {
      // Check if line looks like a product recommendation
      if (line.includes('Product:') || line.includes('Recommendation:')) {
        return (
          <div key={index} className="bg-primary/10 p-2 rounded-md mb-2">
            <Badge variant="secondary" className="mb-1">
              <Sparkles className="h-3 w-3 mr-1" />
              Recommendation
            </Badge>
            <p className="text-sm">{line}</p>
          </div>
        );
      }
      return <p key={index} className="mb-1 last:mb-0">{line}</p>;
    });
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            {title}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              AI Powered
            </Badge>
            <Button
              onClick={handleClearChat}
              variant="ghost"
              size="sm"
              disabled={localMessages.length === 0}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea className="h-96 px-4" ref={scrollAreaRef}>
          {localMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <Bot className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Welcome to AI Assistant</h3>
              <p className="text-muted-foreground text-sm max-w-sm">
                Ask me about products, get personalized recommendations, or get help with anything marketplace-related!
              </p>
              <div className="flex flex-wrap gap-2 mt-4 max-w-sm">
                <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80"
                       onClick={() => setInputValue("What are the trending products?")}>
                  Trending Products
                </Badge>
                <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80"
                       onClick={() => setInputValue("Help me find handmade crafts")}>
                  Handmade Crafts
                </Badge>
                <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80"
                       onClick={() => setInputValue("What's popular in electronics?")}>
                  Electronics
                </Badge>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              {localMessages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}

                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground ml-auto'
                        : 'bg-muted'
                    }`}
                  >
                    <div className="text-sm">
                      {renderMessageContent(message.content)}
                    </div>
                    <div className={`text-xs mt-1 ${
                      message.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                    }`}>
                      {formatTime(message.timestamp)}
                    </div>
                  </div>

                  {message.role === 'user' && (
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarFallback>
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm text-muted-foreground">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={placeholder}
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              size="icon"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-muted-foreground">
              Press Enter to send • AI responses may take a moment
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MessageSquare className="h-3 w-3" />
              {localMessages.length} messages
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};