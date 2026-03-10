"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SereneMark } from "@/components/serene-logo";

interface NavbarProps {
  user: { name?: string | null; email?: string | null };
}

export function Navbar({ user }: NavbarProps) {
  const initials =
    user.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() ?? "U";

  return (
    <header className="border-b bg-white">
      <div className="container mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <Link href="/journal" className="flex items-center gap-2 text-lg font-bold text-primary">
          <SereneMark className="h-6 w-6" />
          Serene
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            href="/journal"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Journal
          </Link>
          <Link
            href="/insights"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Insights
          </Link>

          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Sign out
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
