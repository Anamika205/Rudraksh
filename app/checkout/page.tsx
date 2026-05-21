"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "../../lib/api";

export default function CheckoutPage() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [checkoutData, setCheckoutData] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }
    api.getAddresses(token).then((res) => {
      console.log("Address API response:", res);
      const list = res.data || [];
      setAddresses(list);
      if (list.length > 0) setSelectedAddressId(list[0]._id);
    });
  }, []);

  const handleCheckout = async () => {
    if (!selectedAddressId) {
      alert("Please select an address");
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) return;
    const selected = addresses.find((a) => a._id === selectedAddressId);
    if (selected) {
      const buynow = localStorage.getItem("buynowData");
      const src = buynow ? "BUYNOW" : "CART";
      localStorage.setItem("selectedAddress", JSON.stringify({ ...selected, _source: src }));
      if (src === "CART") localStorage.removeItem("buynowData");
    }
    router.push("/payment");
  };

  return (
    <div className="bg-[#fff2df] min-h-screen pb-16">
      <div className="bg-amber-700 text-white px-6 py-2 text-sm">
        <Link href="/" className="hover:underline">Home</Link>
        <span> / </span>
        <Link href="/cart" className="hover:underline">Cart</Link>
        <span> / </span>
        <span className="font-bold">Checkout</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg p-6">
              <h2 className="text-lg font-bold mb-4">Select Delivery Address</h2>
              <div className="space-y-4">
                {addresses.map((address) => (
                  <div
                    key={address._id}
                    className={`border-2 rounded-lg p-4 cursor-pointer ${
                      selectedAddressId === address._id ? "border-amber-700 bg-amber-50" : "border-gray-200"
                    }`}
                    onClick={() => setSelectedAddressId(address._id)}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg">{address.saveas}</h3>
                        <p className="text-sm text-gray-600 mt-1">{address.addressLine1}</p>
                        {address.addressLine2 && <p className="text-sm text-gray-600">{address.addressLine2}</p>}
                        <p className="text-sm text-gray-600">{address.city}, {address.state} - {address.pincode}</p>
                        <p className="text-sm text-gray-600 mt-1">Phone: {address.phone}</p>
                      </div>
                      <input
                        type="radio"
                        checked={selectedAddressId === address._id}
                        onChange={() => setSelectedAddressId(address._id)}
                        className="w-5 h-5 accent-amber-700"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/app-address">
                <button className="w-full mt-4 border-2 border-dashed border-amber-700 text-amber-700 py-3 rounded-lg font-semibold hover:bg-amber-50">
                  + Add New Address
                </button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 sticky top-20">
              <h2 className="text-lg font-bold mb-6">Order Summary</h2>
              <button
                onClick={handleCheckout}
                className="w-full bg-amber-700 text-white py-3 rounded-lg font-bold hover:bg-amber-800"
              >
                CONTINUE TO PAYMENT
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
