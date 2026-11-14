import { useState } from "react"
import {
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  Award,
  BookOpen,
  CircleCheck,
  X,
} from "lucide-react"
import { Link } from "react-router-dom"
import { useResource } from "../lib/useResource"
import { CourseCard, ErrorBox, Loading, Empty } from "../components/UI"
import type { Course } from "../types"

export function Catalog() {
  const [query, setQuery] = useState("")
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("")
  const { data, error, loading, reload } = useResource<Course[]>(
    `/courses?q=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`,
  )
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="online-dot" /> CONHECIMENTO QUE MOVE VOCÊ
          </span>
          <h1>
            Seu próximo passo
            <br />
            começa <em>aqui.</em>
          </h1>
          <p>Aprenda algo novo, encontre seu ritmo e abra espaço para o que você quer ser.</p>
          <a href="#catalogo" className="button lime">
            Encontre seu curso <ArrowUpRight size={19} />
          </a>
          <div className="hero-footnote">
            <span className="tiny-check">
              <CircleCheck size={15} />
            </span>
            Gratuito. No seu tempo. De onde estiver.
          </div>
        </div>
        <div className="hero-photo">
          <img src="/images/hero.jpg" alt="Pessoas estudando e colaborando ao redor de uma mesa" />
          <div className="photo-caption">
            <span className="photo-caption-icon">
              <BookOpen size={20} />
            </span>
            <div>
              Aprender é construir caminhos.<small>Um novo começo a cada aula.</small>
            </div>
          </div>
          <span className="photo-index">01 / NOVAS POSSIBILIDADES</span>
        </div>
      </section>
      <div className="benefit-row">
        <div>
          <BookOpen size={20} />
          <span>
            Cursos para começar<small>Conteúdo direto ao ponto</small>
          </span>
        </div>
        <div>
          <CircleCheck size={20} />
          <span>
            Aprenda no seu ritmo<small>Seu progresso fica salvo</small>
          </span>
        </div>
        <div>
          <Award size={20} />
          <span>
            Conquistas que ficam<small>Certificado de conclusão</small>
          </span>
        </div>
      </div>
      <section id="catalogo" className="catalog-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ESCOLHA SEU CAMINHO</span>
            <h2>O que você quer aprender?</h2>
          </div>
          <span className="course-count">{data?.length ?? "..."} cursos disponíveis</span>
        </div>
        <div className="catalog-toolbar">
          <div className="category-tabs" role="group" aria-label="Categorias">
            {["", "Tecnologia", "Design", "Negócios", "Desenvolvimento pessoal"].map((cat) => (
              <button
                key={cat}
                className={category === cat ? "selected" : ""}
                onClick={() => setCategory(cat)}
              >
                {cat || "Todos os cursos"}
              </button>
            ))}
          </div>
          <form
            className="search-box"
            onSubmit={(event) => {
              event.preventDefault()
              setSearch(query)
            }}
          >
            <Search size={17} />
            <input
              aria-label="Buscar cursos"
              placeholder="Busque algo novo"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit" aria-label="Pesquisar cursos">
              <ArrowUpRight size={18} />
            </button>
          </form>
        </div>
        {search && (
          <button
            className="search-result-label"
            onClick={() => {
              setQuery("")
              setSearch("")
            }}
          >
            Resultados para &quot;{search}&quot; <X size={14} />
          </button>
        )}
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} retry={reload} />
        ) : data?.length ? (
          <div className="course-grid">
            {data.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <Empty title="Nenhum curso por aqui">
            Tente outro termo ou escolha outra categoria.
            <button
              className="button secondary"
              onClick={() => {
                setQuery("")
                setSearch("")
                setCategory("")
              }}
            >
              <SlidersHorizontal size={16} />
              Limpar filtros
            </button>
          </Empty>
        )}
      </section>
      <div className="catalog-bottom">
        <div>
          <span className="eyebrow">APRENDER É UM PROCESSO</span>
          <h2>
            Pequenos passos.
            <br />
            Grandes descobertas.
          </h2>
        </div>
        <p>
          Não precisa saber tudo para começar.
          <br />
          Só precisa dar o primeiro passo.
        </p>
        <Link to="/ajuda" className="text-link">
          Como funciona <ArrowUpRight size={18} />
        </Link>
      </div>
    </>
  )
}
