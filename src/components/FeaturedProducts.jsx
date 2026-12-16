import { useContext, useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { getProductsRealtime } from "../api"
import { CategContext } from "../context/CategContext"
import { CondContext } from "../context/CondContext"
import { ProductModal } from "./ProductModal"

const COUNT = 5
const INTERVAL = 6000 // ennyi ms-onként cserélődnek a hirdetések
const FADE = 300      // az áttűnés hossza ms-ban

const pickRandom = (list, n) => {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.slice(0, n)
}

// kompakt kártya a kezdőlapra:
const MiniCard = ({ product }) => {
  const { categories } = useContext(CategContext)
  const { conditions } = useContext(CondContext)
  const [open, setOpen] = useState(false)

  const categoryName = categories?.find(c => c.id === product.category_id)?.name
  const conditionName = conditions?.find(c => c.id === product.condition_id)?.name

  return (
    <div className="bg-white rounded-xl shadow p-3 flex flex-col min-w-0">
      <div className="w-full h-24 bg-base-200 rounded flex items-center justify-center overflow-hidden">
        <img
          src={product.images?.[0]?.url || "/noimage.png"}
          alt={product.product_name}
          className="max-w-full max-h-full object-contain"
        />
      </div>

      <h3 className="font-bold text-sm truncate mt-2" title={product.product_name}>{product.product_name}</h3>
      <p className="font-semibold text-primary">{Number(product.price).toLocaleString("hu-HU")} Ft</p>
      {categoryName && <p className="text-xs text-gray-500 truncate">{categoryName}</p>}

      <button className="btn btn-primary btn-xs mt-2 w-full" onClick={() => setOpen(true)}>Érdekel</button>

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

export const FeaturedProducts = () => {
  const [all, setAll] = useState([])
  const [picked, setPicked] = useState([])
  const [visible, setVisible] = useState(true)
  const [paused, setPaused] = useState(false)
  const pickedRef = useRef([])

  useEffect(() => {
    const unsubscribe = getProductsRealtime(setAll)
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    const next = pickRandom(all, COUNT)
    pickedRef.current = next
    setPicked(next)
  }, [all])

  useEffect(() => {
    if (all.length <= COUNT) return
    const timer = setInterval(() => {
      if (paused) return
      if (document.querySelector(".modal-open")) return

      setVisible(false)
      setTimeout(() => {
        let next = pickRandom(all, COUNT)
        const prevIds = pickedRef.current.map(p => p.id).join()
        if (next.map(p => p.id).join() === prevIds) next = pickRandom(all, COUNT)
        pickedRef.current = next
        setPicked(next)
        setVisible(true)
      }, FADE)
    }, INTERVAL)
    return () => clearInterval(timer)
  }, [all, paused])

  if (all.length === 0) return null

  return (
    <section
      className="w-full mt-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold whitespace-nowrap">Ajánlott hirdetések</h2>
        <Link to="/products" className="btn btn-ghost btn-sm whitespace-nowrap">Mind megtekintése →</Link>
      </div>

      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 transition-opacity ease-in-out"
        style={{ opacity: visible ? 1 : 0, transitionDuration: `${FADE}ms` }}
      >
        {picked.map(p => <MiniCard key={p.id} product={p} />)}
      </div>
    </section>
  )
}