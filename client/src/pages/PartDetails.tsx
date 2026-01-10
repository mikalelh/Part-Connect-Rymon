import { usePart } from "@/hooks/use-parts";
import { Navbar } from "@/components/Navbar";
import { Loader2, ArrowLeft, ShieldCheck, Truck, Tag } from "lucide-react";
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
          <p className="text-xl text-muted-foreground mb-8">Part not found or deleted.</p>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(part.price / 100);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 flex-grow">
        <Link href="/">
          <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to listings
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
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4 flex items-center gap-3 bg-card/50">
                <ShieldCheck className="w-8 h-8 text-primary" />
                <div>
                  <p className="font-semibold text-sm">Verified Seller</p>
                  <p className="text-xs text-muted-foreground">Identity checked</p>
                </div>
              </Card>
              <Card className="p-4 flex items-center gap-3 bg-card/50">
                <Truck className="w-8 h-8 text-primary" />
                <div>
                  <p className="font-semibold text-sm">Fast Shipping</p>
                  <p className="text-xs text-muted-foreground">Ships in 24h</p>
                </div>
              </Card>
            </div>
          </div>

          {/* Details Section */}
          <div className="space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant={part.condition === "new" ? "default" : "secondary"} className="text-sm px-3 py-1 capitalize">
                  {part.condition}
                </Badge>
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  ID: #{part.id}
                </span>
              </div>
              
              <h1 className="text-4xl font-display font-bold text-foreground leading-tight mb-2">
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

            <div className="pt-8 border-t border-border">
              <Button size="lg" className="w-full text-lg font-semibold h-14 shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1 transition-all">
                Contact Seller
              </Button>
              <p className="text-center text-xs text-muted-foreground mt-4">
                Secure transaction handled through TurboParts Marketplace
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
