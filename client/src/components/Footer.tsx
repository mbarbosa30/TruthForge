import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Moon, Sun, Monitor, HelpCircle } from "lucide-react";
import { Link } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";

export default function Footer() {
  const { theme, setTheme } = useTheme();

  const themeOptions = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
  ] as const;

  const currentThemeOption = themeOptions.find(option => option.value === theme) || themeOptions[2];

  return (
    <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60" data-testid="footer">
      <div className="container mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4">
        {/* Left side - Built by */}
        <div className="text-sm text-muted-foreground">
          Built by{" "}
          <a 
            href="https://x.com/mbarrbosa" 
            target="_blank" 
            rel="noopener noreferrer"
            className="font-medium text-foreground hover:text-primary transition-colors"
            aria-label="Open Marco Barbosa on X (opens in new tab)"
            data-testid="author-link"
          >
            Marco Barbosa
          </a>
        </div>

        {/* Right side - Links and Theme Toggle */}
        <div className="flex items-center space-x-4">
          {/* FAQs Link */}
          <Link href="/faqs">
            <Button 
              variant="ghost" 
              size="sm"
              className="h-8 px-2"
              data-testid="footer-faqs-link"
            >
              <HelpCircle className="h-4 w-4 mr-2" />
              <span className="text-sm">FAQs</span>
            </Button>
          </Link>

          {/* Theme Toggle */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 w-8 p-0"
                data-testid="theme-toggle"
              >
                <currentThemeOption.icon className="h-4 w-4" />
                <span className="sr-only">Toggle theme</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              {themeOptions.map(({ value, icon: Icon, label }) => (
                <DropdownMenuItem
                  key={value}
                  onClick={() => setTheme(value)}
                  className={theme === value ? "bg-accent" : ""}
                  data-testid={`theme-${value}`}
                >
                  <Icon className="mr-2 h-4 w-4" />
                  <span>{label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </footer>
  );
}