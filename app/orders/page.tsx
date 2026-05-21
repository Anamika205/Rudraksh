"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { api } from "../../lib/api";

const FILTERS = ["ALL", "PLACED", "CONFIRMED", "DELIVERED", "CANCELLED"];

const statusColor: Record<string, string> = {
  PLACED: "bg-blue-100 text-blue-700",
  CONFIRMED: "bg-amber-100 text-amber-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  PENDING: "bg-gray-100 text-gray-600",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const fetchOrders = async (filter: string) => {
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "/login"; return; }
    setLoading(true);
    const res = await api.getOrders(token, filter === "ALL" ? "" : filter);
    setLoading(false);
    if (res.success) setOrders(res.data || []);
  };

  useEffect(() => {
    fetchOrders("ALL");
  }, []);

  const handleFilter = (filter: string) => {
    setActiveFilter(filter);
    fetchOrders(filter);
  };

  return (
    <div className="bg-[#fff2df] min-h-screen">
      <Navbar />
      <div className="bg-amber-700 text-white px-6 py-2 text-sm">
        <Link href="/" className="hover:underline">Home</Link>
        <span> / </span>
        <span className="font-bold">My Orders</span>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => handleFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition ${
                activeFilter === f
                  ? "bg-amber-700 text-white border-amber-700"
                  : "bg-white text-gray-600 border-gray-300 hover:border-amber-700"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 text-gray-500">No orders found</div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-lg p-6 shadow-sm">
                {/* Order Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-bold text-gray-900">{order.orderId}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColor[order.orderStatus] || "bg-gray-100 text-gray-600"}`}>
                      {order.orderStatus}
                    </span>
                    <span className="text-xs text-gray-500">{order.paymentMethod} · {order.paymentStatus}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-3 mb-4">
                  {order.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-3 items-center">
                      {item.productImage ? (
                        <img
                          src={`http://localhost:4000/${item.productImage}`}
                          alt={item.product?.productname}
                          className="w-14 h-14 rounded object-cover border"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded bg-gray-100 flex items-center justify-center text-gray-400 text-xs">No img</div>
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-800">{item.product?.productname}</p>
                        <p className="text-xs text-gray-500">Size: {item.size} · Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-amber-700">₹{item.subtotal}</p>
                    </div>
                  ))}
                </div>

                {/* Order Footer */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                  <div className="text-sm text-gray-600">
                    <span>{order.address?.saveas} · {order.address?.city}, {order.address?.state}</span>
                  </div>
                  <div className="text-right">
                    {order.discount > 0 && (
                      <p className="text-xs text-green-600">Discount: -₹{order.discount}</p>
                    )}
                    <p className="font-bold text-gray-900">Total: ₹{order.payableAmount}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
