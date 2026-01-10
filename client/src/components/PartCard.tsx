import { Link } from "wouter";
import { type Part } from "@shared/schema";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Package } from "lucide-react";

interface PartCardProps {
  part: Part;
}

export function PartCard({ part }: PartCardProps) {
  // Format price from cents to dollars
  const formattedPrice = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(part.price / 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link href={`/part/${part.id}`}>
        <div className="group cursor-pointer h-full">
          <Card className="h-full overflow-hidden border-border/50 bg-card hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5">
            <div className="aspect-[4/3] overflow-hidden relative bg-muted">
              <img
                src={part.imageUrl}
                alt={part.title}
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  e.currentTarget.src = "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&auto=format&fit=crop&q=60"; // Fallback mechanic image
                }}
              />
              <div className="absolute top-3 right-3 flex gap-2">
                <Badge 
                  variant="outline"
                  className="shadow-sm backdrop-blur-md bg-background/80"
                >
                  <Package className="w-3 h-3 mr-1" />
                  {part.quantity ?? 1} in stock
                </Badge>
                <Badge 
                  variant={part.condition === "new" ? "default" : "secondary"}
                  className="capitalize shadow-sm backdrop-blur-md bg-opacity-90"
                >
                  {part.condition}
                </Badge>
              </div>
            </div>
            
            <CardContent className="p-5">
              <h3 className="font-display text-lg font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                {part.title}
              </h3>
              <p className="text-muted-foreground text-sm mt-2 line-clamp-2 h-10">
                {part.description}
              </p>
            </CardContent>
            
            <CardFooter className="p-5 pt-0 flex justify-between items-center border-t border-border/30 mt-auto bg-muted/20">
              <div className="pt-4">
                <p className="text-2xl font-bold text-foreground font-display tracking-tight">
                  {formattedPrice}
                </p>
              </div>
              <div className="pt-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">
                View Details
              </div>
            </CardFooter>
          </Card>
        </div>
      </Link>
    </motion.div>
  );
}
