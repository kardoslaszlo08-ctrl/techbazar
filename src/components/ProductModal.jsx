import { useContext, useEffect, useState } from "react"
import { Link } from "react-router"
import { UserContext } from "../context/UserContext"
import { getUserById } from "../api"

export const ProductModal = ({ product, categoryName, conditionName, onClose }) => {
  const { user, isLoggedIn } = useContext(UserContext)
  const [seller, setSeller] = useState(null)
  const [sellerLoading, setSellerLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const images = product.images || []
  const isOwn = user?.uid === product.uid
  const postedAt = product.createdAt?.toDate?.().toLocaleDateString("hu-HU")

  useEffect(() => {
    if (!isLoggedIn) return
    let cancelled = false
    setSellerLoading(true)
    getUserById(product.uid).then(data => {
      if (!cancelled) {
        setSeller(data)
        setSellerLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [isLoggedIn, product.uid])

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const mailto = seller?.email
    ? `mailto:${seller.email}?subject=${encodeURIComponent(`Érdekel: ${product.product_name}`)}&body=${encodeURIComponent(`Szia!\n\nÉrdeklődöm a(z) "${product.product_name}" hirdetésed iránt.\n`)}`
    : null

  return (
    <div className="modal modal-open" onClick={onClose}>
      <div className="modal-box w-11/12 max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={onClose}>✕</button>

        <h3 className="text-xl font-bold pr-8">{product.product_name}</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <div className="w-full h-64 bg-base-200 rounded flex items-center justify-center overflow-hidden">
              <img
                src={images[activeIndex]?.url || "/noimage.png"}
                alt={product.product_name}
                className="max-w-full max-h-full object-contain"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 mt-2 flex-wrap">
                {images.map((img, i) => (
                  <img
                    key={img.public_id}
                    src={img.url}
                    alt=""
                    onClick={() => setActiveIndex(i)}
                    className={`h-14 w-14 object-cover rounded cursor-pointer border-2 ${i === activeIndex ? "border-primary" : "border-transparent"}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-2xl font-bold">{Number(product.price).toLocaleString("hu-HU")} Ft</p>
            <div className="flex gap-2 flex-wrap">
              {categoryName && <span className="badge badge-outline">{categoryName}</span>}
              {conditionName && <span className="badge badge-outline">{conditionName}</span>}
            </div>
            {postedAt && <p className="text-sm text-gray-500">Feladva: {postedAt}</p>}
            <p className="whitespace-pre-wrap text-gray-700 pt-2">{product.description}</p>
          </div>
        </div>

        <div className="divider">Eladó</div>

        {!isLoggedIn ? (
          <div className="text-center space-y-2">
            <p className="text-gray-600">Az eladó adatait és a kapcsolatfelvételt csak bejelentkezett felhasználók látják.</p>
            <Link to="/login" className="btn btn-primary btn-sm" onClick={onClose}>Bejelentkezés</Link>
          </div>
        ) : sellerLoading ? (
          <div className="text-center"><span className="loading loading-spinner text-primary"></span></div>
        ) : !seller ? (
          <p className="text-gray-600">Az eladó adatai nem érhetők el.</p>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="avatar">
                <div className="w-12 rounded-full bg-base-200">
                  {seller.photo && <img src={seller.photo} alt={seller.name} referrerPolicy="no-referrer" />}
                </div>
              </div>
              <div>
                <p className="font-bold">{seller.name}</p>
                <p className="text-sm text-gray-600">{seller.email}</p>
              </div>
            </div>
            {isOwn ? (
              <span className="badge badge-info">Ez a te hirdetésed</span>
            ) : (
              mailto && <a href={mailto} className="btn btn-primary">E-mail küldése</a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}