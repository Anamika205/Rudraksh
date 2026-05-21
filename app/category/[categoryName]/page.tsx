"use client";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { api } from "../../../lib/api";

interface Product {
  _id: string;
  productname: string;
  price: number;
  rating: number;
  variants: { images: string[] }[];
  reviews: any[];
  categoryId: { _id: string; categoryname: string };
}

export default function CategoryProductPage() {
  const params = useParams();
  const categoryId = params?.categoryName ? (typeof params.categoryName === 'string' ? params.categoryName : params.categoryName[0]) : "";
  
  const [products, setProducts] = useState<Product[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [priceRange, setPriceRange] = useState(3000);
  const [selectedRating, setSelectedRating] = useState(0);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [banners, setBanners] = useState<any[]>([]);
  const [wishlistMap, setWishlistMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      api.getWishlist(token).then((res) => {
        if (res.success) {
          const map: Record<string, boolean> = {};
          res.data?.forEach((item: any) => {
            const id = item.productId?._id || item.productId;
            if (id) map[id] = true;
          });
          setWishlistMap(map);
        }
      });
    }
  }, []);

  const toggleWishlist = async (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "/login"; return; }
    const isWishlist = !wishlistMap[productId];
    const res = await api.addToWishlist(token, productId, isWishlist);
    if (res.success) setWishlistMap((prev) => ({ ...prev, [productId]: isWishlist }));
  };

  useEffect(() => {
    if (categoryId) {
      fetchProducts();
      api.getCategoryBanners(categoryId).then((res) => {
        if (res.success) setBanners(res.banners || []);
      });
    }
  }, [categoryId, priceRange, selectedRating]);

  const fetchProducts = async () => {
    const p: any = { categoryId, minPrice: 0, maxPrice: priceRange, sort: "latest" };
    if (selectedRating > 0) p.rating = selectedRating;
    const data = await api.getProducts(p);
    if (data.success) {
      setProducts(data.data);
      if (data.data[0]?.categoryId?.categoryname) {
        setCategoryName(data.data[0].categoryId.categoryname);
      }
    }
  };

  const filteredProducts = products.filter((p) =>
    p.productname.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-[#fff2df] min-h-screen">
      <Navbar />
      <div className="bg-amber-700 text-white px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span>Home</span>
          <span>/</span>
          <span className="capitalize">{categoryName}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6 gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center gap-2 bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            <span>{sidebarOpen ? "✕" : "☰"}</span>
            <span className="hidden sm:inline">Filters</span>
          </button>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Find something"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <aside className={`${
            sidebarOpen ? "block" : "hidden"
          } md:block w-full md:w-64 flex-shrink-0`}>
            <div className="text-gray-700 font-bold text-sm mb-4 capitalize">{categoryName} Categories</div>
            <div className="bg-white p-5 rounded-lg mb-4 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">Price Filter</h3>
              <input
                type="range"
                min="0"
                max="5000"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-amber-700"
              />
              <p className="text-sm text-gray-600 mt-2">₹0 — ₹{priceRange}</p>
            </div>
            <div className="bg-white p-5 rounded-lg shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">Product Rating</h3>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((stars) => (
                  <label key={stars} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="rating"
                      checked={selectedRating === stars}
                      onChange={() => setSelectedRating(stars)}
                      className="w-4 h-4 accent-amber-700"
                    />
                    <span>{"⭐".repeat(stars)}</span>
                  </label>
                ))}
                {selectedRating > 0 && (
                  <button onClick={() => setSelectedRating(0)} className="text-xs text-amber-700 hover:underline mt-1">Clear</button>
                )}
              </div>
            </div>
          </aside>

          <main className="flex-1">
            {banners.length > 0 && (
              <div className="bg-white rounded-lg overflow-hidden mb-6 shadow-sm">
                <div className="relative h-56 w-full">
                  <img src={`http://localhost:4000/${banners[0].image}`} alt={banners[0].title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/30 flex items-end p-4">
                    <h2 className="text-lg font-bold text-white">{banners[0].title}</h2>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {filteredProducts.length > 0 ? filteredProducts.map((product) => (
                <Link
                  key={product._id}
                  href={`/product/${product._id}`}
                  className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition block group"
                >
                  <div className="relative w-full h-48 bg-gray-100">
                    <img
                      src={product.variants[0]?.images[0] ? `http://localhost:4000/${product.variants[0].images[0]}` : "/categories/rudra.jpg"}
                      alt={product.productname}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                    <button
                      onClick={(e) => toggleWishlist(e, product._id)}
                      className="absolute top-2 right-2 bg-white rounded-full p-2 hover:bg-gray-100"
                    >
                      {wishlistMap[product._id] ? "❤️" : "🤍"}
                    </button>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-sm mb-1">{product.productname}</h3>
                    <div className="flex items-center gap-1 mb-2">
                      <span className="text-xs">{"⭐".repeat(Math.round(product.rating))}</span>
                      <span className="text-xs text-gray-500">({product.reviews.length})</span>
                    </div>
                    <p className="text-lg font-bold text-amber-700 mb-3">₹{product.price}</p>
                    <button className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 rounded font-medium text-sm">
                      Add to Cart
                    </button>
                  </div>
                </Link>
              )) : (
                <p className="col-span-3 text-center text-gray-600 py-8">No products found</p>
              )}
            </div>
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
