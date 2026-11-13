import { useState } from "react"
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom"
import { ArrowRight, ArrowLeft, Eye, EyeOff, CircleCheck } from "lucide-react"
import { Logo, ErrorBox } from "../components/UI"
import { useAuth } from "../context/AuthContext"
import { api, body } from "../lib/api"
import type { User } from "../types"

export function Auth({ register = false }: { register?: boolean }) {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const rawNext = params.get("next") ?? "/painel"
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/painel"
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [visible, setVisible] = useState(false)
  if (user) return <Navigate to={next} replace />
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError("")
    const fields = new FormData(event.currentTarget)
    try {
      const result = await api<{ user: User }>(`/auth/${register ? "register" : "login"}`, {
        method: "POST",
        body: body(Object.fromEntries(fields)),
      })
      setUser(result.user)
      navigate(next, { replace: true })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="auth-page">
      <section className="auth-story">
        <Logo light />
        <div>
          <span className="eyebrow">SEU FUTURO TEM MUITOS CAMINHOS</span>
          <h1>
            O próximo
            <br />
            pode começar
            <br />
            <em>com uma aula.</em>
          </h1>
          <p>
            Conhecimento acessível para construir
            <br />o que vem depois.
          </p>
        </div>
        <img src="/images/study.jpg" alt="Mesa de estudos com livros e materiais" />
        <span className="auth-story-footer">
          <CircleCheck size={18} /> Aprendizado gratuito, de verdade.
        </span>
      </section>
      <section className="auth-form-wrap">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          Voltar para os cursos
        </Link>
        <div className="auth-form">
          <span className="eyebrow">BEM-VINDO À VEREDA</span>
          <h1>{register ? "Comece seu caminho." : "Bom ter você por aqui."}</h1>
          <p>
            {register
              ? "Crie sua conta e encontre algo novo para aprender."
              : "Entre para continuar de onde parou."}
          </p>
          {error && <ErrorBox message={error} />}
          <form onSubmit={submit}>
            {register && (
              <label>
                Nome completo
                <input
                  name="full_name"
                  autoComplete="name"
                  placeholder="Como podemos chamar você?"
                  required
                  minLength={3}
                  maxLength={100}
                />
              </label>
            )}
            <label>
              E-mail
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="voce@exemplo.com"
                required
                maxLength={200}
              />
            </label>
            <label>
              Senha
              <div className="password-field">
                <input
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete={register ? "new-password" : "current-password"}
                  placeholder={register ? "Pelo menos 8 caracteres" : "Sua senha"}
                  required
                  minLength={register ? 8 : 1}
                  maxLength={72}
                />
                <button
                  type="button"
                  aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
            <button className="button full" disabled={busy}>
              {busy ? "Aguarde..." : register ? "Criar minha conta" : "Entrar na minha conta"}
              <ArrowRight size={18} />
            </button>
          </form>
          <p className="auth-switch">
            {register ? "Já tem uma conta?" : "Ainda não tem conta?"}{" "}
            <Link to={`${register ? "/entrar" : "/cadastro"}?next=${encodeURIComponent(next)}`}>
              {register ? "Entrar" : "Cadastre-se gratuitamente"}
            </Link>
          </p>
          {!register && (
            <details className="demo-access">
              <summary>Acessos para demonstração</summary>
              <p>
                Aluno: <strong>aluno@vereda.local</strong>
                <br />
                Administração: <strong>admin@vereda.local</strong>
                <br />
                Senha: <strong>Vereda@2026</strong>
              </p>
              <small>Contas disponíveis na instalação local de demonstração.</small>
            </details>
          )}
          <p className="auth-privacy">
            Seu nome, e-mail e progresso são usados para sua conta e seus certificados. Saiba mais
            na <Link to="/ajuda">central de ajuda</Link>.
          </p>
        </div>
        <div className="auth-foot">Vereda © 2026 · Conhecimento para ir além.</div>
      </section>
    </div>
  )
}
