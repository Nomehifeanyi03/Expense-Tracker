import React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import "./Auth.css"
import { useAuth } from '../component/hooks/useAuth'

const Signin = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [token, login, logout] = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    const response = await fetch("http://localhost:3000/auth/signin", {
      method: "POST",
      headers: {
        'Content-Type': "application/json"
      },
      body: JSON.stringify({
        email,
        password
      }),
    })

    const resData = await response.json()

    if (!response.ok) {
      setError(resData.message)
    } else {
      setEmail("")
      setPassword("")
      setError("")
      login(resData.token)
      navigate("/")
    }
  }

  return (
    <div className='form-bg'>
      <h2 className="title">Sign in</h2>

      <div className="form-item">
        <input 
          value={email} 
          onChange={(e) => setEmail(e.target.value)}
          type="text" placeholder='Email' />
        
        <input 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password" placeholder='Password' />
          <button onClick={handleSubmit} className="btn">Submit</button>
      </div>
      <p className="footer-txt">Don't have an account? <a href="signup">Sign Up</a></p>


      {error && (
        <p style={{color: "red"}}>{error}</p>
      )}
    </div>
  )
}

export default Signin
