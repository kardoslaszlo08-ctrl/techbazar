import { useContext, useState } from "react"
import { Link } from "react-router"
import { CategContext } from "../context/CategContext"
import { CondContext } from "../context/CondContext"
import { UserContext } from "../context/UserContext"
import { ProductImages } from "./ProductImages"
import { ProductModal } from "./ProductModal"

export const ProductCard = ({ product }) => {
  const { categories } = useContext(CategContext)
  const { conditions } = useContext(CondContext)
  const { user } = useContext(UserContext)
  const [open, setOpen] = useState(false)

  const categoryName = categories?.find(c => c.id === product.category_id)?.name
  const conditionName = conditions?.find(c => c.id === product.condition_id)?.name
  const isOwn = user?.uid === product.uid

  return (
    <div className="bg-white rounded-xl shadow p-4 h-full flex flex-col">
      <ProductImages images={product.images} />

      <h2 className="font-bold line-clamp-2 min-h-[3rem]">{product.product_name}</h2>
      <p className="text-lg">{Number(product.price).toLocaleString("hu-HU")} Ft</p>

      <p className="text-sm text-gray-600 mt-2 line-clamp-2 min-h-[2.5rem]">{product.description}</p>

      <div className="mt-auto pt-3 space-y-3">
        <div className="flex gap-2 flex-wrap">
          {categoryName && <span className="badge badge-outline">{categoryName}</span>}
          {conditionName && <span className="badge badge-outline">{conditionName}</span>}
        </div>
        <div className="flex gap-2">
          <button className="btn btn-primary btn-sm flex-1" onClick={() => setOpen(true)}>Érdekel</button>
          {isOwn && (
            <Link to={`/edit-product/${product.id}`} className="btn btn-outline btn-sm flex-1">Szerkesztés</Link>
          )}
        </div>
      </div>

      {open && (
        <ProductModal
          product={product}
          categoryName={categoryName}
          conditionName={conditionName}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  )
}