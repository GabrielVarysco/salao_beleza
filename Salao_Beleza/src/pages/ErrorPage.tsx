import { Link } from "react-router-dom"

import Footer from "@/components/layout/Footer"
import Navbar from "@/components/layout/Navbar"

const ErrorPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex flex-1 items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">404</h1>
          <p className="text-xl text-gray-600 mb-4">Opa! Paginá não encontrada!<br/>Verifique se o link está correto ou volte para o início</p>
          <Link to="/" className="text-pink-500 hover:text-pink-700 underline">Voltar para o Início</Link>
        </div>
      </div>

      <Footer/>
    </div>
  )
}

export default ErrorPage