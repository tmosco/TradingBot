"use client";

import { usePathname } from "next/navigation";
import AppNavbar from "./app-navbar";

export default function NavGuard() {
    const pathname = usePathname();
    const hideNavbar = pathname.startsWith("/auth") ||
        pathname.startsWith("/onboarding");; // hide navbar if route begins with /auth


    return (
        <>
            {!hideNavbar &&
                <AppNavbar />}
        </>
    )
}
