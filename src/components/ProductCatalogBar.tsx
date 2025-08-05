// components/ProductCatalogBar.tsx
"use client";

import React, { useState, useEffect } from "react";

const CATEGORIES = [
  { label: "HOT", filter: "hot" },
  { label: "SHOES", filter: "shoes" },
  { label: "T-SHIRTS", filter: "tshirts" },
  { label: "PANTS/SHORTS", filter: "pants" },
  { label: "HOODIE/SWEATER", filter: "hoodie" },
  { label: "JACKETS", filter: "jackets" },
  { label: "ACCESSORIES", filter: "accessories" },
  { label: "OTHERS", filter: "others" },
  { label: "TOP50", filter: "top50" },
];

export default function ProductCatalogBar() {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].filter);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/api/products?category=${activeCategory}&limit=40`,
          { cache: "no-store" }
        );
        const data = await res.json();
        setProducts(data || []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeCategory, API_URL]);

  return (
    <section className="w-full px-6 md:px-[180px] py-8 bg-[#0E161D]">
      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.filter}
            onClick={() => setActiveCategory(cat.filter)}
            className={`px-4 py-2 rounded-xl font-semibold transition
              ${
                activeCategory === cat.filter
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Product grid */}
      {loading ? (
        <div className="text-gray-300 text-center py-12">Loading…</div>
      ) : products.length === 0 ? (
        <div className="text-gray-500 text-center py-12">No products.</div>
      ) : (
        <div
          className="grid gap-6"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
          }}
        >
          {products.map((p) => (
            <a
              key={p.id || p.slug}
              href={`/products/${p.slug}`}
              className="block bg-gray-800 rounded-lg p-4 hover:shadow-lg transition"
            >
              <img
                src={p.image || "/placeholder.png"}
                alt={p.title}
                className="w-full h-40 object-cover rounded-md mb-3"
                loading="lazy"
              />
              <h3 className="text-white font-semibold mb-1">{p.title}</h3>
              <div className="text-gray-400 text-sm">
                {p.price ? `¥${p.price}` : "No price"}
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
