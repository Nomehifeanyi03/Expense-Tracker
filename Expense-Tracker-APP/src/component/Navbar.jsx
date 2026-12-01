import React from 'react'
import "./Navbar.css"
import{ Link } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'

const Navbar = () => {
  const [token, login, logout] = useAuth()

  return (
    <div className='summary'>
        <div className="logo" >
            <Link to ="/" onClick={() => window.location.href = "/"}>Summary App</Link> 
        </div>

        <div className="nav-links">
          <>
            <button onClick={() => {
              console.log(token)
              logout()}}>Sign out</button>
          </>
            <Link to='/signup'>SignUp</Link>
            <Link to='/signin'>SignIn</Link>
        </div>
    </div>
  )
}

export default Navbar
