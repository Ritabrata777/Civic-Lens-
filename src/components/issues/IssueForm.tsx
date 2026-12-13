"use client";

import { useActionState, useEffect, useState, useRef, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { createIssueAction, type FormState } from "@/server/actions";
import { detectTrafficViolationAction } from "@/server/traffic-actions";
import { issueCategories } from "@/lib/types";
import { Loader2, LocateFixed, UploadCloud } from "lucide-react";
import { Checkbox } from "../ui/checkbox";
import { AuthModal } from "@/components/auth/AuthModal";

const issueSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long"),
  description: z.string().min(20, "Description must be at least 20 characters long"),
  category: z.enum(issueCategories),
  otherCategory: z.string().optional(),
  location: z.string().min(5, "Location is required"),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits"),
  image: z.any().optional(),
  isUrgent: z.boolean().optional(),
}).refine(data => {
  if (data.category === 'Other') {
    return data.otherCategory && data.otherCategory.length > 3;
  }
  return true;
}, {
  message: "Please specify the category",
  path: ["otherCategory"],
});

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full md:w-auto h-12 px-10 text-md rounded-full bg-primary border-0 hover:shadow-ambient hover:opacity-90 transition-all font-headline text-white font-bold tracking-wide ">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Submit Issue
    </Button>
  );
}

interface IssueFormProps {
  isLoggedIn?: boolean;
}

const inputClasses = "bg-card border border-input rounded-md min-h-12 px-4 text-foreground focus-visible:ring-2 focus-visible:ring-ring placeholder:text-muted-foreground";
const labelClasses = "text-foreground font-medium text-sm inline-block";

