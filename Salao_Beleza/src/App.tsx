import { Outlet } from "react-router-dom"

import { ToastContainer, Slide } from 'react-toastify'
import "react-toastify/dist/ReactToastify.css"

import Navbar from "./components/layout/Navbar"
import Footer from "./components/layout/Footer"

function App() {

  return (
    <>
      <div className="flex flex-col min-h-screen">
        <Navbar/>

        <main className="flex-1">
          <Outlet/>
        </main>
        
        <Footer/>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        limit={1}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        transition={Slide}
      />
    </>
  )
}

export default App
