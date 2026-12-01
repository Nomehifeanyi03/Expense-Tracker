import React from 'react'
import './App.css'
import Navbar from './component/Navbar'
import { Routes, Route } from "react-router-dom";
import Display from './component/Display';
import Signin from './pages/Signin';
import Signup from './pages/Signup';
import Footer from './component/Footer';

const App = () => {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path='/' element={<Display />} />
        <Route path='/signin' element={<Signin />} />
        <Route path='/signup' element={<Signup />} /> 
      </Routes>

      <Footer />
    </>
  )
}

export default App
