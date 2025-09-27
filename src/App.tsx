import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import GeneratePage from './pages/GeneratePage'
import TemplatesPage from './pages/TemplatesPage'
import './App.css'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/generate" element={<GeneratePage />} />
        <Route path="/templates" element={<TemplatesPage />} />
      </Routes>
    </Layout>
  )
}

export default App