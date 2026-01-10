import { useParts } from "@/hooks/use-parts";
import { PartCard } from "@/components/PartCard";
import { Navbar } from "@/components/Navbar";
import { Search, Loader2, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function Inventory() {
  const { data: parts, isLoading, error } = useParts();
  const [search, setSearch] = useState("");

  const filteredParts = parts?.filter(part => 
    part.title.toLowerCase().includes(search.toLowerCase()) || 
    part.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Navbar />

      <div className="bg-primary/5 border-b border-border py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-4">
            Parts Inventory
          </h1>
          <p className="text-muted-foreground mb-6">
            Browse our current selection of quality used auto parts
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="relative w-full max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                type="text"
                placeholder="Search parts..."
                className="pl-10 h-12"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="input-search-inventory"
              />
            </div>
            <span className="text-muted-foreground font-medium">
              {filteredParts?.length || 0} parts in stock
            </span>
          </div>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 py-8">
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
