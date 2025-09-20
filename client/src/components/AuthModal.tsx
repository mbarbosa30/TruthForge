import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, User, Code } from "lucide-react";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AuthModal({ open, onClose }: AuthModalProps) {
  const handleLoginWithReplit = () => {
    window.location.href = '/api/login';
  };

  const handleContinueAsGuest = () => {
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-md"
        data-testid="auth-modal"
      >
        <Card className="border-0 shadow-none">
          <CardContent className="p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="text-white text-2xl h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-modal-title">
                Join TruthForge
              </h2>
              <p className="text-muted-foreground" data-testid="text-modal-subtitle">
                Access full AI debates, metrics, and community insights
              </p>
            </div>

            <div className="space-y-4">
              <Button 
                onClick={handleLoginWithReplit}
                className="w-full bg-primary text-primary-foreground py-3 px-6 rounded-lg font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center"
                data-testid="button-login-replit"
              >
                <Code className="mr-2 h-4 w-4" />
                Continue with Replit
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or continue as guest</span>
                </div>
              </div>

              <Button 
                onClick={handleContinueAsGuest}
                variant="secondary"
                className="w-full py-3 px-6 rounded-lg font-semibold"
                data-testid="button-continue-guest"
              >
                Continue as Guest
              </Button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-xs text-muted-foreground">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