export function IssueForm({ isLoggedIn = false }: IssueFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLocating, setIsLocating] = useState(false);
  const [isAnalyzingTraffic, setIsAnalyzingTraffic] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [trafficDetails, setTrafficDetails] = useState<{ plate?: string; types?: string[] }>({});

  const form = useForm<z.infer<typeof issueSchema>>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "Other",
      otherCategory: "",
      location: "",
      pincode: "",
      isUrgent: false,
    },
  });

  const [formState, action] = useActionState<FormState, FormData>(createIssueAction, {
    message: "",
    success: false,
  });

  useEffect(() => {
    if (formState.success) {
      toast({
        title: "Success!",
        description: formState.message || "Issue submitted successfully.",
      });
      router.push('/');
    } else if (formState.message && !formState.success && formState.message.length > 0) {
      toast({
        title: "Error",
        description: formState.message,
        variant: "destructive",
      });
    }
  }, [formState, toast, router]);

  const watchedCategory = form.watch("category");
  const isDomesticIssue = watchedCategory === 'Domestic Utilities';

  const handleGetLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      toast({ title: "Error", description: "Geolocation is not supported by your browser", variant: "destructive" });
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCoordinates({ lat: latitude, lng: longitude });
        try {
          const apiKey = process.env.NEXT_PUBLIC_MAPTILER_API_KEY;
          if (apiKey) {
            const res = await fetch(`https://api.maptiler.com/geocoding/${longitude},${latitude}.json?key=${apiKey}`);
            if (res.ok) {
              const data = await res.json();
              if (data.features && data.features.length > 0) {
                form.setValue("location", data.features[0].place_name);
                toast({ title: "Location Found", description: "Address retrieved successfully." });
                setIsLocating(false);
                return;
              }
            }
          }
          form.setValue("location", `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          toast({ title: "Location Found", description: "Coordinates set (Address lookup failed)." });
        } catch {
          form.setValue("location", `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          toast({ title: "Location Found", description: "Coordinates set (Address lookup failed)." });
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        toast({ title: "Error", description: "Unable to retrieve your location", variant: "destructive" });
        setIsLocating(false);
      }
    );
  };

  const [isPending, startTransition] = useTransition();

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setShowAuthModal(true);
      return;
    }
    const formData = new FormData(e.currentTarget);
    form.handleSubmit(() => {
      startTransition(() => {
        action(formData);
      });
    })(e);
  };

  return (
    <Form {...form}>
      <form aria-busy={isPending || isAnalyzingTraffic} ref={formRef} onSubmit={handleFormSubmit} className="space-y-5 sm:space-y-6 relative">
        <input type="hidden" name="lat" value={coordinates?.lat ?? ''} />
        <input type="hidden" name="lng" value={coordinates?.lng ?? ''} />
        <input type="hidden" name="licensePlate" value={trafficDetails.plate ?? ''} />
        <input type="hidden" name="violationType" value={trafficDetails.types?.join(', ') ?? ''} />

        <AuthModal isOpen={showAuthModal} onOpenChange={setShowAuthModal} />

        <h2 className="report-divider">01 &nbsp; What happened?</h2>
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClasses}>Issue title</FormLabel>
              <FormControl>
                <Input className={inputClasses} placeholder={isDomesticIssue ? "e.g., LPG cylinder not being supplied in Green Residency" : "e.g., Large pothole on Elm Street"} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClasses}>Description</FormLabel>
              <FormControl>
                <Textarea className={`min-h-32 py-4 resize-none ${inputClasses}`} placeholder={isDomesticIssue ? "Describe the water, LPG gas, or electricity problem. Add the housing complex or flat name, number of families affected, and how long the disruption has been happening." : "Provide details about the issue, its impact, and how long it's been there."} {...field} rows={5} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {isDomesticIssue && (
          <div className="rounded-[16px] border border-secondary/30 bg-secondary/10 px-6 py-4 text-sm text-foreground font-body shadow-[0_0_20px_rgba(147,51,234,0.1)]">
            Use this category for residential utility problems like water shortage, LPG gas supply issues, electricity outage, meter failure, or blocked utility access in apartments, housing complexes, and flats.
          </div>
        )}

        <h2 className="report-divider">02 &nbsp; Category and location</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem className="relative">
                <FormLabel className={labelClasses}>Category</FormLabel>
                <input type="hidden" name="category" value={field.value} />
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className={inputClasses}>
                      <SelectValue placeholder="Select an issue category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-popover border border-outline-variant/20 rounded-[12px] backdrop-blur-2xl">
                    {issueCategories.map(cat => (
                      <SelectItem key={cat} value={cat} className="focus:bg-primary/20 focus:text-primary transition-colors cursor-pointer">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {watchedCategory === 'Other' && (
            <FormField
              control={form.control}
              name="otherCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={labelClasses}>Please Specify</FormLabel>
                  <FormControl>
                    <Input className={inputClasses} placeholder="e.g., Broken park bench" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClasses}>Location</FormLabel>
                <div className="flex items-center gap-2">
                  <FormControl>
                    <Input className={inputClasses} placeholder="e.g., 123 Main St, Anytown" {...field} />
                  </FormControl>
                  <Button type="button" variant="outline" className="h-12 w-12 shrink-0 rounded-full border border-outline-variant/30 bg-card hover:bg-primary/20 hover:text-primary hover:border-primary/50 transition-all shadow-sm flex items-center justify-center p-0" onClick={handleGetLocation} disabled={isLocating}>
                    {isLocating ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <LocateFixed className="h-5 w-5 text-muted-foreground" />}
                    <span className="sr-only">Get current location</span>
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="pincode"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClasses}>PIN code</FormLabel>
                <FormControl>
                  <Input className={inputClasses} placeholder="e.g., 700107" inputMode="numeric" maxLength={6} {...field} onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 6))} />
                </FormControl>
                <FormDescription className="text-xs text-outline opacity-60 font-body ml-2 mt-1">Use the 6-digit postal code.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <h2 className="report-divider">03 &nbsp; Evidence and submission</h2>
        <FormField
          control={form.control}
          name="image"
          render={({ field: { onChange, onBlur, name } }) => (
            <FormItem>
              <FormLabel className={labelClasses}>Photo or video</FormLabel>
              <div className="mt-2 w-full relative group cursor-pointer">
                 <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 rounded-[20px] transition-colors pointer-events-none"></div>
                 <div className="border-2 border-dashed border-primary/30 rounded-[20px] hover:border-primary/60 transition-colors bg-card p-5 sm:p-8 flex flex-col items-center justify-center text-center group-hover:shadow-[0_0_30px_rgba(79,70,229,0.1)_inset]">
                    <UploadCloud className="h-10 w-10 text-primary/70 mb-3 group-hover:scale-110 group-hover:text-primary transition-all duration-300" />
                    <p className="text-sm font-headline text-muted-foreground font-semibold">Click to upload or drag & drop</p>
                    <p className="text-xs text-muted-foreground/50 mt-1">Images or videos up to 10MB</p>
                    <FormControl>
                      <Input type="file" accept="image/*,video/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={async (e) => {
                        const file = e.target.files?.[0];
                        onChange(file ?? undefined);
                        if (file && form.getValues('category') === 'Traffic Violation') {
                          setIsAnalyzingTraffic(true);
                          toast({ title: "AI Scanning...", description: "Checking for violations and license plate..." });
                          const formData = new FormData();
                          formData.append('image', file);
                          try {
                            const result = await detectTrafficViolationAction(formData);
                            if (result.success && result.data) {
                              const { license_plate, violations, violation_detected } = result.data;
                              if (violation_detected) {
                                toast({ title: "Violation Detected!", description: `Found: ${violations.map(v => v.type).join(', ')}` });
                                if (license_plate) {
                                  setTrafficDetails({ plate: license_plate, types: violations.map(v => v.type) });
                                  form.setValue('title', `Traffic Violation: ${license_plate}`);
                                  form.setValue('description', `Detected ${violations.length} violation(s).\nLicense Plate: ${license_plate}\nType: ${violations.map(v => v.type).join(', ')}`);
                                  toast({ title: "Auto-Filled", description: "Details added to form." });
                                } else {
                                  setTrafficDetails({ types: violations.map(v => v.type) });
                                  form.setValue('description', `Detected violation: ${violations.map(v => v.type).join(', ')}. Plate not clearly visible.`);
                                }
                              } else {
                                toast({ title: "Clean", description: "AI did not find a helmet violation.", variant: "destructive" });
                              }
                            }
                          } catch (err) {
                            console.error(err);
                          } finally {
                            setIsAnalyzingTraffic(false);
                          }
                        }
                      }} onBlur={onBlur} name={name} />
                    </FormControl>
                 </div>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isUrgent"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center space-x-4 space-y-0 rounded-[20px] border border-outline-variant/15 bg-card p-5 shadow-sm hover:border-tertiary/40 hover:bg-tertiary/5 transition-all group md:max-w-sm">
              <FormControl>
                <Checkbox checked={field.value} onCheckedChange={field.onChange} name={field.name} className="h-6 w-6 rounded-md border-2 border-outline-variant/50 data-[state=checked]:bg-tertiary data-[state=checked]:border-tertiary data-[state=checked]:shadow-[0_0_15px_rgba(219,39,119,0.8)] transition-all" />
              </FormControl>
              <div className="space-y-1 leading-none pt-0.5 mt-0">
                <FormLabel className="text-foreground font-headline uppercase tracking-widest text-[13px] font-bold group-hover:text-tertiary transition-colors cursor-pointer">
                  Mark as Urgent
                </FormLabel>
                <FormDescription className="text-muted-foreground/70 font-body text-xs mt-1">
                  Check if an immediate safety hazard.
                </FormDescription>
              </div>
            </FormItem>
          )}
        />

        <div className="flex justify-end pt-6 sm:pt-8 border-t border-outline-variant/10">
          {isAnalyzingTraffic && <p role="status" className="text-sm text-muted-foreground">Checking the traffic photo…</p>}
          <SubmitButton />
        </div>
      </form>
    </Form>
  );
}
