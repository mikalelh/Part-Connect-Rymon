import { useCreatePart } from "@/hooks/use-parts";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, DollarSign, Image as ImageIcon } from "lucide-react";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

// Frontend validation schema
// We convert price to string for input handling, then parse to cents for API
const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Please provide a detailed description (min 20 chars)"),
  price: z.coerce.number().min(1, "Price must be at least $1"),
  condition: z.enum(["new", "used", "refurbished"]),
  imageUrl: z.string().url("Please enter a valid image URL"),
});

type FormValues = z.infer<typeof formSchema>;

export default function SellPart() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const createPart = useCreatePart();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      price: undefined,
      condition: "used",
      imageUrl: "",
    },
  });

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/");
      toast({
        title: "Unauthorized",
        description: "You must be logged in to sell parts.",
        variant: "destructive",
      });
    }
  }, [user, authLoading, setLocation, toast]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  const onSubmit = (values: FormValues) => {
    // Convert dollars to cents
    const priceInCents = Math.round(values.price * 100);

    createPart.mutate(
      {
        ...values,
        price: priceInCents,
      },
      {
        onSuccess: () => {
          toast({
            title: "Success!",
            description: "Your part has been listed for sale.",
          });
          setLocation("/");
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: error.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col bg-slate-50/50 dark:bg-slate-950/50">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12 flex-grow max-w-2xl">
        <Card className="border-border shadow-xl">
          <CardHeader className="space-y-2 border-b border-border/50 pb-6">
            <CardTitle className="text-3xl font-display font-bold">Sell a Part</CardTitle>
            <CardDescription className="text-lg">
              List your car part on the marketplace. Be descriptive to sell faster.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-base">Part Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Garrett GT35 Turbocharger" className="h-12 text-lg" {...field} />
                      </FormControl>
                      <FormDescription>Include brand and model if possible.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-base">Price ($)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                            <Input 
                              type="number" 
                              placeholder="0.00" 
                              className="pl-10 h-12 text-lg font-mono" 
                              {...field} 
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="condition"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-base">Condition</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12 text-lg">
                              <SelectValue placeholder="Select condition" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="new">Brand New</SelectItem>
                            <SelectItem value="used">Used</SelectItem>
                            <SelectItem value="refurbished">Refurbished</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-base">Image URL</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <ImageIcon className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                          <Input 
                            placeholder="https://..." 
                            className="pl-10 h-12" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormDescription>Provide a direct link to a high-quality image.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-base">Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe the condition, compatibility, and any defects..." 
                          className="min-h-[150px] text-base resize-none" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4">
                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                    disabled={createPart.isPending}
                  >
                    {createPart.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Listing Part...
                      </>
                    ) : (
                      "List Part for Sale"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
