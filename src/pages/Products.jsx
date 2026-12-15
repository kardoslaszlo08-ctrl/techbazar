import React, { useState, useEffect, useContext, useMemo } from 'react'
import { getProductsRealtime } from '../api'
import { CategContext } from '../context/CategContext'
import { ProductCard } from '../components/ProductCard'

export const Products = () => {
  const { categories } = useContext(CategContext)
  const [products, setProducts] = useState([])
  const [categoryId, setCategoryId] = useState("")
  const [searchedTitle, setSearchedTitle] = useState("")

  useEffect(() => {
    const unsubscribe = getProductsRealtime(setProducts, { categoryId })
    return () => unsubscribe()
  }, [categoryId])

  const filteredProducts = useMemo(() => {
    const term = searchedTitle.trim().toLowerCase()
    if (!term) return products
    return products.filter(p => p.product_name?.toLowerCase().includes(term))
  }, [products, searchedTitle])

  return (
    <section className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Hirdetések</h1>

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <input
          type="text"
          placeholder="Keresés a terméknevek között..."
          className="input w-full"
          value={searchedTitle}
          onChange={(e) => setSearchedTitle(e.target.value)}
        />
        <select className="select w-full sm:w-64" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Minden kategória</option>
          {categories && categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {filteredProducts.length === 0 ? (
        <p className="text-gray-600">Nincs a feltételeknek megfelelő hirdetés.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {filteredProducts.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  )
}