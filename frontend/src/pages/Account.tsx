import { useState } from "react"
import { Save, UserRound } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { api, body, date } from "../lib/api"
import { PageTitle, ErrorBox } from "../components/UI"
import type { User } from "../types"

export function Account() {
  const { user, setUser } = useAuth()
  const [name, setName] = useState(user?.full_name ?? "")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError("")
    setMessage("")
    try {
      setUser(await api<User>("/me", { method: "PATCH", body: body({ full_name: name }) }))
      setMessage("Nome atualizado. Os próximos certificados usarão esse nome.")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageTitle eyebrow="SEU ESPAÇO" title="Minha conta">
        Mantenha seu nome atualizado para as próximas conquistas.
      </PageTitle>
      <div className="account-grid">
        <form className="panel account-form" onSubmit={save}>
          <div className="panel-heading">
            <UserRound size={22} />
            <h2>Seus dados</h2>
          </div>
          {error && <ErrorBox message={error} />}
          {message && (
            <div className="alert success" role="status">
              {message}
            </div>
          )}
          <label>
            Nome completo
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              minLength={3}
              maxLength={100}
            />
          </label>
          <label>
            E-mail
            <input value={user?.email} readOnly />
          </label>
          <p className="muted">
            O e-mail identifica sua conta e não pode ser alterado por esta tela.
          </p>
          <button className="button" disabled={busy}>
            <Save size={17} />
            {busy ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
        <aside className="panel account-info">
          <span className="avatar large">{user?.full_name[0]}</span>
          <h2>{user?.full_name}</h2>
          <p>{user?.role === "ADMIN" ? "Administrador" : "Estudante Vereda"}</p>
          <hr />
          <p>
            Por aqui desde
            <br />
            <strong>{user && date(user.created_at)}</strong>
          </p>
          <small>Certificados já emitidos preservam o nome registrado na data da conclusão.</small>
        </aside>
      </div>
    </>
  )
}
