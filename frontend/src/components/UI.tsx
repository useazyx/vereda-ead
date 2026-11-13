import type { ReactNode } from "react"
import { AlertCircle, ArrowUpRight, BookOpen, Clock3, LoaderCircle } from "lucide-react"
import { Link } from "react-router-dom"
import type { Course } from "../types"
import { duration } from "../lib/api"

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`logo ${light ? "light" : ""}`} aria-label="Vereda, página inicial">
      <img src="/marca.svg" alt="" width="36" height="36" />
      <span>
        vereda<span className="logo-dot">.</span>
      </span>
    </Link>
  )
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" size={24} /> Carregando seu caminho...
    </div>
  )
}
export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="alert error" role="alert">
      <AlertCircle size={20} />
      <div>
        {message}
        {retry && (
          <button className="text-button" onClick={retry}>
            Tentar novamente
          </button>
        )}
      </div>
    </div>
  )
}
export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="empty">
      <BookOpen size={36} />
      <h2>{title}</h2>
      <div>{children}</div>
    </div>
  )
}
export function PageTitle({
  eyebrow,
  title,
  children,
  action,
}: {
  eyebrow: string
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {action}
    </div>
  )
}
export function CourseCard({ course }: { course: Course }) {
  return (
    <article className="course-card">
      <Link to={`/cursos/${course.id}`} className="course-image" tabIndex={-1} aria-hidden="true">
        <img src={course.image} alt="" loading="lazy" />
        <span className="image-tag">{course.level}</span>
      </Link>
      <div className="course-body">
        <span
          className={`category category-${course.category === "Design" ? "rose" : course.category === "Negócios" ? "sand" : "green"}`}
        >
          {course.category}
        </span>
        <Link to={`/cursos/${course.id}`} className="course-title">
          <h3>{course.title}</h3>
        </Link>
        <p>{course.description}</p>
        <div className="course-meta">
          <span>
            <Clock3 size={14} />
            {duration(course.duration_minutes)}
          </span>
          <span>
            <BookOpen size={14} />
            {course._count.lessons} aulas
          </span>
        </div>
        <div className="course-footer">
          <span>
            Gratuito <span className="muted">· com certificado</span>
          </span>
          <Link
            to={`/cursos/${course.id}`}
            aria-label={`Conhecer ${course.title}`}
            className="circle-link"
          >
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </article>
  )
}
export function Progress({ value }: { value: number }) {
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Progresso do curso"
    >
      <span style={{ width: `${value}%` }} />
    </div>
  )
}
