import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import {Route, Routes}  from "react-router-dom"
import AudioRecorder from "./components/AudioRecorder"

const App=()=>(


  <Routes>

<Route  path="/"  element={<AudioRecorder/>}/>


  </Routes>



)

export default App
