import React, { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router'
import Swal from 'sweetalert2'
import { UserContext } from '../context/UserContext'
import { CategContext } from '../context/CategContext'
import { getMyProductsRealtime, deleteProduct } from '../api'

export const MyProducts = () => {
  const { user } = useContext(UserContext)
  const { categories } = useContext(CategContext)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    const unsubscribe = getMyProductsRealtime(user.uid, (list) => {
      // legújabb elöl (a createdAt a mentés pillanatában még üres lehet):
      list.sort((a, b) => (b.createdAt?.seconds ?? Infinity) - (a.createdAt?.seconds ?? Infinity))
      setProducts(list)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [user.uid])

  const handleDelete = async (product) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Biztosan törlöd a hirdetést?",
      text: `„${product.product_name}” a képeivel együtt véglegesen törlődik.`,
      showCancelButton: true,
      confirmButtonText: "Igen, törlöm",
      cancelButtonText: "Mégse",
      confirmButtonColor: "#d33",
    })
    if (!result.isConfirmed) return

    setDeletingId(product.id)
    try {
      await deleteProduct(product)
      Swal.fire({
        icon: "success",
        title: "A hirdetés törölve.",
        timer: 1500,
        timerProgressBar: true,
        showConfirmButton: false,
      })
    } catch (error) {
      console.log(error)
      Swal.fire({ icon: "error", title: "A törlés nem sikerült." })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="max-w-4xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Hirdetéseim</h1>
        <Link to="/add-product" className="btn btn-primary btn-sm">Új hirdetés</Link>
      </div>

      {loading ? (
        <div className="text-center p-8"><span className="loading loading-spinner text-primary"></span></div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-6 text-center space-y-2">
          <p className="text-gray-600">Még nem adtál fel hirdetést.</p>
          <Link to="/add-product" className="btn btn-primary btn-sm">Hirdetés feladása</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map(p => {
            const categoryName = categories?.find(c => c.id === p.category_id)?.name
            const postedAt = p.createdAt?.toDate?.().toLocaleDateString("hu-HU")
            return (
              <div key={p.id} className="bg-white rounded-xl shadow p-3 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="w-full sm:w-28 h-24 shrink-0 bg-base-200 rounded flex items-center justify-center overflow-hidden">
                  <img
                    src={p.images?.[0]?.url || "/noimage.png"}
                    alt={p.product_name}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="font-bold truncate">{p.product_name}</h2>
                  <p className="text-lg">{Number(p.price).toLocaleString("hu-HU")} Ft</p>
                  <div className="flex gap-2 items-center flex-wrap text-sm text-gray-500">
                    {categoryName && <span className="badge badge-outline">{categoryName}</span>}
                    {postedAt && <span>Feladva: {postedAt}</span>}
                    <span>{p.images?.length || 0} kép</span>
                  </div>
                </div>

                <div className="flex gap-2 sm:flex-col">
                  <Link to={`/edit-product/${p.id}`} className="btn btn-outline btn-sm flex-1">Szerkesztés</Link>
                  <button
                    className="btn btn-error btn-soft btn-sm flex-1"
                    onClick={() => handleDelete(p)}
                    disabled={deletingId === p.id}
                  >
                    {deletingId === p.id ? <span className="loading loading-spinner loading-xs"></span> : "Törlés"}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}