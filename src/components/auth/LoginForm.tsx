"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { loginUserAction, type LoginFormState } from "@/server/auth-actions";

const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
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
                    Signing in...
                </>
            ) : (
                <>
                    Sign in
                    <ArrowRight className="ml-2 h-4 w-4" />
                </>
            )}
        </Button>
    );
}

export function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const nextPath = searchParams.get("next") || "/profile";
    const { toast } = useToast();

    const initialState: LoginFormState = { message: "", success: false };
    const [state, formAction] = useActionState(loginUserAction, initialState);
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    useEffect(() => {
        if (state.message) {
            if (state.success) {
                toast({
                    title: "Welcome back!",
                    description: state.message,
                });
                router.push(nextPath);
            } else {
                toast({
                    title: "Login Failed",
                    description: state.message,
                    variant: "destructive",
                });
            }
        }
    }, [state, router, toast, nextPath]);

    return (
        <Form {...form}>
            <form action={formAction} className="space-y-5">
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem className="space-y-2">
                            <FormLabel className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                                Email address
                            </FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                    <Input
                                        placeholder="you@example.com"
                                        type="email"
                                        autoComplete="email"
                                        className="h-12 rounded-xl border-border/80 bg-background/70 pl-10 pr-4 text-base transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25"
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
                    name="password"
                    render={({ field }) => (
                        <FormItem className="space-y-2">
                            <FormLabel className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                                Password
                            </FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                    <Input
                                        placeholder="Enter your password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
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
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="pt-1">
                    <SubmitButton />
                </div>

                <div className="account-links">
                    <p>New to CivicLens? <Link href="/create-account">Create an account</Link></p>
                    <Link href="/admin/login">Admin portal <ArrowRight size={14} /></Link>
                </div>
            </form>
        </Form>
    );
}
