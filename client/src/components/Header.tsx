import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Search, BarChart3, User, LogOut, Info } from "lucide-react";
import { Link } from "wouter";

interface HeaderProps {
  onToggleAuth?: () => void;
  onOpenSearch?: () => void;
}

export default function Header({ onToggleAuth, onOpenSearch }: HeaderProps) {
  const { user, isAuthenticated } = useAuth();

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  const handleLogin = () => {
    if (onToggleAuth) {
      onToggleAuth();
    } else {
      window.location.href = '/api/login';
    }
  };

  const getUserInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`;
    }
    if (user?.email) {
      return user.email.slice(0, 2).toUpperCase();
    }
    return 'U';
  };

  return (
    <header 
      className="sticky top-0 z-50 bg-card border-b border-border shadow-sm"
      data-testid="header"
    >
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="flex items-center space-x-2 min-w-0">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center flex-shrink-0">
              <Search className="text-white text-sm" />
            </div>
            <h1 className="text-xl font-bold text-primary truncate" data-testid="logo">
              TruthForge
            </h1>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 flex-shrink-0">
          {onOpenSearch && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={onOpenSearch}
              data-testid="button-search"
            >
              <Search className="h-4 w-4 text-muted-foreground" />
            </Button>
          )}
          
          <Link href="/about" data-testid="link-about">
            <Button 
              variant="ghost" 
              size="sm"
              data-testid="button-about"
            >
              <Info className="h-4 w-4 text-muted-foreground" />
            </Button>
          </Link>
          
          <Link href="/benchmarks" data-testid="link-benchmarks">
            <Button 
              variant="ghost" 
              size="sm"
              data-testid="button-benchmarks"
            >
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </Button>
          </Link>
          
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild data-testid="button-user-menu">
                <Button variant="ghost" className="h-8 w-8 rounded-full p-0">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profileImageUrl || ''} />
                    <AvatarFallback className="bg-gradient-to-r from-primary to-accent text-white text-xs">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" data-testid="dropdown-user-menu">
                <DropdownMenuItem className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>{user?.firstName || user?.email || 'User'}</span>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="flex items-center space-x-2"
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button 
              onClick={handleLogin}
              className="flex items-center space-x-2 bg-primary text-primary-foreground px-3 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              data-testid="button-login"
            >
              <User className="h-4 w-4" />
              <span className="text-sm font-medium hidden sm:inline">Login</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
