"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../../lib/api";

export default function PaymentPage() {
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [orderData, setOrderData] = useState(null);
  const [source, setSource] = useState("CART");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "/login"; return; }
    const address = localStorage.getItem("selectedAddress");
    if (!address) { window.location.href = "/checkout"; return; }
    const parsed = JSON.parse(address);
    const src = parsed._source || "CART";
    setSelectedAddress(parsed);
    setSource(src);

    api.checkout(token, { source: src, addressId: parsed._id })
      .then((res) => {
        console.log("checkout preview:", res, "source:", src);
        if (res.success) setOrderData(res.data);
      });
  }, []);

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const cleanup = () => {
    localStorage.removeItem("selectedAddress");
    localStorage.removeItem("buynowData");
  };

  const handlePay = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const addressId = selectedAddress?._id;
    if (!addressId) return;
    setLoading(true);

    if (paymentMethod === "COD") {
      const res = await api.placeOrder(token, { source, addressId, paymentMethod: "COD" });
      setLoading(false);
      if (res.success) {
        alert("Order placed successfully!");
        cleanup();
        window.location.href = "/";
      } else {
        alert(res.message || "Something went wrong");
      }
      return;
    }

    // RAZORPAY flow
    const loaded = await loadRazorpay();
    if (!loaded) { setLoading(false); alert("Failed to load Razorpay"); return; }

    // 1. place order first to get orderId
    const orderRes = await api.placeOrder(token, { source, addressId, paymentMethod: "RAZORPAY" });
    if (!orderRes.success) { setLoading(false); alert(orderRes.message || "Failed to place order"); return; }

    // 2. create razorpay order with payableAmount from placeOrder response
    const payableAmount = orderRes.data.payableAmount;
    const rzpRes = await api.createRazorpayOrder(token, payableAmount);
    setLoading(false);
    if (!rzpRes.success) { alert(rzpRes.message || "Failed to create Razorpay order"); return; }

    // 3. open razorpay modal
    const options = {
      key: rzpRes.keyId,
      amount: rzpRes.amount,
      currency: rzpRes.currency,
      name: "Rudraksha",
      order_id: rzpRes.razorpayOrderId,
      handler: async (response) => {
        console.log("razorpay_order_id:", response.razorpay_order_id);
        console.log("razorpay_payment_id:", response.razorpay_payment_id);
        console.log("razorpay_signature:", response.razorpay_signature);
        console.log("orderId:", orderRes.data._id);

        // 4. verify payment
        const verify = await api.verifyPayment(token, {
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
          orderId: orderRes.data._id,
        });
        console.log("Verify response:", verify);
        if (verify.success) {
          alert("Payment successful! Order placed.");
          cleanup();
          window.location.href = "/";
        } else {
          alert("Payment verification failed. Contact support.");
        }
      },
      modal: {
        ondismiss: () => {
          console.log("Razorpay modal closed");
          setLoading(false);
        }
      },
      prefill: { contact: selectedAddress?.phone || "" },
      theme: { color: "#b45309" },
    };
    new window.Razorpay(options).open();
  };

  return (
    <div className="bg-[#fff2df] min-h-screen pb-16">
      <div className="bg-amber-700 text-white px-6 py-2 text-sm">
        <Link href="/" className="hover:underline">Home</Link>
        <span> / </span>
        <Link href="/cart" className="hover:underline">Cart</Link>
        <span> / </span>
        <Link href="/checkout" className="hover:underline">Checkout</Link>
        <span> / </span>
        <span className="font-bold">Payment</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border-4 p-6">
              {/* Delivery Address */}
              <div className="mb-6">
                <h4 className="font-bold text-gray-900 text-lg mb-4">Delivery Address</h4>
                {selectedAddress ? (
                  <div className="border-2 border-amber-700 rounded-lg p-4 bg-amber-50">
                    <h3 className="font-bold text-gray-900 text-lg">{selectedAddress.saveas}</h3>
                    <p className="text-sm text-gray-600 mt-1">{selectedAddress.addressLine1}</p>
                    {selectedAddress.addressLine2 && (
                      <p className="text-sm text-gray-600">{selectedAddress.addressLine2}</p>
                    )}
                    <p className="text-sm text-gray-600">
                      {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">Contact: {selectedAddress.phone}</p>
                  </div>
                ) : (
                  <p className="text-gray-600">No address selected</p>
                )}
              </div>

              {/* Payment Methods */}
              <div>
                <h4 className="font-bold text-gray-900 text-lg mb-4">Payment Method</h4>
                <div className="space-y-3">
                  <label className={`flex items-center gap-3 border-2 rounded-lg p-4 cursor-pointer ${paymentMethod === "RAZORPAY" ? "border-amber-700 bg-amber-50" : "border-gray-300"}`}>
                    <input type="radio" name="payment" value="RAZORPAY" checked={paymentMethod === "RAZORPAY"} onChange={() => setPaymentMethod("RAZORPAY")} className="w-5 h-5 accent-amber-700" />
                    <span className="font-semibold text-gray-700">Razorpay</span>
                  </label>
                  <label className={`flex items-center gap-3 border-2 rounded-lg p-4 cursor-pointer ${paymentMethod === "COD" ? "border-amber-700 bg-amber-50" : "border-gray-300"}`}>
                    <input type="radio" name="payment" value="COD" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} className="w-5 h-5 accent-amber-700" />
                    <span className="font-semibold text-gray-700">Cash on Delivery</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 shadow-sm sticky top-20">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Order Summary</h2>
              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Price</span>
                  <span className="font-medium">₹{orderData?.totalPrice ?? "--"}</span>
                </div>
                {orderData?.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Discount</span>
                    <span className="text-green-600">-₹{orderData.discount}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between mb-6 pb-6 border-b border-gray-200">
                <span className="font-bold text-gray-900">Total Amount</span>
                <span className="font-bold text-xl text-amber-700">₹{orderData?.payableAmount ?? "--"}</span>
              </div>
              <button
                onClick={handlePay}
                disabled={loading}
                className="w-full bg-amber-700 text-white py-3 rounded-lg font-bold hover:bg-amber-800 transition disabled:opacity-60"
              >
                {loading ? "Processing..." : paymentMethod === "COD" ? "PLACE ORDER" : "PAY NOW"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
