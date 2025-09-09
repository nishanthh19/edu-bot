import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Lightbulb, Home, BookOpen, GraduationCap, Settings } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Navigation() {
  const [location] = useLocation();
  const { user } = useAuth();

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" data-testid="link-home">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                  <Lightbulb className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold text-primary">EduBot</span>
              </div>
            </Link>
            
            <div className="hidden md:flex space-x-6">
              <Link href="/" data-testid="link-landing">
                <Button 
                  variant="ghost" 
                  className={`hover-elevate ${isActive("/") ? "text-primary" : "text-foreground"}`}
                >
                  <Home className="w-4 h-4 mr-2" />
                  Home
                </Button>
              </Link>
              <Link href="/dashboard" data-testid="link-dashboard">
                <Button 
                  variant="ghost" 
                  className={`hover-elevate ${isActive("/dashboard") ? "text-primary" : "text-foreground"}`}
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
              <Link href="/learning" data-testid="link-learning">
                <Button 
                  variant="ghost" 
                  className={`hover-elevate ${isActive("/learning") ? "text-primary" : "text-foreground"}`}
                >
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Learn
                </Button>
              </Link>
              {user?.role === "admin" || user?.role === "teacher" ? (
                <Link href="/admin" data-testid="link-admin">
                  <Button 
                    variant="ghost" 
                    className={`hover-elevate ${isActive("/admin") ? "text-primary" : "text-foreground"}`}
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Admin
                  </Button>
                </Link>
              ) : null}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="hover-elevate" data-testid="button-settings">
              <Settings className="w-5 h-5" />
            </Button>
            <Avatar data-testid="avatar-user">
              <AvatarFallback className="bg-gradient-to-br from-chart-2 to-chart-3 text-white font-semibold">
                {user ? `${user.firstName[0]}${user.lastName[0]}` : "U"}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </nav>
  );
}
