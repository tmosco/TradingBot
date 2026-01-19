"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { User, Settings, Wallet, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";
import { logOut } from "@/app/auth/actions";

export function UserDropdown({ initials }: { initials: string }) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logOut();
      window.location.href = "/";
    } catch (error) {
      console.error("ERROR caught:", error);
      setIsLoggingOut(false);
    }
  };



  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-[#245c1a] text-white dark:bg-green-600">
              {initials}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {/* <DropdownMenuItem asChild>
          <Link href="/dashboard" className="flex items-center">
            <Settings className="h-4 w-4 mr-2" />
            Dashboard
          </Link>
        </DropdownMenuItem> */}
        <DropdownMenuItem asChild>
          <Link
            href="/dashboard"
            onClick={(e) => {
              e.preventDefault();
              window.location.href = "/dashboard";
            }}
            className="flex items-center"
          >
            <Settings className="h-4 w-4 mr-2" />
            Dashboard
          </Link>
        </DropdownMenuItem>


        <DropdownMenuItem asChild>
          <Link href="/accounts" className="flex items-center">
            <Wallet className="h-4 w-4 mr-2" />
            Accounts
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings" className="flex items-center">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          className="text-red-600 focus:text-red-600"
          disabled={isLoggingOut}
        >
          <LogOut className="h-4 w-4 mr-2" />
          {isLoggingOut ? "Logging out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
