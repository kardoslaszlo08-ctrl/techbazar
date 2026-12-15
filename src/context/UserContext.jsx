import { deleteUser, GoogleAuthProvider, onAuthStateChanged, reauthenticateWithPopup, signOut, updateProfile } from 'firebase/auth'
import { uploadImage } from '../cloudinaryUtils'
import { deleteAvatar, updateAvatar } from '../api'
import React from 'react'
import { createContext } from 'react'
import { auth } from '../firebase'
import { useState } from 'react'
import { useEffect } from 'react'

export const UserContext = createContext()

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser)
            setLoading(false)
        })
        return () => unsubscribe()
    }, [])

    const logoutUser = async () => {
        await signOut(auth)
    }

    //profilkép módosítása:
    const updateUser = async (file) => {
        const uploadResult = await uploadImage(file)
        if (!uploadResult) throw new Error("Nem sikerült feltölteni a képet.")
        await updateProfile(auth.currentUser, { photoURL: uploadResult.url })
        //a public_id-t el kell tárolni, hogy később törölni lehessen a képet
        await updateAvatar(auth.currentUser.uid, uploadResult.public_id)
        setUser({ ...auth.currentUser })
    }

    //fiók törlése:
    const deleteAccount = async () => {
        //törlés előtt újra be kell jelentkezni
        await reauthenticateWithPopup(auth.currentUser, new GoogleAuthProvider())
        await deleteAvatar(auth.currentUser.uid)
        await deleteUser(auth.currentUser)
    }

    return (
        <UserContext.Provider value={{user,logoutUser, updateUser, deleteAccount, isLoggedIn:!!user, loading}}>
            {children}
        </UserContext.Provider>
    )
}
