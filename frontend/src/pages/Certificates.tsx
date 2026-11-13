import { useState } from "react"
import { Link, useParams, useNavigate } from "react-router-dom"
import { Award, ArrowUpRight, Printer, CheckCircle, Search, ArrowLeft } from "lucide-react"
import { useResource } from "../lib/useResource"
import { date, duration } from "../lib/api"
import { PageTitle, Loading, ErrorBox, Empty, Logo } from "../components/UI"
import type { Certificate } from "../types"

export function Certificates() {
  const { data, error, loading, reload } = useResource<Certificate[]>("/certificates")
  return (
    <>
      <PageTitle eyebrow="APRENDIZADO QUE FICA" title="Suas conquistas">
        Cada certificado conta uma parte do seu caminho.
      </PageTitle>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} retry={reload} />
      ) : data?.length ? (
        <div className="certificate-grid">
          {data.map((item) => (
            <article className="certificate-card" key={item.id}>
              <span className="award-icon">
                <Award size={32} />
              </span>
              <span className="eyebrow">CONCLUSÃO DE CURSO</span>
              <h2>{item.course_title}</h2>
              <p>
                {duration(item.duration_minutes)} · Concluído em {date(item.issued_at)}
              </p>
              <Link className="button secondary" to={`/certificado/${item.id}`}>
                Abrir certificado <ArrowUpRight size={18} />
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <Empty title="Suas conquistas vão aparecer aqui">
          Conclua as aulas e alcance 70% na avaliação para receber seu primeiro certificado.
          <Link className="button" to="/meus-cursos">
            Continuar aprendendo <ArrowUpRight size={18} />
          </Link>
        </Empty>
      )}
      <div className="verify-note">
        <CheckCircle size={20} />
        <p>Os certificados possuem um código único para consulta pública de autenticidade.</p>
        <Link to="/validar" className="text-link">
          Validar um certificado <ArrowUpRight size={16} />
        </Link>
      </div>
    </>
  )
}
export function CertificateView() {
  const { id } = useParams()
  const { data, error, loading, reload } = useResource<Certificate>(`/certificates/${id}`)
  if (loading) return <Loading />
  if (error || !data)
    return <ErrorBox message={error || "Certificado não encontrado."} retry={reload} />
  return (
    <>
      <div className="certificate-controls">
        <Link className="back-link" to="/certificados">
          <ArrowLeft size={16} />
          Certificados
        </Link>
        <button className="button" onClick={() => window.print()}>
          <Printer size={18} />
          Imprimir / salvar PDF
        </button>
      </div>
      <article className="certificate-sheet">
        <div className="certificate-top">
          <Logo />
          <span>EDUCAÇÃO QUE ABRE CAMINHOS</span>
        </div>
        <div className="certificate-center">
          <Award size={52} strokeWidth={1} />
          <span className="eyebrow">CERTIFICADO DE CONCLUSÃO</span>
          <h1>
            Um novo passo.
            <br />
            Uma nova conquista.
          </h1>
          <p>Certificamos que</p>
          <h2>{data.student_name}</h2>
          <p>concluiu o curso</p>
          <h3>{data.course_title}</h3>
          <p>
            com carga de conteúdo estimada de <strong>{duration(data.duration_minutes)}</strong>,
            <br />
            todas as aulas concluídas e aprovação na avaliação final.
          </p>
        </div>
        <div className="certificate-bottom">
          <div>
            <strong>Equipe Vereda</strong>
            <span>Plataforma de ensino a distância</span>
          </div>
          <div>
            <strong>{date(data.issued_at)}</strong>
            <span>Data de emissão</span>
          </div>
          <CheckCircle size={32} />
        </div>
        <div className="certificate-code">
          Código de verificação: {data.id}
          <br />
          Consulta: {window.location.origin}/certificado/{data.id}
          <span>
            Certificado de participação em curso livre de demonstração acadêmica. Não equivale a
            diploma ou certificação profissional regulamentada.
          </span>
        </div>
      </article>
    </>
  )
}
export function ValidateCertificate() {
  const [code, setCode] = useState("")
  const navigate = useNavigate()
  return (
    <>
      <PageTitle eyebrow="AUTENTICIDADE" title="Validar um certificado">
        Consulte um certificado emitido pela Vereda usando o código impresso no documento.
      </PageTitle>
      <form
        className="panel verify-form"
        onSubmit={(event) => {
          event.preventDefault()
          navigate(`/certificado/${encodeURIComponent(code.trim())}`)
        }}
      >
        <Award size={40} />
        <label>
          Código do certificado
          <input
            required
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="00000000-0000-0000-0000-000000000000"
            maxLength={100}
          />
        </label>
        <button className="button">
          <Search size={17} />
          Consultar certificado
        </button>
      </form>
    </>
  )
}
