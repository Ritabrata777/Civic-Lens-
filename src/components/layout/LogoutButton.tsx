"use client";

import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const handleLogout = async () => {
    const { logoutAction } = await import("@/server/auth-actions");
    await logoutAction();
    window.location.href = '/';
  };

  return (
    <Button size="sm" variant="ghost" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
      <LogOut className="h-4 w-4 mr-1" />
      <span className="sr-only sm:not-sr-only">Log Out</span>
    </Button>
  );
}
