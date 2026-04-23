import { Link } from "wouter";
import { Moon, Sun, Scissors } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { theme, setTheme } = useTheme();

  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-primary">
          <Scissors className="h-6 w-6" />
          <span className="font-serif font-bold text-xl tracking-tight">Campus Parlour</span>
        </Link>
        
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <a href="/#about" className="hover:text-primary transition-colors">About</a>
          <a href="/#services" className="hover:text-primary transition-colors">Services</a>
          <a href="/#testimonials" className="hover:text-primary transition-colors">Reviews</a>
          <a href="/#booking" className="hover:text-primary transition-colors">Book Now</a>
          <Link href="/admin" className="hover:text-primary transition-colors text-muted-foreground">Admin</Link>
        </nav>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
          <Button asChild className="hidden md:inline-flex bg-primary text-primary-foreground hover:bg-primary/90">
            <a href="/#booking">Book Appointment</a>
          </Button>
        </div>
      </div>
    </header>
  );
}
