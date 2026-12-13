"use client";

import { useActionState, useEffect, useState, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    AlertCircle,
    ArrowRight,
    Camera,
    CheckCircle,
    CheckCircle2,
    CreditCard,
    Eye,
    EyeOff,
    Loader2,
    Lock,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    UploadCloud,
    User,
    Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { createUserAction, type RegistrationFormState } from "@/server/auth-actions";
import { verifyVoterIdAction } from "@/ai/actions";
import { connectWallet } from "@/lib/web3";
import { cn } from "@/lib/utils";

const registrationSchema = z.object({
    name: z.string().min(2, "Name is required"),
    email: z.string().email("Invalid email address"),
    phone: z.string().min(10, "Phone number is required"),
    residenceDuration: z.string().min(1, "This field is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    profilePhoto: z.any().optional(),
    voterIdNumber: z.string().min(5, "Voter ID number is required"),
    voterIdPhoto: z.any().refine(file => file instanceof File, "Voter ID photo is required"),
    voterIdPhotoBack: z.any().optional(),
    walletAddress: z.string().optional(),
});

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button
            type="submit"
            disabled={pending}
            className="h-12 w-full rounded-full glass-action font-semibold"
        >
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                </>
            ) : (
                <>
                    Create citizen account
                    <ArrowRight className="ml-2 h-4 w-4" />
                </>
            )}
        </Button>
    );
}

const fieldLabelClass = "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground";
const fieldInputClass = "h-12 rounded-xl border-border/80 bg-background/70 pl-10 pr-4 text-base transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25";

