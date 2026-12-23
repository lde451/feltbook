import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import FeltDefs from './components/FeltDefs.jsx'
import FeltLogo from './components/FeltLogo.jsx'
import Intro from './components/Intro.jsx'
import Editor from './pages/Editor.jsx'
import Viewer from './pages/Viewer.jsx'
import Login from './pages/Login.jsx'
import Books from './pages/Books.jsx'
import { LegalLinks, Privacy, Terms } from './pages/Legal.jsx'
import { AuthProvider, RequireAuth, useAuth } from './lib/auth.jsx'

function Home() {
  const { session } = useAuth()
  const startLink = (
    <Link className="felt-button stitched" to={session ? '/books' : '/login'}>
      펠트북 만들기
    </Link>
  )
  return (
    <main className="felt-bg felt-bg--green home home--intro">
      <div className="home__first">
        <section className="felt-card stitched home__card">
          <h1 className="home__title"><FeltLogo /></h1>
          <p className="home__lead">한 땀 한 땀 꾸미는 우리만의 포토북</p>
          {startLink}
          <LegalLinks />
        </section>
        <a className="home__more" href="#intro">펠트북이 뭐예요?</a>
      </div>
      <Intro startLink={startLink} />
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FeltDefs />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/b/:shareId" element={<Viewer />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/books" element={<RequireAuth><Books /></RequireAuth>} />
          <Route path="/edit/:id" element={<RequireAuth><Editor /></RequireAuth>} />
          <Route path="/view/:id" element={<RequireAuth><Viewer /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
