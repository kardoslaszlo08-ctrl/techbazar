import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import React from 'react'
import { useNavigate } from 'react-router'
import { auth } from '../firebase'
import { saveUser } from '../api'

const provider = new GoogleAuthProvider()

export const Login = () => {
  const navigate = useNavigate()
  const handleLogin = async () =>{
    try {
      const result = await signInWithPopup(auth, provider)
      const success= await saveUser(result.user)
      if (success)
      navigate('/')
    else console.log('Sikertelen mentés a users-be!')

    } catch (error) {
      console.log("Bejelentkezési hiba: ",error)
    }
  }
  return (
    <section className="max-w-sm mx-auto bg-white rounded-lg shadow p-6">
      <h1 className="text-2xl font-bold mb-4 text-center">Bejelentkezés</h1>
      <form className="flex flex-col gap-3">
        <button onClick={handleLogin} type="button" className="bg-fuchsia-600 text-white py-2 rounded-md hover:bg-fuchsia-700 transition-colors">
          Bejelentkezés Google Fiókkal
        </button>
      </form>
    </section>
  )
}
