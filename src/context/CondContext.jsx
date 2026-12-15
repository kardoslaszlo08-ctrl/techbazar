import React from 'react'
import { createContext } from 'react'
import { getConditions } from '../api'
import { useState } from 'react'
import { useEffect } from 'react'

export const CondContext = createContext()

export const CondProvider = ({children}) => {
    const [conditions, setConditions] = useState(null)
    useEffect(() => {
        getConditions().then(setConditions)

    }, [])
    
  return (
    <CondContext.Provider value={{conditions, setConditions}}>
        {children}
    </CondContext.Provider>
  )
}
