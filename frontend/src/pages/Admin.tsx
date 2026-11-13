import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  BookOpen,
  Users,
  Award,
  Layers,
  Eye,
  EyeOff,
} from "lucide-react"
import { useResource } from "../lib/useResource"
import { api, body, date, duration } from "../lib/api"
import { PageTitle, Loading, ErrorBox, Empty } from "../components/UI"
import type { Course, Lesson, Question, User } from "../types"

function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className="editor-dialog"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      aria-label={title}
    >
      <div className="dialog-header">
        <h2>{title}</h2>
        <button className="icon-button" onClick={close} aria-label="Fechar editor">
          <X />
        </button>
      </div>
      <div className="dialog-content">{children}</div>
    </dialog>
  )
}
function DeleteButton({ run, disabled = false }: { run: () => void; disabled?: boolean }) {
  const [confirm, setConfirm] = useState(false)
  return (
    <span className="delete-controls">
      <button
        type="button"
        disabled={disabled}
        className="button danger small"
        onClick={() => (confirm ? run() : setConfirm(true))}
      >
        <Trash2 size={15} />
        {confirm ? "Confirmar exclusão" : "Excluir"}
      </button>
      {confirm && (
        <button type="button" className="text-button" onClick={() => setConfirm(false)}>
          Cancelar
        </button>
      )}
    </span>
  )
}
export function Admin() {
  const resource = useResource<Course[]>("/admin/courses")
  const stats = useResource<{
    students: number
    courses: number
    enrollments: number
    certificates: number
  }>("/admin/stats")
  const [selected, setSelected] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const course = resource.data?.find((item) => item.id === selected)
  const mutate = async (path: string, method: string, data?: unknown) => {
    setBusy(true)
    setError("")
    setMessage("")
    try {
      const result = await api<Course>(path, { method, ...(data ? { body: body(data) } : {}) })
      resource.reload()
      stats.reload()
      setMessage("Alteração salva.")
      return result
    } catch (err) {
      setError((err as Error).message)
      throw err
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageTitle
        eyebrow="ADMINISTRAÇÃO"
        title="Cuidar de cada caminho."
        action={
          <button
            className="button"
            onClick={() => {
              setSelected("new")
              setError("")
              setMessage("")
            }}
          >
            <Plus size={18} />
            Novo curso
          </button>
        }
      >
        Organize cursos, prepare as aulas e acompanhe o aprendizado.
      </PageTitle>
      <div className="stats-grid">
        {[
          [BookOpen, stats.data?.courses, "Cursos no catálogo"],
          [Users, stats.data?.students, "Alunos cadastrados"],
          [Layers, stats.data?.enrollments, "Matrículas"],
          [Award, stats.data?.certificates, "Certificados emitidos"],
        ].map(([Icon, value, label]) => {
          const Component = Icon as typeof BookOpen
          return (
            <div className="stat" key={String(label)}>
              <Component />
              <span>{value === undefined ? "..." : String(value)}</span>
              <p>{String(label)}</p>
            </div>
          )
        })}
      </div>
      {error && !selected && <ErrorBox message={error} />}
      {message && !selected && (
        <div className="alert success" role="status">
          {message}
        </div>
      )}
      {stats.error && <ErrorBox message={stats.error} retry={stats.reload} />}
      {resource.loading && !resource.data ? (
        <Loading />
      ) : resource.error ? (
        <ErrorBox message={resource.error} retry={resource.reload} />
      ) : (
        <div className="admin-courses">
          {resource.data?.map((item) => (
            <article className="admin-course" key={item.id}>
              <img src={item.image} alt="" />
              <div className="admin-course-copy">
                <span className={`status-badge ${item.published ? "published" : ""}`}>
                  {item.published ? "Publicado" : "Rascunho"}
                </span>
                <h2>{item.title}</h2>
                <p>
                  {item.category} · {item._count.lessons} aulas · {item._count.enrollments}{" "}
                  matrículas · {duration(item.duration_minutes)}
                </p>
              </div>
              <div className="admin-course-actions">
                <button
                  className="button secondary small"
                  onClick={() => {
                    setSelected(item.id)
                    setError("")
                    setMessage("")
                  }}
                >
                  <Pencil size={15} />
                  Editar
                </button>
                <button
                  disabled={busy}
                  className="button secondary small"
                  onClick={() =>
                    void mutate(`/admin/courses/${item.id}`, "PATCH", {
                      published: !item.published,
                    }).catch(() => {})
                  }
                >
                  {item.published ? <EyeOff size={15} /> : <Eye size={15} />}
                  {item.published ? "Despublicar" : "Publicar"}
                </button>
                <DeleteButton
                  disabled={busy || item._count.enrollments > 0}
                  run={() => void mutate(`/admin/courses/${item.id}`, "DELETE").catch(() => {})}
                />
              </div>
            </article>
          ))}
        </div>
      )}
      {selected && (
        <Modal
          title={selected === "new" ? "Criar um novo curso" : "Editar curso"}
          close={() => {
            setSelected(null)
            setError("")
            setMessage("")
          }}
        >
          {error && <ErrorBox message={error} />}
          {message && (
            <div className="alert success" role="status">
              {message}
            </div>
          )}
          <CourseEditor
            key={selected}
            course={course}
            busy={busy}
            save={async (data) => {
              const result = await mutate(
                selected === "new" ? "/admin/courses" : `/admin/courses/${selected}`,
                selected === "new" ? "POST" : "PATCH",
                data,
              )
              if (selected === "new") setSelected(result.id)
            }}
            mutate={mutate}
          />
        </Modal>
      )}
    </>
  )
}
function CourseEditor({
  course,
  busy,
  save,
  mutate,
}: {
  course?: Course
  busy: boolean
  save: (data: unknown) => Promise<void>
  mutate: (path: string, method: string, data?: unknown) => Promise<unknown>
}) {
  const [tab, setTab] = useState("dados")
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)
  const locked = (course?._count.enrollments ?? 0) > 0
  const submitCourse = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    await save({ ...fields, duration_minutes: Number(fields.duration_minutes) }).catch(() => {})
  }
  return (
    <>
      <div className="editor-tabs">
        <button className={tab === "dados" ? "selected" : ""} onClick={() => setTab("dados")}>
          Dados do curso
        </button>
        <button
          disabled={!course}
          className={tab === "aulas" ? "selected" : ""}
          onClick={() => setTab("aulas")}
        >
          Aulas ({course?.lessons.length ?? 0})
        </button>
        <button
          disabled={!course}
          className={tab === "questoes" ? "selected" : ""}
          onClick={() => setTab("questoes")}
        >
          Avaliação ({course?.questions?.length ?? 0})
        </button>
      </div>
      {tab === "dados" && (
        <form className="editor-form" onSubmit={submitCourse}>
          <label>
            Título do curso
            <input
              name="title"
              required
              minLength={3}
              maxLength={150}
              defaultValue={course?.title}
            />
          </label>
          <label>
            Descrição
            <textarea
              name="description"
              rows={4}
              required
              minLength={20}
              maxLength={3000}
              defaultValue={course?.description}
            />
          </label>
          <div className="form-grid">
            <label>
              Categoria
              <select name="category" defaultValue={course?.category}>
                {["Tecnologia", "Design", "Negócios", "Desenvolvimento pessoal"].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              Nível
              <select name="level" defaultValue={course?.level}>
                {["Iniciante", "Intermediário", "Avançado"].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              Responsável pelo conteúdo
              <input
                name="instructor"
                required
                minLength={3}
                maxLength={100}
                defaultValue={course?.instructor}
              />
            </label>
            <label>
              Duração estimada (minutos)
              <input
                name="duration_minutes"
                type="number"
                required
                min={1}
                max={100000}
                defaultValue={course?.duration_minutes ?? 60}
              />
            </label>
          </div>
          <label>
            Imagem da capa
            <select name="image" defaultValue={course?.image}>
              {[
                ["web", "Desenvolvimento web"],
                ["technology", "Tecnologia"],
                ["design", "Design"],
                ["data", "Dados"],
                ["business", "Negócios"],
                ["study", "Estudos"],
              ].map(([file, title]) => (
                <option key={file} value={`/images/${file}.jpg`}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <p className="muted">
            Novos cursos são salvos como rascunho. Adicione aulas e questões antes de publicar.
          </p>
          <button className="button" disabled={busy}>
            <Save size={17} />
            {busy ? "Salvando..." : "Salvar curso"}
          </button>
        </form>
      )}
      {tab !== "dados" && locked && (
        <div className="alert info">
          Este curso já tem matrículas. O currículo fica preservado para proteger o progresso dos
          alunos. Crie uma nova edição para mudar aulas ou questões.
        </div>
      )}
      {tab === "aulas" && course && (
        <>
          <div className="editor-item-list">
            {course.lessons.map((item) => (
              <div key={item.id}>
                <span>
                  <strong>
                    {item.position}. {item.title}
                  </strong>
                  <small>
                    {item.module_title} · {duration(item.duration_minutes)}
                  </small>
                </span>
                <button
                  disabled={locked}
                  className="icon-button"
                  aria-label={`Editar aula ${item.title}`}
                  onClick={() => setLesson(item)}
                >
                  <Pencil size={16} />
                </button>
                <DeleteButton
                  disabled={locked || busy}
                  run={() =>
                    void mutate(`/admin/courses/${course.id}/lessons/${item.id}`, "DELETE").catch(
                      () => {},
                    )
                  }
                />
              </div>
            ))}
          </div>
          {!locked && (
            <form
              key={lesson?.id ?? `new-${course.lessons.length}`}
              className="editor-form sub-editor"
              onSubmit={async (event) => {
                event.preventDefault()
                const form = event.currentTarget
                const values = Object.fromEntries(new FormData(form))
                try {
                  await mutate(
                    `/admin/courses/${course.id}/lessons${lesson ? `/${lesson.id}` : ""}`,
                    lesson ? "PATCH" : "POST",
                    {
                      ...values,
                      position: Number(values.position),
                      duration_minutes: Number(values.duration_minutes),
                      video_url: values.video_url || null,
                    },
                  )
                  setLesson(null)
                  form.reset()
                } catch {
                  /* A mensagem aparece no editor. */
                }
              }}
            >
              <h3>{lesson ? "Editar aula" : "Adicionar aula"}</h3>
              <label>
                Título da aula
                <input
                  name="title"
                  required
                  minLength={3}
                  maxLength={200}
                  defaultValue={lesson?.title}
                />
              </label>
              <div className="form-grid">
                <label>
                  Módulo
                  <input
                    name="module_title"
                    required
                    minLength={3}
                    maxLength={120}
                    defaultValue={lesson?.module_title ?? "01 · Introdução"}
                  />
                </label>
                <label>
                  Posição
                  <input
                    name="position"
                    type="number"
                    required
                    min={1}
                    max={1000}
                    defaultValue={
                      lesson?.position ??
                      Math.max(0, ...course.lessons.map((item) => item.position)) + 1
                    }
                  />
                </label>
                <label>
                  Duração (minutos)
                  <input
                    name="duration_minutes"
                    type="number"
                    required
                    min={1}
                    max={1440}
                    defaultValue={lesson?.duration_minutes ?? 20}
                  />
                </label>
              </div>
              <label>
                Conteúdo da aula
                <textarea
                  name="content"
                  rows={10}
                  required
                  minLength={20}
                  maxLength={50000}
                  defaultValue={lesson?.content}
                />
              </label>
              <label>
                Vídeo opcional (URL de incorporação sem cookies)
                <input
                  name="video_url"
                  type="url"
                  placeholder="https://www.youtube-nocookie.com/embed/XXXXXXXXXXX"
                  defaultValue={lesson?.video_url ?? ""}
                />
              </label>
              <div className="button-row">
                <button className="button" disabled={busy}>
                  <Save size={17} />
                  Salvar aula
                </button>
                {lesson && (
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setLesson(null)}
                  >
                    Cancelar edição
                  </button>
                )}
              </div>
            </form>
          )}
        </>
      )}
      {tab === "questoes" && course && (
        <>
          <div className="editor-item-list">
            {course.questions?.map((item, index) => (
              <div key={item.id}>
                <span>
                  <strong>
                    {index + 1}. {item.prompt}
                  </strong>
                  <small>Correta: {item.options[item.correct_index ?? 0]}</small>
                </span>
                <button
                  disabled={locked}
                  className="icon-button"
                  aria-label={`Editar questão ${index + 1}`}
                  onClick={() => setQuestion(item)}
                >
                  <Pencil size={16} />
                </button>
                <DeleteButton
                  disabled={locked || busy}
                  run={() =>
                    void mutate(`/admin/courses/${course.id}/questions/${item.id}`, "DELETE").catch(
                      () => {},
                    )
                  }
                />
              </div>
            ))}
          </div>
          {!locked && (
            <form
              key={question?.id ?? `new-${course.questions?.length}`}
              className="editor-form sub-editor"
              onSubmit={async (event) => {
                event.preventDefault()
                const form = event.currentTarget
                const values = Object.fromEntries(new FormData(form))
                try {
                  await mutate(
                    `/admin/courses/${course.id}/questions${question ? `/${question.id}` : ""}`,
                    question ? "PATCH" : "POST",
                    {
                      prompt: values.prompt,
                      options: String(values.options)
                        .split("\n")
                        .map((option) => option.trim())
                        .filter(Boolean),
                      correct_index: Number(values.correct_index) - 1,
                      explanation: values.explanation,
                    },
                  )
                  setQuestion(null)
                  form.reset()
                } catch {
                  /* A mensagem aparece no editor. */
                }
              }}
            >
              <h3>{question ? "Editar questão" : "Adicionar questão"}</h3>
              <label>
                Enunciado
                <textarea
                  name="prompt"
                  rows={2}
                  required
                  minLength={10}
                  maxLength={2000}
                  defaultValue={question?.prompt}
                />
              </label>
              <label>
                Alternativas (uma por linha, entre 2 e 6)
                <textarea
                  name="options"
                  rows={4}
                  required
                  defaultValue={question?.options.join("\n")}
                />
              </label>
              <label>
                Número da alternativa correta
                <input
                  name="correct_index"
                  type="number"
                  required
                  min={1}
                  max={6}
                  defaultValue={(question?.correct_index ?? 0) + 1}
                />
              </label>
              <label>
                Explicação para o aluno
                <textarea
                  name="explanation"
                  rows={3}
                  required
                  minLength={5}
                  maxLength={2000}
                  defaultValue={question?.explanation}
                />
              </label>
              <div className="button-row">
                <button className="button" disabled={busy}>
                  <Save size={17} />
                  Salvar questão
                </button>
                {question && (
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setQuestion(null)}
                  >
                    Cancelar edição
                  </button>
                )}
              </div>
            </form>
          )}
        </>
      )}
    </>
  )
}
interface Student extends User {
  enrollments: {
    id: string
    enrolled_at: string
    course: { title: string }
    certificate: { id: string } | null
  }[]
}
export function Students() {
  const { data, error, loading, reload } = useResource<Student[]>("/admin/students")
  const [query, setQuery] = useState("")
  const rows = data?.filter((user) =>
    `${user.full_name} ${user.email}`.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <>
      <PageTitle eyebrow="ADMINISTRAÇÃO" title="Pessoas e seus caminhos">
        Acompanhe matrículas e conclusões dos alunos cadastrados.
      </PageTitle>
      <label className="student-search">
        Buscar aluno
        <input
          placeholder="Nome ou e-mail"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} retry={reload} />
      ) : rows?.length ? (
        <div className="student-list">
          {rows.map((student) => (
            <article className="student-card" key={student.id}>
              <div className="student-heading">
                <span className="avatar">{student.full_name[0]}</span>
                <div>
                  <h2>{student.full_name}</h2>
                  <p>{student.email}</p>
                </div>
                <small>Desde {date(student.created_at)}</small>
              </div>
              <div className="student-enrollments">
                {student.enrollments.length ? (
                  student.enrollments.map((enrollment) => (
                    <div key={enrollment.id}>
                      <BookOpen size={17} />
                      <span>{enrollment.course.title}</span>
                      <span className={`status-badge ${enrollment.certificate ? "published" : ""}`}>
                        {enrollment.certificate ? "Concluído" : "Em andamento"}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="muted">Ainda não se matriculou em um curso.</p>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty title="Nenhum aluno encontrado">Tente buscar por outro nome ou e-mail.</Empty>
      )}
    </>
  )
}
