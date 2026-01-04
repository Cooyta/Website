import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface LoadingSpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  text?: string;
}

export const LoadingSpinner = ({ className, size = "md", text }: LoadingSpinnerProps) => {
  const [showTimeout, setShowTimeout] = useState(false);
  
  // Show timeout message after 10 seconds
  useEffect(() => {
    const timeout = setTimeout(() => {
      setShowTimeout(true);
    }, 10000);
    
    return () => clearTimeout(timeout);
  }, []);
  
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 py-12", className)}>
      <Loader2 className={cn("animate-spin text-primary", sizeClasses[size])} />
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
      
      {showTimeout && (
        <div className="mt-4 text-center space-y-2">
          <p className="text-sm text-yellow-500">Loading is taking longer than expected</p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => window.location.reload()}
          >
            Refresh Page
          </Button>
        </div>
      )}
    </div>
  );
};

export const LoadingOverlay = ({ text }: { text?: string }) => {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <LoadingSpinner size="lg" text={text} />
    </div>
  );
};

