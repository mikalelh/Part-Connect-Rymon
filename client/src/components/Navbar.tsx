import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useAdmin } from "@/hooks/use-admin";
import { User, LogOut, PlusCircle, Phone } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import logoUrl from "@assets/Screenshot_2026-01-10_at_2.18.12_PM_1768072695175.png";

export function Navbar() {
  const { user, logout } = useAuth();
  const { isAdmin } = useAdmin();

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group" data-testid="link-home">
          <img src={logoUrl} alt="Rymon Auto Sales" className="h-10 w-auto" />
          <div className="hidden sm:block">
            <span className="font-display font-bold text-xl tracking-tight text-foreground">
              Rymon <span className="text-primary">Auto Sales</span>
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <a 
            href="tel:519-694-9773" 
            className="hidden md:flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            data-testid="link-phone"
          >
            <Phone className="w-4 h-4" />
            519-694-9773
          </a>
          
          <a 
            href="/#inventory" 
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden lg:block"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById('inventory');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              } else {
                window.location.href = '/#inventory';
              }
            }}
          >
            Inventory
          </a>
          
          {user ? (
            <div className="flex items-center gap-2 sm:gap-4">
              {isAdmin && (
                <Link href="/sell">
                  <Button className="gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all" data-testid="button-add-part">
                    <PlusCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">Add Part</span>
                  </Button>
                </Link>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-user-menu">
                    {user.profileImageUrl ? (
                      <img
                        src={user.profileImageUrl}
                        alt={user.firstName || "User"}
                        className="w-8 h-8 rounded-full border border-border"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold">
                        {user.firstName?.[0] || <User className="w-4 h-4" />}
                      </div>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem className="text-destructive cursor-pointer" onClick={() => logout()}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Button asChild variant="default" className="font-semibold shadow-md" data-testid="button-login">
              <a href="/api/login">Login</a>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
