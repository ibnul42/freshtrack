"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "./Logo";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const isDashboardRoute = pathname?.startsWith("/dashboard");

  const handleLogout = async () => {
    try {
      await fetch("/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      router.replace("/login");
    }
  };

  // Function to check if a link is active
  const isActiveLink = (path: string) => {
    if (path === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname?.startsWith(path);
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white shadow">
      {/* Logo */}
      <Link href="/" className="flex items-center space-x-2">
        <Logo className="w-7 h-auto" />
        <p>Freshtrack</p>
      </Link>

      {/* Conditional Navigation */}
      {isDashboardRoute && (
        <nav className="flex items-center space-x-6 text-sm text-gray-700">
          <Link 
            href="/dashboard" 
            className={`hover:text-blue-600 ${isActiveLink("/dashboard") ? "text-blue-600 font-semibold border-b-2 border-blue-600" : ""}`}
          >
            Dashboard
          </Link>
          <Link 
            href="/dashboard/import" 
            className={`hover:text-blue-600 ${isActiveLink("/dashboard/import") ? "text-blue-600 font-semibold border-b-2 border-blue-600" : ""}`}
          >
            Import
          </Link>
          <Link 
            href="/dashboard/inventory" 
            className={`hover:text-blue-600 ${isActiveLink("/dashboard/inventory") ? "text-blue-600 font-semibold border-b-2 border-blue-600" : ""}`}
          >
            Inventory
          </Link>
          <Link 
            href="/dashboard/sell" 
            className={`hover:text-blue-600 ${isActiveLink("/dashboard/sell") ? "text-blue-600 font-semibold border-b-2 border-blue-600" : ""}`}
          >
            Sell
          </Link>
          <Link 
            href="/dashboard/documents" 
            className={`hover:text-blue-600 ${isActiveLink("/dashboard/documents") ? "text-blue-600 font-semibold border-b-2 border-blue-600" : ""}`}
          >
            Documents
          </Link>
          <button
            onClick={handleLogout}
            className="text-red-500 hover:text-red-600 font-semibold cursor-pointer"
          >
            Logout
          </button>
        </nav>
      )}
    </header>
  );
}