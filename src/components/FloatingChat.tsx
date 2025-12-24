// src/components/FloatingChat.tsx
// Instagram-style floating chat popup

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/integrations/supabase/client'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  MessageCircle,
  X,
  Minimize2,
  Maximize2,
  Search,
  Plus,
  Users,
  Send,
  ChevronDown
} from 'lucide-react'

interface Chat {
  id: string
  name: string
  avatar?: string
  message: string
  time: string
  online?: boolean
  unread?: number
}

interface SearchResult {
  id: string
  username: string | null
  display_name: string | null
  avatar_url?: string | null
}

export function FloatingChat() {
  const { user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [activeTab, setActiveTab] = useState('recent')
  const [recentChats, setRecentChats] = useState<Chat[]>([])
  const [loadingChats, setLoadingChats] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [showNewChat, setShowNewChat] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const chatRef = useRef<HTMLDivElement>(null)

  // Fetch recent chats
  useEffect(() => {
    if (!user?.id || !isOpen) return

    const fetchChats = async () => {
      setLoadingChats(true)
      try {
        const { data: conversations } = await supabase
          .from('conversations')
          .select(`
            id,
            participants:conversation_participants(
              user_id,
              profiles(username, display_name, avatar_url)
            ),
            last_message:messages(
              content,
              created_at,
              sender_id
            )
          `)
          .order('updated_at', { ascending: false })
          .limit(10)

        if (conversations) {
          const chatData = conversations.map(conv => {
            const otherParticipant = conv.participants?.find(
              (p: { user_id: string }) => p.user_id !== user.id
            )
            const lastMessage = conv.last_message?.[0]
            
            return {
              id: conv.id,
              name: otherParticipant?.profiles?.display_name || 
                    otherParticipant?.profiles?.username || 
                    'Unknown',
              avatar: otherParticipant?.profiles?.avatar_url,
              message: lastMessage?.content || 'No messages yet',
              time: lastMessage?.created_at 
                ? formatTime(new Date(lastMessage.created_at))
                : '',
              online: false,
              unread: 0
            }
          })
          setRecentChats(chatData)
        }
      } catch {
        setRecentChats([])
      } finally {
        setLoadingChats(false)
      }
    }

    fetchChats()
  }, [user?.id, isOpen])

  // Search users
  const searchUsers = async (query: string) => {
    if (!query.trim() || !user?.id) {
      setSearchResults([])
      return
    }

    setSearching(true)
    try {
      const { data } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url')
        .neq('id', user.id)
        .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
        .limit(10)

      setSearchResults(data || [])
    } catch {
      setSearchResults([])
    } finally {
      setSearching(false)
    }
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    searchUsers(value)
  }

  const startConversation = async (otherUserId: string) => {
    if (!user?.id) return

    try {
      // Check for existing conversation
      const { data: existingParticipants } = await supabase
        .from('conversation_participants')
        .select('conversation_id')
        .in('user_id', [user.id, otherUserId])

      const conversationCounts: { [key: string]: number } = {}
      existingParticipants?.forEach(p => {
        conversationCounts[p.conversation_id] = 
          (conversationCounts[p.conversation_id] || 0) + 1
      })

      const existingConvId = Object.keys(conversationCounts).find(
        id => conversationCounts[id] === 2
      )

      if (!existingConvId) {
        // Create new conversation
        const { data: newConv } = await supabase
          .from('conversations')
          .insert({ is_group: false })
          .select()
          .single()

        if (newConv) {
          await supabase.from('conversation_participants').insert([
            { conversation_id: newConv.id, user_id: user.id },
            { conversation_id: newConv.id, user_id: otherUserId }
          ])
        }
      }

      setShowNewChat(false)
      setSearchQuery('')
      setSearchResults([])
    } catch (err) {
      // Handle error silently
    }
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (mins < 1) return 'now'
    if (mins < 60) return `${mins}m`
    if (hours < 24) return `${hours}h`
    return `${days}d`
  }

  // Don't render if not logged in
  if (!user) return null

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'fixed bottom-20 md:bottom-6 right-4 z-50 p-3 rounded-full shadow-lg transition-all',
          'bg-primary text-primary-foreground hover:bg-primary/90',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
          isOpen && 'hidden'
        )}
        aria-label="Open chat"
      >
        <MessageCircle className="h-6 w-6" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </button>

      {/* Chat Popup Window */}
      {isOpen && (
        <div
          ref={chatRef}
          className={cn(
            'fixed z-50 bg-background border rounded-lg shadow-2xl transition-all',
            'flex flex-col overflow-hidden',
            isMinimized 
              ? 'bottom-20 md:bottom-6 right-4 w-72 h-12' 
              : 'bottom-20 md:bottom-6 right-4 w-80 sm:w-96 h-[70vh] max-h-[500px]'
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/50">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              <span className="font-semibold">Messages</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setIsMinimized(!isMinimized)}
              >
                {isMinimized ? (
                  <Maximize2 className="h-4 w-4" />
                ) : (
                  <Minimize2 className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          {!isMinimized && (
            <div className="flex-1 flex flex-col min-h-0">
              {showNewChat ? (
                /* New Chat Search */
                <div className="flex-1 flex flex-col p-3">
                  <div className="flex items-center gap-2 mb-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowNewChat(false)}
                    >
                      <ChevronDown className="h-4 w-4 mr-1 rotate-90" />
                      Back
                    </Button>
                    <span className="font-medium">New Message</span>
                  </div>
                  
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      className="pl-9"
                      autoFocus
                    />
                  </div>

                  <ScrollArea className="flex-1">
                    {searching ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                      </div>
                    ) : searchResults.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">
                          {searchQuery ? 'No users found' : 'Search for users'}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {searchResults.map((result) => (
                          <button
                            key={result.id}
                            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors text-left"
                            onClick={() => startConversation(result.id)}
                          >
                            <Avatar className="h-9 w-9">
                              <AvatarImage src={result.avatar_url || ''} />
                              <AvatarFallback>
                                {(result.display_name || result.username)?.[0]?.toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">
                                {result.display_name || result.username}
                              </p>
                              {result.username && result.display_name && (
                                <p className="text-xs text-muted-foreground truncate">
                                  @{result.username}
                                </p>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              ) : (
                /* Chat Tabs */
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                  <TabsList className="grid grid-cols-3 mx-3 mt-3">
                    <TabsTrigger value="recent" className="text-xs">Recent</TabsTrigger>
                    <TabsTrigger value="online" className="text-xs">Online</TabsTrigger>
                    <TabsTrigger value="groups" className="text-xs">Groups</TabsTrigger>
                  </TabsList>

                  <TabsContent value="recent" className="flex-1 m-0 p-3 pt-2">
                    <ScrollArea className="h-full">
                      {loadingChats ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                        </div>
                      ) : recentChats.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          <MessageCircle className="h-10 w-10 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No conversations yet</p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {recentChats.map((chat) => (
                            <button
                              key={chat.id}
                              className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors text-left"
                            >
                              <div className="relative">
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={chat.avatar || ''} />
                                  <AvatarFallback>{chat.name[0]}</AvatarFallback>
                                </Avatar>
                                {chat.online && (
                                  <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-background" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className="font-medium truncate">{chat.name}</p>
                                  <span className="text-xs text-muted-foreground">{chat.time}</span>
                                </div>
                                <p className="text-sm text-muted-foreground truncate">{chat.message}</p>
                              </div>
                              {chat.unread && chat.unread > 0 && (
                                <Badge variant="destructive" className="h-5 min-w-5 px-1">
                                  {chat.unread}
                                </Badge>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="online" className="flex-1 m-0 p-3 pt-2">
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <div className="text-center">
                        <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No friends online</p>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="groups" className="flex-1 m-0 p-3 pt-2">
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <div className="text-center">
                        <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No group chats</p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              )}

              {/* New Chat Button */}
              {!showNewChat && (
                <div className="p-3 pt-0">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setShowNewChat(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Message
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  )
}

