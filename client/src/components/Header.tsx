import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Search, BarChart3, User, LogOut, Info, Menu, HelpCircle, Home, Lightbulb } from "lucide-react";
import { Link, useLocation } from "wouter";

interface HeaderProps {
  onToggleAuth?: () => void;
  onOpenSearch?: () => void;
}

const navigationItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/about", label: "About", icon: Info },
  { href: "/vision", label: "Vision", icon: Lightbulb },
  { href: "/benchmarks", label: "Benchmarks", icon: BarChart3 },
  { href: "/faqs", label: "FAQs", icon: HelpCircle },
];

export default function Header({ onToggleAuth, onOpenSearch }: HeaderProps) {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const isActive = (href: string) => {
    if (href === "/") {
      return location === "/" || location === "";
    }
    return location.startsWith(href);
  };

  return (
    <header 
      className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      data-testid="header"
    >
      <div className="container mx-auto flex h-14 max-w-screen-2xl items-center px-4">
        {/* Logo */}
        <Link href="/">
          <div className="mr-6 flex items-center space-x-2" data-testid="logo">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Search className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="hidden font-semibold text-foreground sm:inline-block">
              TruthForge
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 flex-1">
          {navigationItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <Button
                variant={isActive(href) ? "secondary" : "ghost"}
                size="sm"
                className="h-9 px-3"
                data-testid={`nav-${label.toLowerCase()}`}
              >
                <Icon className="mr-2 h-4 w-4" />
                <span className="hidden lg:inline">{label}</span>
              </Button>
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center space-x-2">
          {onOpenSearch && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={onOpenSearch}
              data-testid="button-search"
            >
              <Search className="h-4 w-4" />
            </Button>
          )}
          
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild data-testid="button-user-menu">
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profileImageUrl || ''} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56" data-testid="dropdown-user-menu">
                <DropdownMenuItem className="flex items-center">
                  <User className="mr-2 h-4 w-4" />
                  <span>{user?.firstName || user?.email || 'User'}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  data-testid="button-logout"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button 
              onClick={handleLogin}
              size="sm"
              data-testid="button-login"
            >
              <User className="mr-2 h-4 w-4" />
              <span>Login</span>
            </Button>
          )}
        </div>

        {/* Mobile Menu */}
        <div className="flex md:hidden items-center space-x-2 ml-auto">
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild data-testid="button-user-menu-mobile">
                <Button variant="ghost" className="h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profileImageUrl || ''} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>{user?.firstName || user?.email || 'User'}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button 
              onClick={handleLogin}
              size="sm"
              variant="outline"
              data-testid="button-login-mobile"
            >
              <User className="h-4 w-4" />
            </Button>
          )}

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" data-testid="button-mobile-menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <div className="mt-6">
                <div className="flex items-center space-x-2 mb-6">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                    <Search className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <span className="font-semibold text-foreground">TruthForge</span>
                </div>
                
                <nav className="flex flex-col space-y-2">
                  {navigationItems.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href}>
                      <Button
                        variant={isActive(href) ? "secondary" : "ghost"}
                        className="w-full justify-start h-10"
                        onClick={() => setMobileMenuOpen(false)}
                        data-testid={`mobile-nav-${label.toLowerCase()}`}
                      >
                        <Icon className="mr-3 h-4 w-4" />
                        {label}
                      </Button>
                    </Link>
                  ))}
                  
                  {onOpenSearch && (
                    <Button
                      variant="ghost"
                      className="w-full justify-start h-10"
                      onClick={() => {
                        onOpenSearch();
                        setMobileMenuOpen(false);
                      }}
                      data-testid="mobile-search"
                    >
                      <Search className="mr-3 h-4 w-4" />
                      Search
                    </Button>
                  )}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}