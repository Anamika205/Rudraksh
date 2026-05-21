"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import { api } from "../../lib/api";

export default function WishlistPage() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
    if (token) {
      api.getWishlist(token).then((res) => {
        if (res.success) setWishlistItems(res.data || []);
      });
    }
  }, []);

  const removeItem = async (productId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await api.addToWishlist(token, productId, false);
    if (res.success) setWishlistItems((prev) => prev.filter((item) => item.productId?._id !== productId && item.productId !== productId));
  };

  if (isLoggedIn === null) return null;

  if (!isLoggedIn) return (
    <div className="bg-[#fff2df] min-h-screen">
      <Navbar />
      <div className="flex flex-col items-center justify-center py-40 gap-4">
        <p className="text-xl font-semibold text-gray-700">Please login to view your wishlist</p>
        <Link href="/login" className="bg-amber-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-800">Login</Link>
      </div>
    </div>
  );

  return (
    <div className="bg-[#fff2df] min-h-screen pb-16">
      <Navbar />
      <div className="bg-amber-700 text-white px-6 py-2 text-sm">
        <Link href="/" className="hover:underline">Home</Link>
        <span> / </span>
        <span className="font-bold">Wishlist</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg border-4 p-4 md:p-6">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">My Wishlist ({wishlistItems.length} items)</h2>
          {wishlistItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">Your wishlist is empty</p>
              <Link href="/" className="inline-block bg-amber-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-800">Continue Shopping</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {wishlistItems.map((item) => {
                const product = item.productId;
                const image = product?.variants?.[0]?.images?.[0];
                return (
                  <div key={item._id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-amber-400 transition">
                    <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden mb-4">
                      {image ? (
                        <img src={`http://localhost:4000/${image}`} alt={product?.productname} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No image</div>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{product?.productname || "Product"}</h3>
                    <p className="text-xl font-bold text-amber-700 mb-4">₹{product?.price ?? "--"}</p>
                    <div className="flex gap-2">
                      <Link href={`/product/${product?._id}`} className="flex-1 bg-amber-700 text-white py-2 rounded-lg font-semibold hover:bg-amber-800 text-sm text-center">
                        View Product
                      </Link>
                      <button
                        onClick={() => removeItem(product?._id || item._id)}
                        className="px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
