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
import { Loader2, DollarSign, Upload, X, CheckCircle2 } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Please provide a detailed description (min 20 chars)"),
  price: z.coerce.number().min(1, "Price must be at least $1"),
  condition: z.enum(["new", "used", "refurbished"]),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  imageUrl: z.string().min(1, "Please upload an image"),
});

type FormValues = z.infer<typeof formSchema>;

export default function SellPart() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const createPart = useCreatePart();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      price: undefined,
      condition: "used",
      quantity: 1,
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

  const handleFileUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please upload an image file (JPG, PNG, etc.)",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 10MB",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      const response = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get upload URL");
      }

      const { uploadURL, objectPath } = await response.json();

      await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      const imageUrl = objectPath;
      setUploadedImageUrl(imageUrl);
      form.setValue("imageUrl", imageUrl);
      
      toast({
        title: "Image uploaded!",
        description: "Your image has been uploaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Could not upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  }, [form, toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  const removeImage = useCallback(() => {
    setUploadedImageUrl(null);
    form.setValue("imageUrl", "");
  }, [form]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  const onSubmit = (values: FormValues) => {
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
            <CardTitle className="text-3xl font-display font-bold">Add Part to Inventory</CardTitle>
            <CardDescription className="text-lg">
              Add a new part to Rymon Auto Sales inventory. Include clear photos and descriptions.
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
                        <Input 
                          placeholder="e.g. Garrett GT35 Turbocharger" 
                          className="h-12 text-lg" 
                          data-testid="input-title"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Include brand and model if possible.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                              data-testid="input-price"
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
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-base">Quantity</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="1"
                            placeholder="1" 
                            className="h-12 text-lg" 
                            data-testid="input-quantity"
                            {...field} 
                          />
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
                            <SelectTrigger className="h-12 text-lg" data-testid="select-condition">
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
                  render={() => (
                    <FormItem>
                      <FormLabel className="font-semibold text-base">Part Photo</FormLabel>
                      <FormControl>
                        <div className="space-y-4">
                          {!uploadedImageUrl ? (
                            <div
                              onDrop={handleDrop}
                              onDragOver={handleDragOver}
                              onDragLeave={handleDragLeave}
                              className={`
                                relative border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer
                                ${dragActive 
                                  ? "border-primary bg-primary/5" 
                                  : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
                                }
                                ${isUploading ? "pointer-events-none opacity-50" : ""}
                              `}
                              data-testid="dropzone-image"
                            >
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileInput}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                disabled={isUploading}
                                data-testid="input-image-file"
                              />
                              {isUploading ? (
                                <div className="flex flex-col items-center gap-3">
                                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                  <p className="text-muted-foreground">Uploading image...</p>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center gap-3">
                                  <Upload className="h-12 w-12 text-muted-foreground" />
                                  <div>
                                    <p className="text-lg font-medium">Drop your photo here</p>
                                    <p className="text-muted-foreground">or click to browse</p>
                                  </div>
                                  <p className="text-sm text-muted-foreground">JPG, PNG up to 10MB</p>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="relative rounded-lg overflow-hidden border border-border">
                              <img 
                                src={uploadedImageUrl} 
                                alt="Uploaded part" 
                                className="w-full h-64 object-cover"
                              />
                              <div className="absolute top-2 right-2 flex gap-2">
                                <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Uploaded
                                </div>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="destructive"
                                  className="h-8 w-8"
                                  onClick={removeImage}
                                  data-testid="button-remove-image"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </FormControl>
                      <FormDescription>Take a clear photo of your part from a good angle.</FormDescription>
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
                          data-testid="input-description"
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
                    disabled={createPart.isPending || isUploading}
                    data-testid="button-submit-part"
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
