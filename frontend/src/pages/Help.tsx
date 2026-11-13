import { Link } from "react-router-dom"
import { ArrowUpRight, BookOpen, CircleCheck, Award } from "lucide-react"
import { PageTitle } from "../components/UI"

export function Help() {
  return (
    <>
      <PageTitle eyebrow="ESTAMOS NO MESMO CAMINHO" title="Aprender pode ser simples.">
        Encontre as respostas para começar e continuar com tranquilidade.
      </PageTitle>
      <div className="help-steps">
        <article>
          <BookOpen />
          <span>01</span>
          <h2>Escolha um curso</h2>
          <p>Explore as categorias, conheça as aulas e faça sua matrícula gratuita.</p>
        </article>
        <article>
          <CircleCheck />
          <span>02</span>
          <h2>Aprenda no seu ritmo</h2>
          <p>Leia, pratique e marque cada aula como concluída. Seu progresso fica salvo.</p>
        </article>
        <article>
          <Award />
          <span>03</span>
          <h2>Registre sua conquista</h2>
          <p>Alcance 70% na avaliação e abra seu certificado para imprimir ou salvar.</p>
        </article>
      </div>
      <section className="faq">
        <h2>Perguntas frequentes</h2>
        {[
          [
            "Preciso pagar para estudar?",
            "Não. Os cursos, avaliações e certificados disponíveis nesta plataforma são gratuitos.",
          ],
          [
            "Como meu progresso é registrado?",
            "Ao terminar uma aula, clique em Concluir e continuar. O registro fica associado à sua conta no banco de dados. Você pode sair e voltar de outro dispositivo usando a mesma conta.",
          ],
          [
            "Posso refazer uma avaliação?",
            "Sim. Você recebe sua nota e uma explicação de cada resposta. Revise as aulas e tente novamente quando quiser. O certificado é emitido com pelo menos 70% de acerto e todas as aulas concluídas.",
          ],
          [
            "O certificado tem validade como diploma?",
            "Não. Ele registra a conclusão de um curso livre da plataforma, criada para uma atividade acadêmica. Não representa diploma, habilitação profissional ou reconhecimento institucional.",
          ],
          [
            "Como salvo o certificado em PDF?",
            "Abra seu certificado e clique em Imprimir / salvar PDF. Na janela do navegador, escolha Salvar como PDF como destino. O código impresso permite consultar sua autenticidade.",
          ],
          [
            "Esqueci minha senha. O que faço?",
            "Esta versão acadêmica não envia e-mails de recuperação. Em uma instalação de demonstração, utilize as contas informadas na tela de acesso. Para uma conta própria, procure o responsável pela instalação. Não compartilhe sua senha.",
          ],
          [
            "Quais dados a plataforma guarda?",
            "Nome, e-mail, senha protegida por hash, matrículas, aulas concluídas e resultados das avaliações. O nome e os dados do curso aparecem na consulta pública do certificado, acessível por seu código. A plataforma não utiliza anúncios nem ferramentas de rastreamento.",
          ],
          [
            "Por que um vídeo pode não carregar?",
            "Algumas aulas cadastradas pela administração podem incluir um vídeo externo do YouTube. Esses vídeos dependem da conexão e da disponibilidade do provedor. As aulas iniciais da Vereda têm conteúdo em texto e funcionam sem esse serviço.",
          ],
        ].map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
      <section className="about-panel">
        <div>
          <span className="eyebrow">SOBRE O PROJETO</span>
          <h2>Conhecimento para ir além.</h2>
          <p>
            A Vereda é uma plataforma de ensino a distância desenvolvida como projeto acadêmico.
            Reúne catálogo, aulas, avaliações e gestão em um ambiente de aprendizado acessível.
          </p>
          <p>
            Arthur Roberto Weege Pontes
            <br />
            Lucas Alves
            <br />
            Felipe Moreira Silva
          </p>
        </div>
        <Link className="button secondary" to="/validar">
          Validar certificado <ArrowUpRight size={17} />
        </Link>
      </section>
    </>
  )
}
