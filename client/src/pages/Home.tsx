import { useParts } from "@/hooks/use-parts";
import { PartCard } from "@/components/PartCard";
import { Navbar } from "@/components/Navbar";
import { Search, Loader2, Phone, MapPin, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { motion } from "framer-motion";
import logoUrl from "@assets/Screenshot_2026-01-10_at_2.18.12_PM_1768072695175.png";

export default function Home() {
  const { data: parts, isLoading, error } = useParts();
  const [search, setSearch] = useState("");

  const filteredParts = parts?.filter(part => 
    part.title.toLowerCase().includes(search.toLowerCase()) || 
    part.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Navbar />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-slate-900 py-20 sm:py-28">
        <div className="absolute inset-0 z-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>
        </div>
        
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=2000&auto=format&fit=crop"
            alt="Hero Background"
            className="w-full h-full object-cover opacity-20 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-slate-900/80 to-slate-900/90" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-6"
          >
            <img src={logoUrl} alt="Rymon Auto Sales" className="h-24 w-auto drop-shadow-2xl" />
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl font-display font-bold tracking-tight text-white sm:text-5xl mb-4 drop-shadow-lg"
          >
            Rymon <span className="text-primary">Auto Sales</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-2 text-lg leading-8 text-gray-300 max-w-2xl mx-auto"
          >
            Quality Used Auto Parts in Rodney, Ontario
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button 
              size="lg" 
              className="text-lg font-semibold h-14 px-8 shadow-lg"
              asChild
              data-testid="button-call-now"
            >
              <a href="tel:519-694-9773">
                <Phone className="w-5 h-5 mr-2" />
                Call Now: 519-694-9773
              </a>
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg font-semibold h-14 px-8 bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm"
              asChild
              data-testid="button-directions"
            >
              <a href="https://maps.google.com/?q=22446+Pioneer+Unit+A+Rodney+ON+N0L+2C0" target="_blank" rel="noopener noreferrer">
                <MapPin className="w-5 h-5 mr-2" />
                Get Directions
              </a>
            </Button>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-10 flex justify-center max-w-md mx-auto"
          >
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-white" />
              </div>
              <Input
                type="text"
                placeholder="Search our inventory..."
                className="pl-10 h-14 rounded-xl text-lg bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:bg-white/20 transition-all backdrop-blur-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="input-search"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <main id="inventory" className="flex-grow container mx-auto px-4 py-16 scroll-mt-20">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <h2 className="text-3xl font-display font-bold text-foreground">
            Available Parts
          </h2>
          <span className="text-muted-foreground font-medium">
            {filteredParts?.length || 0} parts in stock
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <h3 className="text-xl font-bold text-destructive">Something went wrong</h3>
            <p className="text-muted-foreground mt-2">Could not load parts. Please try again later.</p>
          </div>
        ) : filteredParts?.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
            <h3 className="text-xl font-bold text-foreground">No parts found</h3>
            <p className="text-muted-foreground mt-2">Try adjusting your search or call us for specific parts.</p>
            <Button className="mt-4" asChild>
              <a href="tel:519-694-9773">
                <Phone className="w-4 h-4 mr-2" />
                Call 519-694-9773
              </a>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredParts?.map((part) => (
              <PartCard key={part.id} part={part} />
            ))}
          </div>
        )}
      </main>

      {/* Contact Section */}
      <section className="bg-primary text-primary-foreground py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center md:text-left">
            <div className="flex flex-col items-center md:items-start gap-3">
              <Phone className="w-8 h-8" />
              <h3 className="text-xl font-display font-bold">Call Us</h3>
              <a href="tel:519-694-9773" className="text-lg hover:underline" data-testid="link-footer-phone">
                519-694-9773
              </a>
            </div>
            <div className="flex flex-col items-center md:items-start gap-3">
              <MapPin className="w-8 h-8" />
              <h3 className="text-xl font-display font-bold">Visit Us</h3>
              <a 
                href="https://maps.google.com/?q=22446+Pioneer+Unit+A+Rodney+ON+N0L+2C0" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-lg hover:underline"
                data-testid="link-footer-address"
              >
                22446 Pioneer Unit A<br />
                Rodney, ON N0L 2C0
              </a>
            </div>
            <div className="flex flex-col items-center md:items-start gap-3">
              <Clock className="w-8 h-8" />
              <h3 className="text-xl font-display font-bold">Hours</h3>
              <p className="text-lg">
                Call for availability
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted border-t border-border mt-auto py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="font-display font-bold text-foreground text-lg mb-2">Rymon Auto Sales</p>
          <p className="text-sm">Quality Used Auto Parts - Rodney, Ontario</p>
          <p className="text-sm mt-2">© {new Date().getFullYear()} Rymon Auto Sales. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
