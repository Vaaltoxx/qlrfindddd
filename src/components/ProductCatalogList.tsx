// components/ProductCatalogList.tsx
import { fetchProducts, Product } from '@/lib/products'
import Link from "next/link"

type Props = {
  category: string
}

export default async function ProductCatalogList({ category }: Props) {
  const products = await fetchProducts(category)

  // ⚠️ Met un placeholder si aucun produit
  if (!products.length)
    return <div className="text-white/60 text-xl text-center py-20">No products.</div>

  return (
    <div
      className="w-full mx-auto grid gap-7 items-start"
      style={{
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gridAutoRows: "1fr",
      }}
    >
      {products.map((product) => (
        <div
          key={product.id}
          className="min-w-0 min-h-0 bg-[#181e29e6] rounded-2xl w-full h-[420px] shadow-2xl flex flex-col items-center pb-7 border border-[#23283b] hover:border-[#2176ff99] hover:shadow-blue-700/30 transition-all duration-300 backdrop-blur-[3px] group overflow-hidden relative"
        >
          <Link href={`/products/${product.slug}`} className="block w-full relative">
            {/* Met ici le composant pour l’image principale/slider */}
            <img
              src={typeof product.image === "string" ? product.image : product.image[0]}
              alt="Product"
              className="w-full h-56 object-cover rounded-t-2xl"
              loading="lazy"
            />
          </Link>
          <div className="px-6 mt-4 flex-1 w-full flex flex-col items-center">
            <div className="text-white text-lg md:text-xl font-semibold mb-3 leading-tight text-center"
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {product.title}
            </div>
            <div className="flex flex-col gap-3 w-full mt-auto">
              <div className="flex gap-3 justify-center">
                <span className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-base font-semibold text-[#90cfff]">
                  ￥ {product.price}
                </span>
                <span className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-base font-semibold text-[#7dffae]">
                  Stock: {product.stock}
                </span>
              </div>
              <div className="flex gap-3 mt-5 justify-center w-full">
                <Link href={`/products/${product.slug}`} className="flex-1 py-3 bg-[#232940] text-white rounded-lg text-sm font-semibold border border-[#23283b] hover:bg-[#2176ff]/80 transition text-center">
                  View QC
                </Link>
                <button
                  className="flex-1 py-3 bg-[#2176ff] text-white rounded-lg text-sm font-semibold hover:bg-[#1254b2] transition text-center"
                  // onClick={} // Modal d’achat, plus tard
                >
                  Buy
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
