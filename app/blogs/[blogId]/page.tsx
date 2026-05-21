"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { api } from "../../../lib/api";

export default function BlogDetailPage({ params }: { params: Promise<{ blogId: string }> }) {
  const { blogId } = use(params);
  const [blog, setBlog] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api.getBlogById(blogId).then((res) => {
      if (res.success) {
        setBlog(res.data);
        setMessages(res.data.messages || []);
      }
    });
  }, [blogId]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    const token = localStorage.getItem("token");
    if (!token) { alert("Please login to send a message"); return; }
    setSending(true);
    const res = await api.addBlogMessage(token, blogId, newMessage.trim());
    setSending(false);
    if (res.success) {
      setMessages(res.data);
      setNewMessage("");
    } else {
      alert(res.message || "Failed to send message");
    }
  };

  if (!blog) return (
    <div className="bg-[#fff2df] min-h-screen">
      <Navbar />
      <div className="text-center py-20 text-gray-600">Loading...</div>
    </div>
  );

  return (
    <div className="bg-[#fff2df] min-h-screen">
      <Navbar />
      <div className="bg-amber-700 text-white px-6 py-2 text-sm">
        <Link href="/" className="hover:underline">Home</Link>
        <span> / </span>
        <Link href="/blogs" className="hover:underline">Blogs</Link>
        <span> / </span>
        <span className="font-bold">{blog.title}</span>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Blog Content */}
        <div className="bg-white rounded-lg overflow-hidden shadow-sm mb-8">
          {blog.image && (
            <img
              src={`http://localhost:4000/${blog.image}`}
              alt={blog.title}
              className="w-full h-80 object-cover"
            />
          )}
          <div className="p-8">
            <span className="text-xs text-amber-700 font-semibold uppercase">{blog.blogtype}</span>
            <h1 className="text-3xl font-bold text-gray-900 mt-2 mb-4">{blog.title}</h1>
            <p className="text-sm text-gray-400 mb-6">{new Date(blog.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
            <p className="text-gray-700 leading-relaxed">{blog.description}</p>
          </div>
        </div>

        {/* Messages Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Messages ({messages.length})</h2>

          {/* Message List */}
          <div className="space-y-4 mb-6">
            {messages.length > 0 ? messages.map((msg) => (
              <div key={msg._id} className="border border-gray-100 rounded-lg p-4 bg-gray-50">
                <p className="text-sm font-semibold text-amber-700 mb-1">{msg.user?.fullName || "User"}</p>
                <p className="text-gray-800">{msg.message}</p>
                <p className="text-xs text-gray-400 mt-2">{new Date(msg.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
              </div>
            )) : (
              <p className="text-gray-500 text-sm">No messages yet. Be the first to comment!</p>
            )}
          </div>

          {/* Add Message */}
          <div className="flex gap-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Write a message..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-700"
            />
            <button
              onClick={handleSendMessage}
              disabled={sending}
              className="bg-amber-700 text-white px-6 py-2 rounded-lg font-semibold hover:bg-amber-800 disabled:opacity-60"
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