export function RegistrationForm() {
    const router = useRouter();
    const { toast } = useToast();
    const [verificationStatus, setVerificationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [verificationMessage, setVerificationMessage] = useState('');
    const [walletAddress, setWalletAddress] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [profilePhotoName, setProfilePhotoName] = useState('');
    const [voterFrontName, setVoterFrontName] = useState('');
    const [voterBackName, setVoterBackName] = useState('');
    const voterIdPhotoRef = useRef<HTMLInputElement>(null);

    const [formState, formAction] = useActionState<RegistrationFormState, FormData>(createUserAction, { message: "", success: false });

    const form = useForm<z.infer<typeof registrationSchema>>({
        resolver: zodResolver(registrationSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            residenceDuration: "",
            password: "",
            voterIdNumber: "",
        },
    });

    useEffect(() => {
        if (formState.message) {
            if (formState.success) {
                toast({
                    title: "Account Created!",
                    description: formState.message,
                });
                router.push('/profile');
            } else {
                toast({
                    title: "Error",
                    description: formState.message,
                    variant: "destructive",
                });
            }
        }
    }, [formState, router, toast]);

    const handleConnectWallet = async () => {
        const address = await connectWallet();
        if (address) {
            setWalletAddress(address);
            form.setValue('walletAddress', address);
            toast({ title: "Wallet Connected", description: `Connected: ${address.slice(0, 6)}...${address.slice(-4)}` });
        } else {
            toast({ title: "Connection Failed", description: "Could not connect to MetaMask.", variant: "destructive" });
        }
    };

    const handleVoterIdVerification = async () => {
        const values = form.getValues();
        const voterIdNumber = values.voterIdNumber;
        const photoFront = values.voterIdPhoto as File;
        const photoBack = values.voterIdPhotoBack as File | undefined;

        if (!voterIdNumber || !photoFront || !photoBack) {
            toast({ title: "Missing Info", description: "Please provide both voter ID number and photo (Front & Back).", variant: "destructive" });
            return;
        }

        setVerificationStatus('loading');

        const readAsDataUrl = (file: File): Promise<string> => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        };

        try {
            const photoDataUri = await readAsDataUrl(photoFront);
            const photoBackDataUri = await readAsDataUrl(photoBack);

            const result = await verifyVoterIdAction({
                voterIdNumber,
                photoDataUri,
                photoBackDataUri
            });

            if (result.isValid) {
                setVerificationStatus('success');
                setVerificationMessage(result.reason);
                toast({ title: "Verification Successful", description: result.reason });
            } else {
                setVerificationStatus('error');
                setVerificationMessage(result.reason);
                toast({ title: "Verification Failed", description: result.reason, variant: "destructive" });
            }
        } catch (error) {
            console.error(error);
            setVerificationStatus('error');
            setVerificationMessage("Failed to process images.");
        }
    };

    return (
        <Form {...form}>
            {/* Step 1: Payout Wallet */}
            <div className="mb-6 rounded-2xl border border-border/70 bg-muted/30 p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1 min-w-0">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                            01 · Payout Wallet (Optional)
                        </p>
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                            <Wallet className="h-4 w-4 shrink-0 text-primary" />
                            <span>Connect MetaMask for MATIC rewards</span>
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Receive 10 MATIC every 150 points when your reports are resolved.
                        </p>
                    </div>
                    {walletAddress ? (
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-300 shrink-0">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            <span>{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</span>
                        </div>
                    ) : (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleConnectWallet}
                            className="h-11 w-full rounded-full border-border/80 bg-background px-5 text-xs font-semibold sm:w-auto shrink-0"
                        >
                            Connect MetaMask
                        </Button>
                    )}
                </div>
            </div>

            <form action={formAction} className="space-y-6">
                <input type="hidden" name="walletAddress" value={walletAddress || ""} />

                {/* Step 2: Citizen Profile */}
                <div className="space-y-4">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                        02 · Citizen Profile
                    </p>

                    <FormField
                        control={form.control}
                        name="profilePhoto"
                        render={({ field: { value, onChange, ...fieldProps } }) => (
                            <FormItem>
                                <FormLabel className={fieldLabelClass}>Profile Photo</FormLabel>
                                <FormControl>
                                    <label
                                        className={cn(
                                            "flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-border/90 bg-background/60 px-4 py-3 transition-colors hover:border-primary/60 hover:bg-primary/5",
                                            profilePhotoName && "border-emerald-500/40 bg-emerald-500/5"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground",
                                                profilePhotoName && "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                            )}
                                        >
                                            {profilePhotoName ? <CheckCircle2 className="h-5 w-5" /> : <Camera className="h-5 w-5" />}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-medium text-foreground">
                                                {profilePhotoName ? "Photo selected" : "Upload profile picture"}
                                            </span>
                                            <span className="block truncate text-xs text-muted-foreground">
                                                {profilePhotoName || "JPG or PNG for your public profile"}
                                            </span>
                                        </span>
                                        <Input
                                            {...fieldProps}
                                            type="file"
                                            accept="image/*"
                                            className="sr-only"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0];
                                                setProfilePhotoName(file?.name ?? "");
                                                onChange(file);
                                            }}
                                        />
                                    </label>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className={fieldLabelClass}>Full Name</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                        <Input placeholder="Your full name" className={fieldInputClass} {...field} />
                                    </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className={fieldLabelClass}>Email</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                            <Input type="email" placeholder="you@example.com" className={fieldInputClass} {...field} />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className={fieldLabelClass}>Phone Number</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                            <Input type="tel" placeholder="+91 98765 43210" className={fieldInputClass} {...field} />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="residenceDuration"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className={fieldLabelClass}>Time at Current Address</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                            <Input placeholder="e.g., 5 years" className={fieldInputClass} {...field} />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className={fieldLabelClass}>Password</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                            <Input
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Min. 8 characters"
                                                className="h-12 rounded-xl border-border/80 bg-background/70 pl-10 pr-12 text-base transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25"
                                                {...field}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                className="absolute right-1 top-1/2 h-10 min-w-[44px] -translate-y-1/2 rounded-lg px-2 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                            >
                                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                {/* Step 3: Voter ID Verification */}
                <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                            03 · Voter ID Verification
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                            <ShieldCheck className="h-3 w-3" />
                            AI Verified
                        </span>
                    </div>

                    <FormField
                        control={form.control}
                        name="voterIdNumber"
                        render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className={fieldLabelClass}>Voter ID Card Number</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                        <Input placeholder="e.g., ABC1234567" className={fieldInputClass} {...field} />
                                    </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="voterIdPhoto"
                            render={({ field: { value, onChange, ...fieldProps } }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className={fieldLabelClass}>Voter ID (Front)</FormLabel>
                                    <FormControl>
                                        <label
                                            className={cn(
                                                "flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-border/90 bg-background/70 px-3.5 py-3 transition-colors hover:border-primary/60 hover:bg-primary/5",
                                                voterFrontName && "border-emerald-500/40 bg-emerald-500/5"
                                            )}
                                        >
                                            <UploadCloud className={cn("h-5 w-5 shrink-0 text-muted-foreground", voterFrontName && "text-emerald-600 dark:text-emerald-400")} />
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-xs font-semibold text-foreground">
                                                    {voterFrontName ? "Front selected" : "Upload front side"}
                                                </span>
                                                <span className="block truncate text-[11px] text-muted-foreground">
                                                    {voterFrontName || "Required image"}
                                                </span>
                                            </span>
                                            <Input
                                                {...fieldProps}
                                                type="file"
                                                accept="image/*"
                                                ref={voterIdPhotoRef}
                                                className="sr-only"
                                                onChange={(event) => {
                                                    const file = event.target.files?.[0];
                                                    setVoterFrontName(file?.name ?? "");
                                                    onChange(file);
                                                }}
                                            />
                                        </label>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="voterIdPhotoBack"
                            render={({ field: { value, onChange, ...fieldProps } }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className={fieldLabelClass}>Voter ID (Back)</FormLabel>
                                    <FormControl>
                                        <label
                                            className={cn(
                                                "flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-border/90 bg-background/70 px-3.5 py-3 transition-colors hover:border-primary/60 hover:bg-primary/5",
                                                voterBackName && "border-emerald-500/40 bg-emerald-500/5"
                                            )}
                                        >
                                            <UploadCloud className={cn("h-5 w-5 shrink-0 text-muted-foreground", voterBackName && "text-emerald-600 dark:text-emerald-400")} />
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-xs font-semibold text-foreground">
                                                    {voterBackName ? "Back selected" : "Upload back side"}
                                                </span>
                                                <span className="block truncate text-[11px] text-muted-foreground">
                                                    {voterBackName || "For AI verification"}
                                                </span>
                                            </span>
                                            <Input
                                                {...fieldProps}
                                                type="file"
                                                accept="image/*"
                                                className="sr-only"
                                                onChange={(event) => {
                                                    const file = event.target.files?.[0];
                                                    setVoterBackName(file?.name ?? "");
                                                    onChange(file);
                                                }}
                                            />
                                        </label>
                                    </FormControl>
                                    <FormDescription className="text-[11px]">Back side of ID.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Button
                            type="button"
                            variant="secondary"
                            className="min-h-[44px] rounded-full px-5 font-semibold"
                            onClick={handleVoterIdVerification}
                            disabled={verificationStatus === 'loading'}
                        >
                            {verificationStatus === 'loading' ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <ShieldCheck className="mr-2 h-4 w-4" />
                            )}
                            Verify ID Now
                        </Button>
                        {verificationStatus === 'success' && (
                            <div className="flex min-w-0 items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                <CheckCircle className="h-4 w-4 shrink-0" />
                                <span className="break-words">{verificationMessage}</span>
                            </div>
                        )}
                        {verificationStatus === 'error' && (
                            <div className="flex min-w-0 items-center gap-2 rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive">
                                <AlertCircle className="h-4 w-4 shrink-0" />
                                <span className="break-words">{verificationMessage}</span>
                            </div>
                        )}
                    </div>
                </div>

                <SubmitButton />

                <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link href="/login" className="font-semibold text-foreground underline underline-offset-4 hover:text-primary">
                        Sign in
                    </Link>
                </p>
            </form>
        </Form>
    );
}
