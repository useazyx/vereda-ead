import { useState } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  CircleCheck,
  Award,
  Clock3,
  BookOpen,
  RotateCcw,
} from "lucide-react"
import { useResource } from "../lib/useResource"
import { api, body, duration } from "../lib/api"
import { ErrorBox, Loading, Progress } from "../components/UI"
import type { Learning, Assessment } from "../types"

export function Learn() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const { data, error, loading, reload } = useResource<Learning>(`/courses/${id}/learn`)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState("")
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [result, setResult] = useState<Assessment | null>(null)
  if (loading) return <Loading />
  if (error || !data)
    return (
      <>
        <ErrorBox message={error || "Curso indisponível."} retry={reload} />
        <Link className="button secondary" to={`/cursos/${id}`}>
          Ver o curso e fazer matrícula
        </Link>
      </>
    )
  const done = new Set(data.enrollment.completions.map((item) => item.lesson_id))
  const progress = Math.round((done.size / data.lessons.length) * 100)
  const assessment = params.get("aula") === "avaliacao"
  const lesson =
    data.lessons.find((item) => item.id === params.get("aula")) ??
    data.lessons.find((item) => !done.has(item.id)) ??
    data.lessons[0]
  const index = data.lessons.findIndex((item) => item.id === lesson?.id)
  const complete = async () => {
    setBusy(true)
    setActionError("")
    try {
      await api(`/courses/${id}/lessons/${lesson.id}/complete`, { method: "POST" })
      setParams({ aula: data.lessons[index + 1]?.id ?? "avaliacao" })
      reload()
    } catch (err) {
      setActionError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setActionError("")
    try {
      const response = await api<Assessment>(`/courses/${id}/assessment`, {
        method: "POST",
        body: body({
          answers: data.questions.map((question) => ({
            question_id: question.id,
            answer_index: answers[question.id],
          })),
        }),
      })
      setResult(response)
      reload()
    } catch (err) {
      setActionError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Link to="/meus-cursos" className="back-link">
        <ArrowLeft size={16} />
        Meus cursos
      </Link>
      <div className="classroom-heading">
        <div>
          <span className="eyebrow">SUA SALA DE AULA</span>
          <h1>{data.title}</h1>
        </div>
        <span className="classroom-progress">{progress}% concluído</span>
      </div>
      <div className="classroom">
        <aside className="lesson-sidebar">
          <div className="lesson-sidebar-head">
            <BookOpen size={18} />
            <strong>Seu caminho</strong>
            <span>
              {done.size}/{data.lessons.length}
            </span>
          </div>
          <Progress value={progress} />
          {[...new Set(data.lessons.map((item) => item.module_title))].map((module) => (
            <div key={module} className="lesson-module">
              <h3>{module}</h3>
              {data.lessons
                .filter((item) => item.module_title === module)
                .map((item) => (
                  <button
                    key={item.id}
                    className={`lesson-nav ${!assessment && lesson.id === item.id ? "active" : ""}`}
                    onClick={() => {
                      setParams({ aula: item.id })
                      setActionError("")
                    }}
                  >
                    {done.has(item.id) ? <CircleCheck size={18} /> : <Circle size={18} />}
                    <span>
                      {item.title}
                      <small>{duration(item.duration_minutes)}</small>
                    </span>
                  </button>
                ))}
            </div>
          ))}
          <button
            className={`lesson-nav assessment-nav ${assessment ? "active" : ""}`}
            onClick={() => setParams({ aula: "avaliacao" })}
          >
            <Award size={19} />
            <span>
              Avaliação final<small>{data.questions.length} questões · mínimo de 70%</small>
            </span>
          </button>
          {data.enrollment.certificate && (
            <Link
              className="button secondary full"
              to={`/certificado/${data.enrollment.certificate.id}`}
            >
              <Award size={16} />
              Seu certificado
            </Link>
          )}
        </aside>
        <section className="lesson-content">
          {actionError && <ErrorBox message={actionError} />}
          {assessment ? (
            <>
              <span className="eyebrow">COLOQUE SEU CONHECIMENTO EM PRÁTICA</span>
              <h2>Avaliação de conclusão</h2>
              <p className="muted">
                Escolha uma resposta por questão. A nota mínima é 70%. Você pode revisar as aulas e
                tentar novamente.
              </p>
              {progress < 100 ? (
                <div className="empty">
                  <BookOpen size={32} />
                  <h3>Falta pouco para chegar aqui.</h3>
                  <p>Conclua todas as aulas antes de fazer a avaliação.</p>
                  <button
                    className="button"
                    onClick={() =>
                      setParams({ aula: data.lessons.find((item) => !done.has(item.id))!.id })
                    }
                  >
                    Continuar as aulas <ArrowRight size={17} />
                  </button>
                </div>
              ) : result ? (
                <div className="assessment-result">
                  <div className={`result-banner ${result.passed ? "passed" : ""}`}>
                    <Award size={36} />
                    <div>
                      <h3>
                        {result.passed
                          ? "Mais um caminho percorrido!"
                          : "Você pode tentar de novo."}
                      </h3>
                      <p>
                        Sua nota: <strong>{result.score}%</strong>.{" "}
                        {result.passed
                          ? "Seu certificado já está disponível."
                          : "Revise o retorno abaixo e volte às aulas se precisar."}
                      </p>
                    </div>
                  </div>
                  {result.feedback.map((feedback, i) => (
                    <div className="feedback" key={feedback.question_id}>
                      <span className={feedback.correct ? "correct" : "incorrect"}>
                        {feedback.correct ? "Resposta correta" : "Revisar"}
                      </span>
                      <h4>
                        {i + 1}. {data.questions.find((q) => q.id === feedback.question_id)?.prompt}
                      </h4>
                      <p>{feedback.explanation}</p>
                    </div>
                  ))}
                  <div className="button-row">
                    {result.certificate && (
                      <Link className="button" to={`/certificado/${result.certificate.id}`}>
                        Ver meu certificado <Award size={18} />
                      </Link>
                    )}
                    <button
                      className="button secondary"
                      onClick={() => {
                        setResult(null)
                        setAnswers({})
                      }}
                    >
                      <RotateCcw size={16} />
                      {result.passed ? "Refazer avaliação" : "Tentar novamente"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submit} className="assessment-form">
                  {data.questions.map((question, i) => (
                    <fieldset key={question.id}>
                      <legend>
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        {question.prompt}
                      </legend>
                      {question.options.map((option, n) => (
                        <label
                          className={`answer-option ${answers[question.id] === n ? "chosen" : ""}`}
                          key={n}
                        >
                          <input
                            type="radio"
                            name={question.id}
                            required
                            checked={answers[question.id] === n}
                            onChange={() => setAnswers({ ...answers, [question.id]: n })}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </fieldset>
                  ))}
                  <button
                    className="button"
                    disabled={busy || Object.keys(answers).length !== data.questions.length}
                  >
                    {busy ? "Corrigindo..." : "Enviar avaliação"}
                    <ArrowRight size={18} />
                  </button>
                </form>
              )}
            </>
          ) : (
            <>
              <div className="lesson-eyebrow">
                <span className="eyebrow">
                  AULA {String(index + 1).padStart(2, "0")} DE{" "}
                  {String(data.lessons.length).padStart(2, "0")}
                </span>
                <span>
                  <Clock3 size={15} />
                  {duration(lesson.duration_minutes)}
                </span>
              </div>
              <h2>{lesson.title}</h2>
              <p className="lesson-instructor">
                {data.instructor} · {lesson.module_title}
              </p>
              {lesson.video_url && (
                <iframe
                  className="lesson-video"
                  src={lesson.video_url}
                  title={lesson.title}
                  allow="fullscreen; encrypted-media"
                  allowFullScreen
                  loading="lazy"
                />
              )}
              <div className="lesson-article">
                {lesson.content.split("\n\n").map((paragraph, n) =>
                  paragraph.startsWith("Prática\n") ? (
                    <div className="practice" key={n}>
                      <span className="eyebrow">AGORA É COM VOCÊ</span>
                      <h3>Hora de praticar</h3>
                      <p>{paragraph.slice(8)}</p>
                    </div>
                  ) : (
                    <p key={n}>{paragraph}</p>
                  ),
                )}
              </div>
              <div className="lesson-actions">
                <span>
                  {done.has(lesson.id) ? (
                    <>
                      <CircleCheck size={18} />
                      Aula concluída
                    </>
                  ) : (
                    "Leu e praticou? Dê o próximo passo."
                  )}
                </span>
                <button className="button" disabled={busy} onClick={complete}>
                  {busy
                    ? "Salvando..."
                    : done.has(lesson.id)
                      ? "Próxima etapa"
                      : "Concluir e continuar"}
                  {done.has(lesson.id) ? <ArrowRight size={18} /> : <Check size={18} />}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  )
}
