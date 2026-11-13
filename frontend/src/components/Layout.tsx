import { useState } from "react"
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom"
import {
  BookOpen,
  Compass,
  LayoutDashboard,
  Award,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  ShieldCheck,
  Users,
} from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { Logo, ErrorBox } from "./UI"

export function Layout() {
  const { user, logout, error: authError } = useAuth()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()
  const leave = async () => {
    try {
      await logout()
      navigate("/")
    } catch (err) {
      setError((err as Error).message)
    }
  }
  return (
    <div className="app-shell">
      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Fechar navegação"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <div className="sidebar-logo">
          <Logo />
          <button
            className="icon-button mobile-only"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>
        <div className="workspace-label">
          <span className="online-dot" /> SEU ESPAÇO DE APRENDIZADO
        </div>
        <nav aria-label="Navegação principal" onClick={() => setOpen(false)}>
          <NavLink to="/painel">
            <LayoutDashboard size={19} />
            Visão geral
          </NavLink>
          <NavLink to="/" end>
            <Compass size={19} />
            Explorar cursos
            <span className="nav-dot" />
          </NavLink>
          <NavLink to="/meus-cursos">
            <BookOpen size={19} />
            Meus cursos
          </NavLink>
          <NavLink to="/certificados">
            <Award size={19} />
            Certificados
          </NavLink>
          {user?.role === "ADMIN" && (
            <>
              <span className="nav-label">ADMINISTRAÇÃO</span>
              <NavLink to="/gestao">
                <ShieldCheck size={19} />
                Gerenciar cursos
              </NavLink>
              <NavLink to="/alunos">
                <Users size={19} />
                Alunos
              </NavLink>
            </>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-symbol">↗</span>
            <h3>
              Um passo por dia.
              <br />
              Novas possibilidades.
            </h3>
            <p>Seu próximo capítulo começa com o que você aprende hoje.</p>
            <Link to="/ajuda">
              Conheça a Vereda <ArrowUpRight size={15} />
            </Link>
          </div>
          <nav aria-label="Conta e ajuda" onClick={() => setOpen(false)}>
            <NavLink to="/ajuda">
              <HelpCircle size={19} />
              Central de ajuda
            </NavLink>
            <NavLink to="/perfil">
              <Settings size={19} />
              Minha conta
            </NavLink>
          </nav>
          <div className="sidebar-copyright">
            VEREDA © 2026<span>Feito para seguir em frente.</span>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-only"
              aria-label="Abrir menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <Menu />
            </button>
            <span className="topbar-caption">
              Aprender abre caminhos<span>Seu próximo passo está aqui.</span>
            </span>
          </div>
          <div className="topbar-right">
            <span className="free-label">
              <span className="online-dot" />
              Aprendizado gratuito
            </span>
            {user ? (
              <>
                <Link to="/perfil" className="user-link">
                  <span className="avatar">
                    {user.full_name
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")}
                  </span>
                  <span>
                    {user.full_name.split(" ")[0]}
                    <small>{user.role === "ADMIN" ? "Administrador" : "Estudante"}</small>
                  </span>
                </Link>
                <button className="icon-button" onClick={leave} aria-label="Sair da conta">
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <Link className="button small" to="/entrar">
                Entrar <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        </header>
        <main id="conteudo" className="main-content">
          {(error || authError) && <ErrorBox message={error || authError} />}
          <Outlet />
        </main>
        <footer className="page-footer">
          <span>Conhecimento para ir além.</span>
          <Link to="/ajuda">Sobre a plataforma</Link>
          <span>Vereda · 2026</span>
        </footer>
      </div>
    </div>
  )
}
