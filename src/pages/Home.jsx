import React, { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { getCategories } from '../api'
import { CategoryCard } from '../components/CategoryCard'
import { useContext } from 'react'
import { CategContext } from '../context/CategContext'

export const Home = () => {
  const {categories, setCategories} = useContext(CategContext)
  const navigate = useNavigate()
  return (
    <section className="text-center py-16">
      <h1 className="text-4xl font-bold text-fuchsia-600 mb-4">Üdv a TechBazáron!</h1>
      <p className="text-gray-600 mb-8">Vedd és add a használt teches cuccokat egyszerűen.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {categories?.map((category, i) => (
          <CategoryCard
            key={category.id}
            category={category}
            index={i}
            onClick={() => navigate(`/products?category=${category.id}`)}
          />
        ))}
      </div>
    </section>
  )
}
