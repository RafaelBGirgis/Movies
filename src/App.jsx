import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './app.css'
import './Components/Styles/navbar.css'
import './Components/Styles/card.css'
import Navbar from './Components/navbar.jsx'
import Card from './Components/card.jsx'


function App() {
  return (
    <>
      <Navbar />
      <div className="cards-container">
        <Card title="Movie 1" image="https://via.placeholder.com/250x300" description="A great movie" />
        <Card title="Movie 2" image="https://via.placeholder.com/250x300" description="Another great movie" />
        <Card title="Movie 3" image="https://via.placeholder.com/250x300" description="Yet another one" />
        <Card title="Movie 4" image="https://via.placeholder.com/250x300" description="Another great movie" />
        <Card title="Movie 5" image="https://via.placeholder.com/250x300" description="Another great movie" />
      </div>
    </>
  )
}

export default App
