"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../../lib/api"; // your global api file

// define a minimal Banner type so TypeScript knows the shape of items
interface Banner {
  _id: string;
  image: string;
  title?: string;
}

export default function Hero() {

  const [banners, setBanners] = useState<Banner[]>([]);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        // use the api helper which exposes getBanners
        const res = await api.getBanners("Home");

        // getBanners returns parsed JSON; assume it has a `banners` field
        setBanners(res.banners || []);
      } catch (error) {
        console.error("Banner API error", error);
      }
    };

    fetchBanners();
  }, []);

  return (
    <section className="bg-[#FFF2DF]">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-2 gap-10">

        {/* Left content */}
        <div>
          <h1 className="text-4xl md:text-5xl font-serif text-[#3b2a1f] leading-tight">
            <span className="text-amber-700">Elevate Your Style</span>  <br />
            with Timeless Fashion
          </h1>

          <p className="mt-6 text-sm text-gray-700 max-w-md">
            E-commerce is the process of buying and selling products and services through the internet, and it has completely changed the way people shop and businesses operate. It allows customers to purchase items anytime and from anywhere using a mobile phone, tablet, or computer, without the need to visit a physical store.
            <br /> E-commerce platforms provide a wide variety of products in one place, making it easy for users to compare prices, features, and reviews before making a purchase.
            {/* <br /> Online stores offer multiple payment options such as debit cards, credit cards, UPI, digital wallets, net banking, and even cash on delivery, which increases customer convenience and trust.
            <br />Features like product search, filters, categories, and recommendations help users find exactly what they need in less time.
             */}
          </p>

          <Link href="/category">
            <button className="mt-8 bg-[#2f241c] text-white px-6 py-3 rounded-md text-sm">
              See Products now
            </button>
          </Link>
        </div>

        {/* Right image grid */}
        <div className="grid grid-cols-2 gap-4">

          {[...banners].map((item: Banner, index: number) => {

            const imgUrl = `http://localhost:4000/${item.image}`;

            return (
              <div
                key={item._id}
                className={`rounded-xl overflow-hidden ${index === 4 ? "col-span-2" : ""
                  }`}
              >
                <img
                  src={imgUrl}
                  alt={item.title || "banner"}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
          

        </div>

      </div>
    </section>
  );
}
