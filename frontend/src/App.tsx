import { useEffect, type ReactNode } from "react"
import { BrowserRouter, Navigate, Route, Routes, useLocation, Link } from "react-router-dom"
import { AuthProvider, useAuth } from "./context/AuthContext"
import { Layout } from "./components/Layout"
import { Loading, ErrorBox, Empty } from "./components/UI"
import { Catalog } from "./pages/Catalog"
import { Auth } from "./pages/Auth"
import { Dashboard } from "./pages/Dashboard"
import { CourseDetail } from "./pages/CourseDetail"
import { Learn } from "./pages/Learn"
import { Certificates, CertificateView, ValidateCertificate } from "./pages/Certificates"
import { Account } from "./pages/Account"
import { Help } from "./pages/Help"
import { Admin, Students } from "./pages/Admin"

function Guard({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, loading, error, refresh } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (error) return <ErrorBox message={error} retry={() => void refresh()} />
  if (!user)
    return <Navigate to={`/entrar?next=${encodeURIComponent(location.pathname)}`} replace />
  if (admin && user.role !== "ADMIN")
    return (
      <Empty title="Área da administração">
        Esta página está disponível apenas para administradores.
        <Link to="/painel" className="button">
          Voltar ao meu painel
        </Link>
      </Empty>
    )
  return children
}
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <ScrollToTop />
        <Routes>
          <Route path="/entrar" element={<Auth />} />
          <Route path="/cadastro" element={<Auth register />} />
          <Route element={<Layout />}>
            <Route index element={<Catalog />} />
            <Route path="cursos/:id" element={<CourseDetail />} />
            <Route
              path="painel"
              element={
                <Guard>
                  <Dashboard />
                </Guard>
              }
            />
            <Route
              path="meus-cursos"
              element={
                <Guard>
                  <Dashboard coursesOnly />
                </Guard>
              }
            />
            <Route
              path="aprender/:id"
              element={
                <Guard>
                  <Learn />
                </Guard>
              }
            />
            <Route
              path="certificados"
              element={
                <Guard>
                  <Certificates />
                </Guard>
              }
            />
            <Route path="certificado/:id" element={<CertificateView />} />
            <Route path="validar" element={<ValidateCertificate />} />
            <Route
              path="perfil"
              element={
                <Guard>
                  <Account />
                </Guard>
              }
            />
            <Route path="ajuda" element={<Help />} />
            <Route
              path="gestao"
              element={
                <Guard admin>
                  <Admin />
                </Guard>
              }
            />
            <Route
              path="alunos"
              element={
                <Guard admin>
                  <Students />
                </Guard>
              }
            />
            <Route
              path="*"
              element={
                <Empty title="Esse caminho não existe.">
                  O endereço pode ter mudado. Volte ao catálogo para continuar.
                  <Link className="button" to="/">
                    Explorar cursos
                  </Link>
                </Empty>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
