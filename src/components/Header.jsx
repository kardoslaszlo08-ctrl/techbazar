import React from 'react'
import { NavLink, useNavigate } from 'react-router'
import { GrTechnology } from "react-icons/gr";
import { RiLoginBoxLine, RiLogoutBoxLine, RiUser3Fill } from "react-icons/ri";
import { UserContext } from '../context/UserContext';
import { useContext } from 'react';
import { uploadConditions } from '../temp/uploadConditions';


export const Header = () => {
  const { user, logoutUser, isLoggedIn } = useContext(UserContext)
  const navigate = useNavigate()

  isLoggedIn && console.log(user)

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md ${isActive ? "bg-fuchsia-100 text-fuchsia-700" : "text-gray-700 hover:bg-gray-100"
    }`

  const handleLogout = async () => {
    await logoutUser()
    navigate('/')
  }

  return (
    <header className="bg-white shadow-sm">
      <div className="flex items-center justify-between px-4 py-3">

        <NavLink to="/" className="flex items-center gap-2 text-2xl font-bold text-fuchsia-600">
          <GrTechnology />
          <span className="hidden sm:inline">TechBazár</span>
        </NavLink>

        <nav className="flex items-center gap-2">
          <NavLink to="/" className={navLinkClass}>Kezdőlap</NavLink>
          <NavLink to="/products" className={navLinkClass}>Termékek</NavLink>
          {isLoggedIn && <NavLink to="/add-product" className={navLinkClass}>Hirdetés feladása</NavLink>}
          {isLoggedIn ?
            <>
              <NavLink to="/profile" className="flex flex-1 gap-2 items-center rounded-full">
                <p className='font-semibold'>{user.displayName}</p>
                {user.photoURL ? <img alt="user" src={user.photoURL} referrerPolicy="no-referrer" className='rounded-full size-10 object-cover' /> : <RiUser3Fill />}
              </NavLink>
              <button onClick={handleLogout}><RiLogoutBoxLine /> </button>
            </> :
            <NavLink to="/login" className={navLinkClass}><RiLoginBoxLine/> </NavLink>}
        </nav>

      </div>
    </header>
  )
}
