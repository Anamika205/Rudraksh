"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "../../lib/api";

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [profileImage, setProfileImage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      await api.logout(token);
      localStorage.removeItem("token");
      setIsLoggedIn(false);
      window.location.href = "/";
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
      api.getProfile(token).then((data) => {
        if (data.success && data.data.profileimage) {
          setProfileImage(`http://localhost:4000/${data.data.profileimage}`);
        }
      }).catch(() => {});
      api.getCart(token).then((data) => {
        if (data.success) {
          setCartCount(data.data?.totalquantity || 0);
        }
      }).catch(() => {});
    }
  }, []);

  const linkClass = (href: string) =>
    `text-sm font-medium px-1 ${
      pathname === href || (href !== "/" && pathname.startsWith(href))
        ? "text-amber-700 border-b-2 border-amber-700"
        : "text-gray-700 hover:text-amber-700"
    }`;

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-3">
        {/* Left logo */}
        <div className="flex items-center gap-2">
          <Image src="/logo.jpg" alt="Shakti Punj Logo" width={36} height={36} className="object-contain" />
          <span className="text-base md:text-xl font-bold text-amber-800">ANAMIKA CART</span>
        </div>

        {/* Menu - hidden on mobile */}
        <nav className="hidden md:flex gap-6">
          <Link href="/" className={linkClass("/")}>Home</Link>
          <Link href="/category" className={linkClass("/category")}>Category</Link>
          <Link href="/blogs" className={linkClass("/blogs")}>Blogs</Link>
        </nav>

        {/* Icons */}
        <div className="flex gap-4 items-center">
          <Link href="/wishlist" className="cursor-pointer hover:opacity-70">
            <Image src="/heart.png" alt="Wishlist" width={22} height={22} className="object-contain" />
          </Link>
          <Link href="/cart" className="cursor-pointer hover:opacity-70 relative">
            <svg className="w-6 h-6 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </Link>
          {isLoggedIn ? (
            <div className="relative">
              <img
                src={profileImage || "/profile.png"}
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover cursor-pointer"
                onClick={() => setShowDropdown(!showDropdown)}
              />
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                  <Link href="/viewprofile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50" onClick={() => setShowDropdown(false)}>View Profile</Link>
                  <Link href="/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50" onClick={() => setShowDropdown(false)}>Orders</Link>
                  <Link href="/wishlist" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50" onClick={() => setShowDropdown(false)}>Wishlist</Link>
                  <Link href="/cart" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50" onClick={() => setShowDropdown(false)}>Cart</Link>
                  {/* Mobile nav links */}
                  <div className="md:hidden border-t mt-1 pt-1">
                    <Link href="/" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50" onClick={() => setShowDropdown(false)}>Home</Link>
                    <Link href="/category" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50" onClick={() => setShowDropdown(false)}>Category</Link>
                    <Link href="/blogs" className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50" onClick={() => setShowDropdown(false)}>Blogs</Link>
                  </div>
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="text-sm font-medium text-amber-800 hover:text-amber-900">Login</Link>
          )}
        </div>
      </div>
    </header>
  );
}
