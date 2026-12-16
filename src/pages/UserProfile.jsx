import React from 'react'
import { useContext } from 'react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { RiUser3Fill } from "react-icons/ri"
import Swal from 'sweetalert2'
import { UserContext } from '../context/UserContext'

export const UserProfile = () => {
  const { user, isLoggedIn, loading, updateUser, deleteAccount } = useContext(UserContext)
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  if (loading) return null
  if (!isLoggedIn) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) return
    setSaving(true)
    try {
      await updateUser(file)
      Swal.fire({ icon: "success", title: "Sikeres profil módosítás!" })
    } catch (error) {
      console.log("Hiba a profil frissítés során:", error);
      Swal.fire({ icon: "error", title: "Hiba a profil frissítés során.", text: error.message })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm("Biztosan törölni szeretnéd a fiókodat?")) return
    try {
      await deleteAccount()
      navigate('/')
    } catch (error) {
      console.log("Hiba a fiók törlése során:", error);
      Swal.fire({ icon: "error", title: "Nem sikerült törölni a fiókot.", text: error.message })
    }
  }

  return (
    <section className="max-w-sm mx-auto text-center space-y-4">
      <h1 className="text-2xl font-bold">Profil módosítása</h1>

      <div className="flex flex-col items-center gap-2">
        <p className="font-semibold">Felhasználó név: {user.displayName}</p>
        <p>Email cím: {user.email}</p>
        {user.photoURL ? <img alt="user" src={user.photoURL} referrerPolicy="no-referrer" className="rounded-full size-24 object-cover" /> : <RiUser3Fill className="size-24" />}
      </div>

      <Link to="/my-products" className="btn btn-primary btn-outline w-full">Hirdetéseim kezelése</Link>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4">
        <label className="label">Új profilkép</label>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="file-input w-full" />
        <button type="submit" disabled={saving} className="btn btn-primary w-full">
          {saving ? "Feltöltés..." : "Profil frissítése"}
        </button>
      </form>

      <button onClick={handleDelete} className="btn btn-error">Fiók törlése</button>
    </section>
  )
}