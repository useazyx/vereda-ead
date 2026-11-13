import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Clock3,
  Check,
  Play,
  ShieldCheck,
} from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useResource } from "../lib/useResource"
import { api, duration } from "../lib/api"
import { ErrorBox, Loading } from "../components/UI"
import type { Course } from "../types"

export function CourseDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data: course, error, loading, reload } = useResource<Course>(`/courses/${id}`)
  const [busy, setBusy] = useState(false)
  const [enrollError, setEnrollError] = useState("")
  if (loading) return <Loading />
  if (error || !course)
    return <ErrorBox message={error || "Curso não encontrado."} retry={reload} />
  const enroll = async () => {
    if (!user) {
      navigate(`/entrar?next=${encodeURIComponent(`/cursos/${id}`)}`)
      return
    }
    setBusy(true)
    setEnrollError("")
    try {
      await api(`/courses/${id}/enroll`, { method: "POST" })
      navigate(`/aprender/${id}`)
    } catch (err) {
      setEnrollError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const modules = [...new Set(course.lessons.map((lesson) => lesson.module_title))]
  return (
    <>
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        Explorar cursos
      </Link>
      <div className="course-detail-grid">
        <div>
          <span className="category category-green">{course.category}</span>
          <h1 className="detail-title">{course.title}</h1>
          <p className="detail-description">{course.description}</p>
          <div className="detail-author">
            <span className="avatar">
              {course.instructor
                .split(" ")
                .slice(0, 2)
                .map((n) => n[0])
                .join("")}
            </span>
            <div>
              Conteúdo por<strong>{course.instructor}</strong>
            </div>
          </div>
          <div className="detail-facts">
            <span>
              <Clock3 size={17} />
              {duration(course.duration_minutes)} de conteúdo
            </span>
            <span>
              <BookOpen size={17} />
              {course.lessons.length} aulas
            </span>
            <span>
              <ShieldCheck size={17} />
              {course.level}
            </span>
          </div>
          <section className="curriculum">
            <h2>Um passo de cada vez</h2>
            <p>Conheça o caminho que você vai percorrer.</p>
            {modules.map((module) => (
              <div className="curriculum-module" key={module}>
                <h3>{module}</h3>
                {course.lessons
                  .filter((lesson) => lesson.module_title === module)
                  .map((lesson) => (
                    <div className="curriculum-lesson" key={lesson.id}>
                      <span className="lesson-number">
                        {String(lesson.position).padStart(2, "0")}
                      </span>
                      <span>{lesson.title}</span>
                      <small>{duration(lesson.duration_minutes)}</small>
                    </div>
                  ))}
              </div>
            ))}
            <div className="curriculum-assessment">
              <Award size={20} />
              <div>
                <strong>Avaliação de conclusão</strong>
                <p>Conclua as aulas e alcance 70% para receber seu certificado.</p>
              </div>
            </div>
          </section>
        </div>
        <aside className="enroll-panel">
          <img className="enroll-cover" src={course.image} alt="" />
          <div className="enroll-panel-body">
            <span className="eyebrow">INVISTA NO SEU CONHECIMENTO</span>
            <h2>
              Gratuito<span>do início ao certificado</span>
            </h2>
            {enrollError && <ErrorBox message={enrollError} />}
            <button className="button full" onClick={enroll} disabled={busy}>
              {busy ? "Preparando seu curso..." : "Começar a aprender"}
              <ArrowRight size={18} />
            </button>
            <ul className="check-list">
              <li>
                <Check size={17} />
                Acesso a todas as aulas
              </li>
              <li>
                <Check size={17} />
                Progresso salvo na sua conta
              </li>
              <li>
                <Check size={17} />
                Avaliação com retorno das respostas
              </li>
              <li>
                <Check size={17} />
                Certificado verificável
              </li>
            </ul>
            <div className="enroll-footnote">
              <Play size={16} />
              Comece hoje. Continue no seu ritmo.
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
