"use client";

import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import CategorySection from "./components/Category";
import Link from "next/link";
import Footer from "./components/Footer";
import { api } from "../lib/api";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);

  useEffect(() => {
    api.getMostOrderedProducts().then((res) => {
      if (res.success) setFeaturedProducts(res.data || []);
    });
    api.getFaqs().then((res) => {
      if (res.success) setFaqs(res.data || []);
    });
  }, []);
  return (
    <>
      <Navbar/>
      <Hero />
      <CategorySection />

      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">Most Ordered Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {featuredProducts.map(({ product, totalOrders }) => (
              <Link key={product._id} href={`/product/${product._id}`} className="bg-amber-50 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition block">
                <div className="relative w-full h-48">
                  <img
                    src={`http://localhost:4000/${product.variants[0]?.images[0]}`}
                    alt={product.productname}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{product.productname}</h3>
                  <p className="text-xs text-gray-500 mb-2">{totalOrders} orders · ⭐ {product.rating}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-amber-700">₹{product.price}</span>
                    {product.discountPrice && <span className="text-sm text-gray-400 line-through">₹{product.discountPrice}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-[#2f241c] text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">See What Our Customers Say</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Priya Singh", text: "The Rudraksha I bought has truly transformed my spiritual journey. Highly recommended!" },
              { name: "Arjun Sharma", text: "Authentic quality and fast delivery. Worth every penny. Very satisfied!" },
              { name: "Deepika Patel", text: "Blessed by the divine energy of these sacred beads. Thank you Shakti Punj!" },
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-white/10 rounded-lg p-6">
                <p className="text-sm mb-4 italic">"{testimonial.text}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-amber-700"></div>
                  <div>
                    <p className="font-semibold text-sm">{testimonial.name}</p>
                    <p className="text-xs text-amber-200">⭐⭐⭐⭐⭐</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-amber-100 py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Stay Updated</h2>
          <p className="text-gray-700 mb-6">Subscribe to our newsletter for exclusive offers and spiritual insights.</p>
          <form
            className="flex gap-2 max-w-md mx-auto"
            onSubmit={async (e) => {
              e.preventDefault();
              const input = (e.target as HTMLFormElement).querySelector('input') as HTMLInputElement;
              const email = input.value.trim();
              if (!email) return;
              const res = await api.subscribeNewsletter(email);
              if (res.success) {
                alert("Thank you for subscribing!");
                input.value = "";
              } else {
                alert(res.message || "Something went wrong");
              }
            }}
          >
            <input
              type="email"
              placeholder="Enter your email"
              required
              className="flex-1 px-4 py-3 rounded-lg border border-amber-800 focus:outline-none"
            />
            <button className="bg-amber-700 text-white px-6 py-3 rounded-lg hover:bg-amber-800 font-medium">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="bg-white py-16">
          <div className="max-w-2xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <div key={faq._id} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{faq.question}</h3>
                  <p className="text-sm text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <Footer/>
    </>
  );
}
