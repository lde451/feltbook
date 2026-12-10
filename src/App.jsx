import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import FeltDefs from './components/FeltDefs.jsx'
import Editor from './pages/Editor.jsx'
import Viewer from './pages/Viewer.jsx'

function Home() {
  return (
    <main className="felt-bg felt-bg--green home">
      <section className="felt-card stitched home__card">
        <h1 className="home__title">펠트북</h1>
        <p className="home__lead">한 땀 한 땀 꾸미는 우리만의 포토북</p>
        <Link className="felt-button stitched" to="/edit">
          펠트북 만들기
        </Link>
      </section>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <FeltDefs />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/edit" element={<Editor />} />
        <Route path="/view" element={<Viewer />} />
      </Routes>
    </BrowserRouter>
  )
}
