"use client";

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChevronDown, ChevronUp, LogIn, LogOut, Monitor, Moon, Sun, UserPlus } from 'lucide-react';
import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes"

export function DropdownMobileHeader({ isLoggedIn, isAdmin }: { isLoggedIn?: boolean; isAdmin?: boolean }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { setTheme, theme } = useTheme();

    const handleLogout = async () => {
        setIsMenuOpen(false);
        const { logoutAction } = await import("@/server/auth-actions");
        await logoutAction();
        window.location.href = '/';
    };

    return (
        <div className="lg:hidden">
            <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <DropdownMenuTrigger asChild>
                    <Button aria-label="Navigation menu" size={"icon"} variant={"secondary"}>
                        {isMenuOpen ? <ChevronUp /> : <ChevronDown />}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 max-w-[calc(100vw-1rem)]" align="end">
                    <DropdownMenuLabel className="font-bold text-center">Menu</DropdownMenuLabel>
                    <DropdownMenuGroup>
                        <DropdownMenuItem asChild className="min-h-[40px]">
                            <Link href="/civic-score" onClick={() => setIsMenuOpen(false)}>Check Civic Score</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild className="min-h-[40px]">
                            <Link href="/issues" onClick={() => setIsMenuOpen(false)}>Public square</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild className="min-h-[40px]">
                            <Link href="/report" onClick={() => setIsMenuOpen(false)}>Report an issue</Link>
                        </DropdownMenuItem>
                        {isLoggedIn ? (
                            <DropdownMenuItem asChild className="min-h-[40px]">
                                <Link href="/profile" onClick={() => setIsMenuOpen(false)}>Profile</Link>
                            </DropdownMenuItem>
                        ) : (
                            <>
                                <DropdownMenuItem asChild className="min-h-[40px]">
                                    <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                                        <LogIn className="h-4 w-4" />
                                        Log In
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild className="min-h-[40px]">
                                    <Link href="/create-account" onClick={() => setIsMenuOpen(false)}>
                                        <UserPlus className="h-4 w-4" />
                                        Create Account
                                    </Link>
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />
                    <div className="px-2 py-1.5">
                        <p className="mb-1.5 text-xs font-medium text-muted-foreground">Theme</p>
                        <div className="grid grid-cols-3 gap-1">
                            <Button
                                type="button"
                                size="sm"
                                variant={theme === "light" ? "secondary" : "ghost"}
                                className="h-9 min-h-0 min-w-0 px-2 text-xs"
                                onClick={() => setTheme("light")}
                            >
                                <Sun className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only">Light</span>
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant={theme === "dark" ? "secondary" : "ghost"}
                                className="h-9 min-h-0 min-w-0 px-2 text-xs"
                                onClick={() => setTheme("dark")}
                            >
                                <Moon className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only">Dark</span>
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant={theme === "system" ? "secondary" : "ghost"}
                                className="h-9 min-h-0 min-w-0 px-2 text-xs"
                                onClick={() => setTheme("system")}
                            >
                                <Monitor className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only">Auto</span>
                            </Button>
                        </div>
                    </div>

                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild className="min-h-[40px] font-semibold text-primary">
                          <Link href="/admin" onClick={() => setIsMenuOpen(false)}>
                              Admin Portal
                          </Link>
                      </DropdownMenuItem>
                    </>
                  )}

                  {isLoggedIn && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout} className="min-h-[40px] text-destructive focus:text-destructive">
                          <LogOut className="mr-2 h-4 w-4" />
                          Log Out
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}