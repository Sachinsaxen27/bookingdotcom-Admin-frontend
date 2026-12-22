import React, { useState, useEffect } from 'react'
import NavBar from './Component/Navbar'
import { BrowserRouter as Router, Routes, Route ,Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import Loading from './Modal/Loading'
import LoginPage from './Component/Login-SignUp/LoginPage'
import SignUpPage from './Component/Login-SignUp/SignUpPage'
import HomeScreen from './Component/Dashboard/HomeScreen'
function App() {
  const [isLoading, setIsloading] = useState(true)
  useEffect(() => {
    setTimeout(() => {
      setIsloading(false)
    }, 2000)
  }, [])
  return (
    <>
      {isLoading ? <Loading text="Loading the App" />
        : <Router>
          <NavBar />
          <Routes>
            <Route
              path="/"
              element={<Navigate to="/admin/login" replace />}
            />
            <Route path="/admin/login" element={<LoginPage />} />
            <Route path='/admin/signup' element={<SignUpPage/>}/>
            <Route exact path='/admin/dashboard' element={<HomeScreen/>}/>
          </Routes>
        </Router>}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  )
}

export default App
