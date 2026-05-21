"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { api } from "../../lib/api";

export default function CartPage() {
  const [cart, setCart] = useState<any>(null);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [showCouponInput, setShowCouponInput] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }
    // cart page pe aate hi buynowData clear karo
    localStorage.removeItem("buynowData");
    api.getCart(token).then((res) => {
      if (res.success) setCart(res.data);
    });
    api.getCoupons(token).then((res) => {
      console.log("Coupons response:", res);
      if (res.success) setCoupons(res.coupons);
    });
  }, []);

  const updateQuantity = async (productId: string, action: string, size: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await api.addToCart(token, { productId, action, quantity: 1, size });
    if (res.success) setCart(res.data);
  };

  const removeItem = async (productId: string, size: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await api.removeFromCart(token, { productId, size });
    if (res.success) setCart(res.data);
  };

  const applyCoupon = async (couponId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await api.applyCoupon(token, couponId);
    if (res.success) {
      setCart(res.data);
      setShowCouponInput(false);
    }
  };

  if (!cart) return <div className="bg-[#fff2df] min-h-screen"><Navbar /><div className="text-center py-20">Loading...</div></div>;

  return (
    <div className="bg-[#fff2df] min-h-screen pb-16">
      <Navbar />
      <div className="bg-amber-700 text-white px-6 py-2 text-sm">
        <Link href="/" className="hover:underline">Home</Link>
        <span> / </span>
        <span className="font-bold">Cart</span>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {cart.items?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <p className="text-2xl font-bold text-gray-700">🛒 Your cart is empty</p>
            <p className="text-gray-500 text-sm">Looks like you haven't added anything yet.</p>
            <Link href="/category" className="bg-amber-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-800">
              Shop Now
            </Link>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg p-4 md:p-6">
              <h2 className="text-lg font-bold mb-4">Cart ({cart.totalquantity} items)</h2>
              <div className="space-y-6">
                {cart.items?.length > 0 ? (
                  cart.items.map((item: any) => (
                    <div key={item._id} className="flex gap-4 pb-6 border-b">
                      <div className="w-20 h-20 rounded overflow-hidden">
                        <img
                          src={`http://localhost:4000/${item.product.variants.find((v: any) => v.size === item.size)?.images[0]}`}
                          alt={item.product.productname}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold mb-1">{item.product.productname}</h3>
                        <p className="text-xs text-gray-600 mb-2">Size: {item.size}</p>
                        <p className="text-lg font-bold text-amber-700">₹{item.price}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <button
                          onClick={() => removeItem(item.product._id, item.size)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          🗑
                        </button>
                        <div className="flex items-center border rounded">
                          <button
                            onClick={() => updateQuantity(item.product._id, "decrement", item.size)}
                            className="px-3 py-1 hover:bg-gray-100"
                          >
                            −
                          </button>
                          <span className="px-4 py-1 text-sm">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product._id, "increment", item.size)}
                            className="px-3 py-1 hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-600 py-8">Your cart is empty</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 sticky top-20">
              <h2 className="text-lg font-bold mb-6">Order Summary</h2>
              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex justify-between text-sm">
                  <span>Price</span>
                  <span>₹{cart.totalPrice}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount</span>
                    <span>-₹{cart.discount}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between mb-6 pb-6 border-b">
                <span className="font-bold">Total Amount</span>
                <span className="font-bold text-xl text-amber-700">₹{cart.TotalAmount}</span>
              </div>
              <Link href="/checkout">
                <button className="w-full bg-amber-700 text-white py-3 rounded-lg font-bold mb-4 hover:bg-amber-800">
                  CHECKOUT
                </button>
              </Link>
              <div className="bg-amber-50 rounded-lg p-4">
                <h3 className="font-semibold text-sm mb-3">Available Coupons</h3>
                {cart.coupon ? (
                  <div className="bg-white border border-green-500 rounded p-2 text-sm text-green-600">
                    ✓ Coupon applied
                  </div>
                ) : showCouponInput ? (
                  <div className="space-y-2">
                    {coupons.length > 0 ? coupons.map((coupon) => (
                      <button
                        key={coupon._id}
                        onClick={() => applyCoupon(coupon._id)}
                        className="w-full text-left border rounded p-3 hover:bg-gray-50"
                      >
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-bold text-sm text-amber-700">{coupon.couponCode}</p>
                          <p className="text-xs text-green-600">₹{coupon.worthAmount} off</p>
                        </div>
                        <p className="text-xs text-gray-600 mb-1">{coupon.description}</p>
                        <p className="text-xs text-gray-500">Min cart value: ₹{coupon.minCartValue}</p>
                      </button>
                    )) : <p className="text-xs text-gray-600">No coupons available</p>}
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCouponInput(true)}
                    className="text-xs text-amber-700 font-medium hover:underline"
                  >
                    View available coupons
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
