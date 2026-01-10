import { useParts } from "@/hooks/use-parts";
import { PartCard } from "@/components/PartCard";
import { Navbar } from "@/components/Navbar";
import { Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { motion } from "framer-motion";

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
      <div className="relative overflow-hidden bg-slate-900 py-24 sm:py-32">
        {/* Abstract background pattern */}
        <div className="absolute inset-0 z-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>
        </div>
        
        {/* Hero Image Overlay */}
        <div className="absolute inset-0 z-0">
          {/* Unsplash: Dark modern car aesthetic */}
          <img 
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=2000&auto=format&fit=crop"
            alt="Hero Background"
            className="w-full h-full object-cover opacity-20 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-slate-900/80 to-slate-900/90" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl font-display font-bold tracking-tight text-white sm:text-6xl mb-6 drop-shadow-lg"
          >
            Performance Parts <span className="text-primary">Marketplace</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-lg leading-8 text-gray-300 max-w-2xl mx-auto"
          >
            The premium destination for buying and selling high-performance automotive components. Find exactly what your build needs.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-10 flex justify-center max-w-md mx-auto"
          >
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                type="text"
                placeholder="Search for parts (e.g., 'Turbocharger', 'Brake Kit')..."
                className="pl-10 h-14 rounded-xl text-lg bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:bg-white/20 transition-all backdrop-blur-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-display font-bold text-foreground">
            Latest Listings
          </h2>
          <span className="text-muted-foreground font-medium">
            {filteredParts?.length || 0} results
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
            <p className="text-muted-foreground mt-2">Try adjusting your search terms.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredParts?.map((part) => (
              <PartCard key={part.id} part={part} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-muted border-t border-border mt-auto py-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="font-display font-bold text-foreground text-lg mb-2">TurboParts</p>
          <p className="text-sm">© {new Date().getFullYear()} TurboParts Marketplace. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
