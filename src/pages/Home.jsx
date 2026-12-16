import React from 'react'
import { useNavigate } from 'react-router'
import { useContext } from 'react'
import { CategoryCard } from '../components/CategoryCard'
import { CategContext } from '../context/CategContext'
import { FeaturedProducts } from '../components/FeaturedProducts'

export const Home = () => {
  const { categories } = useContext(CategContext)
  const navigate = useNavigate()
  return (
    <section className="text-center py-8">
      <h1 className="text-4xl font-bold text-fuchsia-600 mb-4">Üdv a TechBazáron!</h1>
      <p className="text-gray-600 mb-6">Vedd és add a használt teches cuccokat egyszerűen.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {categories?.map((category, i) => (
          <CategoryCard
            key={category.id}
            category={category}
            index={i}
            onClick={() => navigate(`/products?category=${category.id}`)}
          />
        ))}
      </div>

      <FeaturedProducts />
    </section>
  )
}