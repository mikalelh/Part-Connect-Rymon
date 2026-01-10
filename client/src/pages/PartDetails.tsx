import { usePart } from "@/hooks/use-parts";
import { Navbar } from "@/components/Navbar";
import { Loader2, ArrowLeft, Phone, MapPin, Tag, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link, useRoute } from "wouter";

export default function PartDetails() {
  const [match, params] = useRoute("/part/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  const { data: part, isLoading, error } = usePart(id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error || !part) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
          <h1 className="text-4xl font-display font-bold text-foreground mb-4">404</h1>
          <p className="text-xl text-muted-foreground mb-8">Part not found or no longer available.</p>
          <Link href="/">
            <Button data-testid="button-return-home">Return to Inventory</Button>
          </Link>
        </div>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(part.price / 100);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 flex-grow">
        <Link href="/">
          <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent hover:text-primary transition-colors" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to inventory
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Section */}
          <div className="space-y-4">
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-muted shadow-lg border border-border">
              <img
                src={part.imageUrl}
                alt={part.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&auto=format&fit=crop&q=60";
                }}
              />
            </div>
          </div>

          {/* Details Section */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <Badge variant={part.condition === "new" ? "default" : "secondary"} className="text-sm px-3 py-1 capitalize">
                  {part.condition}
                </Badge>
                <Badge variant="outline" className="text-sm px-3 py-1">
                  <Package className="w-3 h-3 mr-1" />
                  {part.quantity ?? 1} in stock
                </Badge>
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  Part #{part.id}
                </span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground leading-tight mb-2">
                {part.title}
              </h1>
              <p className="text-3xl font-bold text-primary mb-6">
                {formattedPrice}
              </p>
            </div>

            <div className="prose prose-slate dark:prose-invert max-w-none">
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {part.description}
              </p>
            </div>

            {/* Contact Card */}
            <Card className="p-6 bg-primary/5 border-primary/20">
              <h3 className="text-lg font-display font-bold mb-4">Interested in this part?</h3>
              <p className="text-muted-foreground mb-6">
                Give us a call or visit our shop to check it out in person. We're happy to answer any questions!
              </p>
              
              <div className="space-y-3">
                <Button 
                  size="lg" 
                  className="w-full text-lg font-semibold h-14 shadow-lg shadow-primary/25"
                  asChild
                  data-testid="button-call-seller"
                >
                  <a href="tel:519-694-9773">
                    <Phone className="w-5 h-5 mr-2" />
                    Call 519-694-9773
                  </a>
                </Button>
                
                <Button 
                  size="lg" 
                  variant="outline"
                  className="w-full text-lg font-semibold h-14"
                  asChild
                  data-testid="button-get-directions"
                >
                  <a href="https://maps.google.com/?q=22446+Pioneer+Unit+A+Rodney+ON+N0L+2C0" target="_blank" rel="noopener noreferrer">
                    <MapPin className="w-5 h-5 mr-2" />
                    Get Directions
                  </a>
                </Button>
              </div>
              
              <p className="text-center text-sm text-muted-foreground mt-4">
                22446 Pioneer Unit A, Rodney, ON N0L 2C0
              </p>
            </Card>
          </div>
        </div>
      </main>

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
