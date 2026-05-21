"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { api } from "../../lib/api";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<any[]>([]);

 useEffect(() => {
  api.getBlogs().then((res) => {
    if (res.success && Array.isArray(res.data)) {
      setBlogs(res.data);
    } else {
      setBlogs([]); // fallback to empty array
    }
  }).catch(() => setBlogs([]));
}, []);

  return (
    <div className="bg-[#fff2df] min-h-screen">
      <Navbar />
      <div className="relative w-full h-80 bg-gradient-to-r from-[#3b2a22] to-[#5a4536] overflow-hidden">
        <div className="max-w-7xl mx-auto h-full flex items-center px-6">
          <div className="flex-1 text-white">
            <h1 className="text-5xl font-bold leading-tight">
              Sacred Threads of Knowledge: <br />
              The Essence of Spiritual Living <span className="text-amber-500">-Panini</span>
            </h1>
            <p className="mt-4 text-gray-200 max-w-2xl">
              Every transformation is a story written in the silence. Learn the deeper wisdom of spiritual living through ancient teachings and modern insights.
            </p>
          </div>
          <div className="hidden lg:flex items-center justify-center w-80 h-80 relative">
            <Image src="/categories/rudra.jpg" alt="Hero" fill className="object-cover rounded-full opacity-80" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-amber-800 mb-12">Recent blog posts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(blogs || []).map((post) => (
            <div key={post._id} className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition">
              <div className="relative w-full h-48">
                <img
                  src={`http://localhost:4000/${post.image}`}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <span className="text-xs text-amber-600 font-medium">{post.blogtype}</span>
                <h3 className="text-lg font-semibold text-gray-900 mt-1 mb-2">{post.title}</h3>
                <p className="text-xs text-gray-500 mb-3">📅 {new Date(post.createdAt).toDateString()}</p>
                <p className="text-sm text-gray-600 line-clamp-2">{post.description}</p>
                <Link href={`/blogs/${post._id}`} className="mt-4 inline-block text-amber-700 font-medium text-sm hover:text-amber-800">
                  Read More →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
