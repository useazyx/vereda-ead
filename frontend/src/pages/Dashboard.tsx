import { Link } from "react-router-dom"
import { ArrowUpRight, BookOpen, Award, Clock3, Play, Compass } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useResource } from "../lib/useResource"
import { duration } from "../lib/api"
import { PageTitle, Loading, ErrorBox, Empty, Progress } from "../components/UI"
import type { Enrollment } from "../types"

export function Dashboard({ coursesOnly = false }: { coursesOnly?: boolean }) {
  const { user } = useAuth()
  const { data, loading, error, reload } = useResource<Enrollment[]>("/enrollments")
  if (loading) return <Loading />
  if (error) return <ErrorBox message={error} retry={reload} />
  const rows = data ?? []
  const active = rows.filter((row) => !row.certificate)
  const completed = rows.filter((row) => row.certificate)
  const minutes = rows.reduce(
    (sum, row) => sum + Math.round((row.course.duration_minutes * row.progress) / 100),
    0,
  )
  return (
    <>
      <PageTitle
        eyebrow={coursesOnly ? "SEU APRENDIZADO" : "UM NOVO DIA, NOVAS POSSIBILIDADES"}
        title={
          coursesOnly ? "Meus cursos" : `Olá, ${user?.full_name.split(" ")[0]}. Vamos continuar?`
        }
        action={
          <Link to="/" className="button secondary">
            Explorar cursos <ArrowUpRight size={17} />
          </Link>
        }
      >
        {coursesOnly
          ? "Cada aula é mais um passo no caminho que você escolheu."
          : "Seu progresso fica aqui. O próximo passo é seu."}
      </PageTitle>
      {!coursesOnly && (
        <div className="stats-grid">
          <div className="stat">
            <BookOpen />
            <span>{rows.length}</span>
            <p>Cursos iniciados</p>
          </div>
          <div className="stat">
            <Play />
            <span>{active.length}</span>
            <p>Em andamento</p>
          </div>
          <div className="stat">
            <Award />
            <span>{completed.length}</span>
            <p>Certificados</p>
          </div>
          <div className="stat">
            <Clock3 />
            <span>{duration(minutes)}</span>
            <p>Conteúdo concluído</p>
          </div>
        </div>
      )}
      <div className="section-heading">
        <h2>{coursesOnly ? "Sua biblioteca" : "Continue de onde parou"}</h2>
        <span className="muted">
          {rows.length} {rows.length === 1 ? "curso" : "cursos"}
        </span>
      </div>
      {rows.length ? (
        <div className="enrollment-grid">
          {rows.map((row) => (
            <article key={row.id} className="enrollment-card">
              <img src={row.course.image} alt="" />
              <div className="enrollment-body">
                <span className="eyebrow">{row.course.category}</span>
                <h3>{row.course.title}</h3>
                <div className="progress-label">
                  <span>
                    {row.certificate
                      ? "Curso concluído"
                      : `${row.completions.length} de ${row.course._count.lessons} aulas concluídas`}
                  </span>
                  <strong>{row.progress}%</strong>
                </div>
                <Progress value={row.progress} />
                <Link className="button secondary full" to={`/aprender/${row.course_id}`}>
                  {row.certificate
                    ? "Revisar conteúdo"
                    : row.progress === 100
                      ? "Fazer avaliação"
                      : "Continuar aprendendo"}
                  <ArrowUpRight size={17} />
                </Link>
                {row.certificate && (
                  <Link className="text-link" to={`/certificado/${row.certificate.id}`}>
                    <Award size={16} />
                    Ver certificado
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty title="Seu primeiro passo está esperando">
          Você ainda não se matriculou em um curso. Explore o catálogo e escolha por onde começar.
          <Link className="button" to="/">
            <Compass size={18} />
            Encontrar meu primeiro curso
          </Link>
        </Empty>
      )}
      {!coursesOnly && (
        <div className="study-tip">
          <span className="tip-icon">
            <BookOpen size={24} />
          </span>
          <div>
            <span className="eyebrow">UMA IDEIA PARA HOJE</span>
            <h3>Reserve um pequeno momento para aprender.</h3>
            <p>Uma aula, uma anotação, uma descoberta. Não precisa ser tudo de uma vez.</p>
          </div>
          <Link className="text-link" to="/ajuda">
            Dicas de estudo <ArrowUpRight size={17} />
          </Link>
        </div>
      )}
    </>
  )
}
