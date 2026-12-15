import React from 'react'
import * as FaIcons from 'react-icons/fa6'
import { FaQuestion } from 'react-icons/fa'

const colors = [
  'bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-200',
  'bg-sky-100 text-sky-700 hover:bg-sky-200',
  'bg-amber-100 text-amber-700 hover:bg-amber-200',
  'bg-emerald-100 text-emerald-700 hover:bg-emerald-200',
  'bg-rose-100 text-rose-700 hover:bg-rose-200',
  'bg-violet-100 text-violet-700 hover:bg-violet-200',
]

export const CategoryCard = ({ category, index = 0, onClick }) => {
  const ReactIcon = FaIcons[category.icon] || FaQuestion
  const color = colors[index % colors.length]

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl p-4 text-left shadow-sm transition cursor-pointer hover:-translate-y-0.5 hover:shadow-md ${color}`}
    >
      <ReactIcon size={35} />
      <h2 className="mt-3 font-bold text-lg">{category.name}</h2>
      <p className="text-sm text-gray-700">{category.description}</p>
    </button>
  )
}
