import React from 'react'
import { createContext } from 'react'
import { getCategories } from '../api'
import { useState } from 'react'
import { useEffect } from 'react'

export const CategContext = createContext()

export const CategProvider = ({children}) => {
    const [categories, setCategories] = useState(null)
    useEffect(() => {
        getCategories().then(setCategories)

    }, [])
    
  return (
    <CategContext.Provider value={{categories, setCategories}}>
        {children}
    </CategContext.Provider>
  )
}
