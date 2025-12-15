import { useState } from "react";
import { Search, ShoppingCart, User, Heart, Package, ChevronDown, Settings, HelpCircle, LogOut, Mic, Camera, Sun, Moon, Monitor, Shield, Sparkles } from "lucide-react";

// Speech Recognition API types
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProfileUrl } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useCart } from "@/contexts/CartContext";
import { useUser } from "@/contexts/UserContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationBell } from "@/components/NotificationBell";
import { useEffect, useState as useStateEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Header = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMode, setSearchMode] = useState<"keyword" | "ai" | "voice" | "image">("keyword");
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { totalItems } = useCart();
  const { currentUser } = useUser();
  const { mode, setMode } = useTheme();
  const { user, signOut } = useAuth();
  const [isAdmin, setIsAdmin] = useStateEffect(false);

  useEffect(() => {
    checkAdminStatus();

    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onstart = () => {
        setIsListening(true);
      };

      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setSearchMode('voice');
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }
  }, [user]);

  const checkAdminStatus = async () => {
    if (!user) {
      setIsAdmin(false);
      return;
    }

    try {
      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      setIsAdmin(data?.role === 'admin');
    } catch (error) {
      // Silently fail - admin status check is not critical
      // Error is already handled by setting isAdmin to false
      if (import.meta.env.DEV) {
        console.error('Error checking admin status:', error);
      }
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const searchParams = new URLSearchParams({
        q: searchQuery,
        mode: searchMode
      });
      window.location.href = `/search?${searchParams.toString()}`;
    }
  };

  const handleVoiceSearch = () => {
    if (recognition && !isListening) {
      recognition.start();
    } else if (isListening && recognition) {
      recognition.stop();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      // For now, we'll just set a placeholder search query
      setSearchQuery(`Image search: ${file.name}`);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setSearchQuery("");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b bg-card backdrop-blur supports-[backdrop-filter]:bg-card/95">
      {/* Top Bar */}
      <div className="flex h-16 items-center px-4">
        {/* Logo */}
        <Link to="/" className="mr-6 flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent" />
          <span className="text-2xl font-bold text-primary">
            Findora
          </span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-4 hidden md:flex gap-2 items-center" role="search" aria-label="Search products">
          {/* Image Preview */}
          {imagePreview && searchMode === "image" && (
            <div className="absolute top-full mt-2 left-0 right-0 bg-background border rounded-lg p-3 shadow-lg z-50 max-w-md">
              <div className="flex items-center gap-3">
                <img
                  src={imagePreview}
                  alt="Search preview"
                  className="w-16 h-16 object-cover rounded"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">Search by image</p>
                  <p className="text-xs text-muted-foreground">
                    {selectedImage?.name}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={clearImage}
                >
                  ✕
                </Button>
              </div>
            </div>
          )}
          <Select value={searchMode} onValueChange={(value: string) => setSearchMode(value)}>
            <SelectTrigger className="w-[180px]" aria-label="Search mode">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="keyword">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  Keyword Search
                </div>
              </SelectItem>
              <SelectItem value="ai">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  AI Smart Search
                </div>
              </SelectItem>
              <SelectItem value="voice">
                <div className="flex items-center gap-2">
                  <Mic className={`h-4 w-4 ${isListening ? 'text-red-500 animate-pulse' : ''}`} />
                  Voice Search
                </div>
              </SelectItem>
              <SelectItem value="image">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  Image Search
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder={
                searchMode === "keyword"
                  ? "Search products, sellers, or styles..."
                  : searchMode === "ai"
                  ? "Try 'Show me vintage dresses under $50'..."
                  : searchMode === "voice"
                  ? "Click the mic to speak your search..."
                  : "Upload an image to search..."
              }
              className="pl-10 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search input"
            />
            {searchMode === "ai" && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="absolute right-2 top-1/2 -translate-y-1/2"
              >
                <Sparkles className="h-4 w-4" />
              </Button>
            )}
            {searchMode === "voice" && (
              <Button
                type="button"
                size="icon"
                variant={isListening ? "destructive" : "ghost"}
                className="absolute right-2 top-1/2 -translate-y-1/2"
                onClick={handleVoiceSearch}
                disabled={!recognition}
              >
                <Mic className={`h-4 w-4 ${isListening ? 'animate-pulse' : ''}`} />
              </Button>
            )}
            {searchMode === "image" && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="cursor-pointer"
                    asChild={false}
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </label>
              </div>
            )}
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex items-center space-x-2 ml-auto">
          {/* Theme Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                {mode === 'light' ? <Sun className="h-5 w-5" /> : mode === 'dark' ? <Moon className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setMode('light')}>
                <Sun className="h-4 w-4 mr-2" />
                Light Mode
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMode('dark')}>
                <Moon className="h-4 w-4 mr-2" />
                Dark Mode
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMode('system')}>
                <Monitor className="h-4 w-4 mr-2" />
                System Theme
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Cart */}
          <Link to="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {totalItems}
                </Badge>
              )}
            </Button>
          </Link>

          {/* Notifications */}
          <NotificationBell />

          {/* User Menu with Profile Picture */}
          {currentUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 rounded-full pl-1 pr-2 h-10">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                    <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-4 w-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-popover z-50">
                <div className="flex items-center gap-2 p-2">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                    <AvatarFallback><User /></AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{currentUser.name}</span>
                    <span className="text-xs text-muted-foreground">{currentUser.username}</span>
                  </div>
                </div>
                <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span>My Profile</span>
                    </Link>
                  </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/cart" className="flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" />
                    <span>Your Cart</span>
                  </Link>
                </DropdownMenuItem>
                 <DropdownMenuItem asChild>
                   <Link to={`/${currentUser.username}`} className="flex items-center gap-2">
                     <Heart className="h-4 w-4" />
                     <span>Wishlist</span>
                   </Link>
                 </DropdownMenuItem>
                 <DropdownMenuItem asChild>
                   <Link to={`/${currentUser.username}`} className="flex items-center gap-2">
                     <Package className="h-4 w-4" />
                     <span>Your Orders</span>
                   </Link>
                 </DropdownMenuItem>
                <DropdownMenuSeparator />
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      <span>Admin Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link to="/seller" className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    <span>Sell on Findora</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                 <DropdownMenuItem asChild>
                   <Link to={`/${currentUser.username}`} className="flex items-center gap-2">
                     <Settings className="h-4 w-4" />
                     <span>Settings</span>
                   </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/help-and-support-center" className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4" />
                    <span>Help & Support</span>
                  </Link>
                </DropdownMenuItem>
                {user ? (
                  <DropdownMenuItem onClick={signOut} className="flex items-center gap-2">
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem asChild>
                    <Link to="/auth" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span>Sign In</span>
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/auth">
              <Button variant="ghost">Sign In</Button>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Search */}
      <form onSubmit={handleSearch} className="md:hidden px-4 pb-3">
        <div className="flex gap-2 items-center">
          <Select value={searchMode} onValueChange={(value: string) => setSearchMode(value)}>
            <SelectTrigger className="w-[140px] h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="keyword">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  Keyword
                </div>
              </SelectItem>
              <SelectItem value="ai">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  AI Search
                </div>
              </SelectItem>
              <SelectItem value="voice">
                <div className="flex items-center gap-2">
                  <Mic className={`h-4 w-4 ${isListening ? 'text-red-500' : ''}`} />
                  Voice
                </div>
              </SelectItem>
              <SelectItem value="image">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  Image
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder={
                searchMode === "voice"
                  ? "Tap mic to speak..."
                  : "Search..."
              }
              className="w-full pl-10 pr-10 h-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchMode === "voice" && (
              <Button
                type="button"
                size="sm"
                variant={isListening ? "destructive" : "ghost"}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                onClick={handleVoiceSearch}
                disabled={!recognition}
              >
                <Mic className={`h-4 w-4 ${isListening ? 'animate-pulse' : ''}`} />
              </Button>
            )}
            {searchMode === "image" && (
              <div className="absolute right-1 top-1/2 -translate-y-1/2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="mobile-image-upload"
                />
                <label htmlFor="mobile-image-upload">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0 cursor-pointer"
                    asChild={false}
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </label>
              </div>
            )}
          </div>
        </div>
      </form>
    </header>
  );
};
