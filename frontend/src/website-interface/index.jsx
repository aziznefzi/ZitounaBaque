import React from 'react'
import { Route, Routes } from 'react-router-dom'
import About from './pages/About'
import Stats from './pages/Stats'
import Services from './pages/Services'
import Home from './pages/Home'
import FindUs from './pages/FindUs'
import Join from './pages/Join'
import Footer from './pages/Footer'

export default function WebsiteInterface() {
  return (
    <div>
      <Home/>
      <Stats/>
      <Services/>
      <About/>
      <FindUs/>
      <Join/>
      <Footer/>
    </div>
  )
}
