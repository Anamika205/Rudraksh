"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../../lib/api";

interface Category {
  _id: string;
  categoryname: string;
  catimage: string;
}

export default function CategorySection() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api.getCategories().then((data) => {
      if (data.success) setCategories(data.categories);
    });
  }, []);
  return (
    <section className="bg-[#FFF2DF] pb-16">
      <div className="max-w-7xl mx-auto px-6">

        <div className="flex items-end justify-between mb-8 font-black ">
          <div>
            <h3 className="text-2xl font-semibold text-amber-800">Shop by Category</h3>
            {/* <h3 className="text-2xl font-bold text-amber-800"></h3> */}
            {/* <p className="text-x-l text-gray-600">
              hand-selected for spiritual seekers
            </p> */}
          </div>

          <Link href="/category" className="text-sm underline cursor-pointer hover:text-amber-800">
            See All Category
          </Link>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-2">
          {categories.slice(0, 5).map((item) => (
            <Link
              key={item._id}
              href={`/category/${item._id}`}
              className="min-w-[220px] h-[260px] rounded-xl overflow-hidden relative group"
            >
              <img
                src={`http://localhost:4000/${item.catimage}`}
                alt={item.categoryname}
                className="w-full h-full object-cover group-hover:scale-105 transition"
              />

              <div className="absolute bottom-4 left-4 text-white text-sm font-medium">
                {item.categoryname}
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
