import { useState } from 'react'
import HomePage from './pages/HomePage.tsx'
import Login from './components/Login.tsx'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div>
    <HomePage/>
    <Login/>
    </div>
  )
}

export default App
