/**
 * content.ts - Rotinas de prisma da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
// Cursos curtos para apresentar o ciclo completo de aprendizagem da plataforma.
export const courses = [
  {
    slug: "primeiros-passos-web",
    title: "Seu primeiro site, do zero à web",
    category: "Tecnologia",
    instructor: "Arthur Roberto Weege Pontes",
    image: "/images/web.jpg",
    duration_minutes: 60,
    description:
      "Transforme uma página em branco em um site de verdade. Conheça HTML, organize o visual com CSS e prepare sua primeira publicação, com exercícios que cabem na sua rotina.",
    lessons: [
      [
        "A estrutura de uma página",
        "01 · Fundamentos",
        'Uma página web é um documento que o navegador interpreta. O HTML descreve a estrutura e o significado do conteúdo: títulos, parágrafos, imagens, links e formulários. Ele não define sozinho toda a aparência da página.\n\nComece com a declaração <!doctype html>, o elemento html com lang="pt-BR", um head com título e metadados e um body para o conteúdo visível. O atributo lang ajuda leitores de tela a pronunciar as palavras corretamente.\n\nUse um h1 para o assunto principal e h2 para as seções. Um botão executa uma ação; um link leva a outro endereço. Escolher o elemento pelo significado melhora a navegação por teclado e a leitura por ferramentas assistivas.\n\nPrática\nCrie uma página de apresentação com seu nome, um parágrafo sobre seus estudos e um link para um projeto. Abra o arquivo no navegador e confira o título da aba.',
      ],
      [
        "Dando forma com CSS",
        "01 · Fundamentos",
        "CSS controla a apresentação. Uma regra reúne um seletor e declarações, como color, padding e font-size. Classes permitem aplicar o mesmo estilo a elementos diferentes sem depender da posição deles no documento.\n\nCada elemento ocupa uma caixa formada por conteúdo, padding, borda e margem. Com box-sizing: border-box, a largura declarada inclui padding e borda, o que facilita prever o tamanho final.\n\nPara organizar cartões, experimente display: grid e grid-template-columns. Evite larguras fixas maiores que a tela. Uma grade pode usar repeat(auto-fit, minmax(240px, 1fr)) para acomodar os cartões no espaço disponível.\n\nPrática\nAdicione três cartões à sua página. Defina espaçamento consistente, contraste entre texto e fundo e um estado de foco visível. Reduza a janela e observe se surge rolagem horizontal.",
      ],
      [
        "Acessibilidade e publicação",
        "02 · Colocando no ar",
        "Um site precisa funcionar para quem usa teclado, celular ou leitor de tela. Percorra sua página com Tab. A ordem dos controles deve acompanhar a leitura. Não remova o contorno de foco sem oferecer uma alternativa visível.\n\nImagens informativas precisam de texto alternativo que comunique o conteúdo relevante. Imagens puramente decorativas podem usar alt vazio. Campos de formulário precisam de rótulos, e mensagens de erro devem explicar como corrigir o preenchimento.\n\nAntes de publicar, teste links, verifique o console e confira a página em uma tela estreita. Não coloque senhas ou chaves de serviços no código enviado ao navegador.\n\nPrática\nRevise sua página usando apenas o teclado. Depois publique os arquivos estáticos em uma hospedagem de sua escolha e teste o endereço em outro dispositivo.",
      ],
    ],
    questions: [
      [
        "Qual é a principal responsabilidade do HTML?",
        [
          "Descrever a estrutura e o significado do conteúdo",
          "Armazenar senhas com segurança",
          "Substituir o servidor",
        ],
        0,
        "HTML descreve a estrutura semântica da página; apresentação e lógica têm outras responsabilidades.",
      ],
      [
        "O que box-sizing: border-box faz?",
        [
          "Remove todas as margens",
          "Inclui padding e borda na largura declarada",
          "Impede que a página seja responsiva",
        ],
        1,
        "A caixa passa a considerar padding e borda dentro da largura e altura declaradas.",
      ],
      [
        "Como conferir se os controles da página são acessíveis por teclado?",
        [
          "Aumentando apenas o brilho da tela",
          "Removendo todos os links",
          "Percorrendo a página com Tab e observando o foco",
        ],
        2,
        "A navegação por Tab permite verificar ordem, foco visível e acesso aos controles.",
      ],
    ],
  },
  {
    slug: "javascript-na-pratica",
    title: "JavaScript para tirar ideias do papel",
    category: "Tecnologia",
    instructor: "Arthur Roberto Weege Pontes",
    image: "/images/technology.jpg",
    duration_minutes: 90,
    description:
      "Entenda variáveis, funções e eventos construindo pequenas interações. Um começo direto para quem quer dar vida às páginas e avançar no desenvolvimento web.",
    lessons: [
      [
        "Dados e decisões",
        "01 · A linguagem",
        "JavaScript trabalha com valores como textos, números e booleanos. Use const quando a referência não precisar ser reatribuída e let quando ela mudar. Evite depender de variáveis globais para compartilhar estado.\n\nOperadores de comparação ajudam a tomar decisões. Prefira === quando quiser comparar valor e tipo, sem conversões implícitas. Um if executa um bloco quando a condição é verdadeira.\n\nUma lista de tarefas pode ser representada por um array de objetos. Cada objeto pode conter id, title e completed. Dar nomes que descrevam os dados evita depender de comentários para entender cada expressão.\n\nPrática\nCrie três tarefas e filtre as que ainda não foram concluídas usando filter. Confira o resultado no console. Teste também a lista vazia e uma lista em que todas as tarefas estão concluídas.",
      ],
      [
        "Funções que resolvem uma coisa",
        "01 · A linguagem",
        "Uma função reúne instruções e pode receber parâmetros e devolver um resultado. Separar cálculo e interface facilita testar regras sem depender do navegador.\n\nPara calcular uma média, receba os valores como parâmetros, valide o caso vazio e devolva o número calculado. Evite alterar uma lista recebida quando o chamador espera que ela permaneça igual.\n\nMap transforma cada item de um array e devolve outro array. Filter seleciona itens. Reduce acumula um resultado. Escolha a operação que descreve o objetivo, sem encadear transformações desnecessárias.\n\nPrática\nEscreva uma função que receba o preço e o percentual de desconto. Teste desconto zero, desconto de 100% e percentuais inválidos. Defina o que deve acontecer em cada caso antes de escrever a implementação.",
      ],
      [
        "Eventos e requisições",
        "02 · Interações",
        "Eventos permitem reagir a ações como clique, digitação e envio de formulário. Use addEventListener para registrar a função que deve ser executada. No envio de um formulário controlado por JavaScript, preventDefault evita a navegação padrão.\n\nFetch inicia uma requisição HTTP e devolve uma Promise. Await permite aguardar seu resultado dentro de uma função async. Uma resposta HTTP 404 não faz fetch lançar um erro automaticamente: confira response.ok antes de usar os dados.\n\nA interface deve mostrar carregamento e impedir envios duplicados. Se a conexão falhar, apresente uma mensagem útil e permita tentar novamente. Nunca insira HTML recebido de usuários sem tratamento.\n\nPrática\nMonte um formulário de busca. Exiba carregamento durante a requisição, resultados quando houver dados e uma mensagem específica para resultado vazio.",
      ],
    ],
    questions: [
      [
        "Quando usar const para uma variável?",
        [
          "Quando a referência não será reatribuída",
          "Somente para números inteiros",
          "Quando o valor precisa ser global",
        ],
        0,
        "Const impede reatribuição da variável; objetos referenciados ainda podem ter propriedades alteradas.",
      ],
      [
        "Qual método seleciona itens de um array por uma condição?",
        ["map", "filter", "push"],
        1,
        "Filter cria um novo array contendo os itens que passam na condição informada.",
      ],
      [
        "O que verificar ao receber uma resposta de fetch?",
        [
          "Apenas se existe conexão Wi-Fi",
          "Somente a cor do botão",
          "response.ok ou o status HTTP",
        ],
        2,
        "Fetch resolve a Promise mesmo para vários erros HTTP; a aplicação precisa conferir o status.",
      ],
    ],
  },
  {
    slug: "design-interfaces",
    title: "Interfaces que fazem sentido",
    category: "Design",
    instructor: "Lucas Alves",
    image: "/images/design.jpg",
    duration_minutes: 60,
    description:
      "Aprenda a organizar informação, escolher uma hierarquia visual e desenhar caminhos claros. Design de interfaces com foco nas pessoas que vão usar o produto.",
    lessons: [
      [
        "Comece pela tarefa",
        "01 · Entendendo o uso",
        "Uma interface ajuda alguém a concluir uma tarefa. Antes de escolher cores, descreva quem vai usá-la, o que essa pessoa precisa fazer e quais informações já possui. Uma tela de matrícula, por exemplo, precisa deixar claros o curso, as condições e a ação de confirmação.\n\nConverse com pessoas que representam o público. Peça que contem situações reais, sem sugerir respostas. Observar uma dificuldade concreta costuma ser mais útil que perguntar se uma ideia parece boa.\n\nListe as informações necessárias para cada decisão. Retire elementos que disputam atenção sem contribuir para a tarefa.\n\nPrática\nEscolha um processo do seu cotidiano e descreva o caminho atual em cinco passos. Marque onde surgem dúvidas e proponha uma melhoria que possa ser testada.",
      ],
      [
        "Hierarquia, espaço e contraste",
        "02 · Construindo a tela",
        "Hierarquia visual indica o que ler primeiro. Tamanho, peso, posição e espaço ajudam a diferenciar título, informação de apoio e ação. Se tudo chama atenção ao mesmo tempo, a pessoa precisa descobrir sozinha o que importa.\n\nAgrupe elementos relacionados e mantenha uma escala de espaçamento consistente. Texto longo precisa de largura confortável e altura de linha suficiente. Rótulos devem continuar visíveis durante o preenchimento de campos.\n\nNão use só cor para comunicar erro ou sucesso. Combine texto e um indicador visual. Verifique contraste e ampliação do texto, especialmente em botões e mensagens pequenas.\n\nPrática\nDesenhe um formulário com três campos. Identifique a ação principal, uma mensagem de erro e uma alternativa de navegação. Teste se cada uma pode ser reconhecida sem depender da cor.",
      ],
      [
        "Teste antes de concluir",
        "03 · Validando decisões",
        "Um teste de usabilidade observa uma pessoa tentando realizar uma tarefa. Apresente o objetivo, sem explicar quais botões apertar. Diga que a interface está sendo avaliada, e não a habilidade de quem participa.\n\nAnote hesitações, caminhos inesperados e erros. Se você precisa explicar como usar uma tela, registre isso como evidência de um ponto que merece revisão. Não transforme o teste em uma demonstração guiada.\n\nDepois, agrupe dificuldades por impacto e frequência. Corrija primeiro as que impedem a tarefa principal. Uma rodada curta com poucas pessoas pode revelar problemas relevantes, mas não representa automaticamente todo o público.\n\nPrática\nPeça a alguém que use seu formulário sem ajuda. Registre três observações, faça uma alteração e repita a tarefa para verificar o efeito.",
      ],
    ],
    questions: [
      [
        "Qual é um bom ponto de partida para desenhar uma interface?",
        [
          "Escolher um efeito visual",
          "Entender a tarefa e o contexto de uso",
          "Copiar todos os recursos de um concorrente",
        ],
        1,
        "A tarefa e o contexto orientam quais informações e ações precisam aparecer.",
      ],
      [
        "Como comunicar um erro de preenchimento?",
        [
          "Somente com uma borda vermelha",
          "Escondendo o formulário",
          "Com texto explicativo e indicação visual",
        ],
        2,
        "Combinar texto e sinal visual evita depender exclusivamente da percepção de cores.",
      ],
      [
        "Durante um teste de usabilidade, o observador deve:",
        [
          "Dar a tarefa sem ensinar cada clique",
          "Corrigir cada movimento imediatamente",
          "Executar a tarefa pelo participante",
        ],
        0,
        "Observar sem conduzir permite identificar dificuldades reais da interface.",
      ],
    ],
  },
  {
    slug: "dados-com-sql",
    title: "Dados sem mistério: comece com SQL",
    category: "Tecnologia",
    instructor: "Felipe Moreira Silva",
    image: "/images/data.jpg",
    duration_minutes: 90,
    description:
      "Explore tabelas, consultas e relacionamentos. Aprenda a fazer perguntas aos dados e interpretar resultados com exemplos de uma plataforma de cursos.",
    lessons: [
      [
        "Tabelas e relacionamentos",
        "01 · Organizando dados",
        "Um banco relacional organiza dados em tabelas. Cada linha representa um registro e cada coluna descreve um atributo. Uma chave primária identifica o registro de forma única.\n\nEm uma plataforma de cursos, usuários e cursos ficam em tabelas separadas. A matrícula relaciona um usuário a um curso por meio de chaves estrangeiras. Isso evita repetir todos os dados de um curso em cada matrícula.\n\nRestrições ajudam a manter coerência. Um e-mail pode ter uma restrição de unicidade. A combinação de usuário e curso também pode ser única, impedindo matrículas duplicadas.\n\nPrática\nDesenhe as tabelas usuário, curso e matrícula. Identifique as chaves primárias e estrangeiras e explique o que aconteceria se uma matrícula apontasse para um usuário inexistente.",
      ],
      [
        "Consultando com SELECT",
        "02 · Consultas",
        "SELECT escolhe as colunas que serão retornadas. FROM indica a tabela. WHERE filtra registros e ORDER BY define a ordenação. Sem ORDER BY, a aplicação não deve depender de uma ordem específica.\n\nUma consulta como SELECT title FROM course WHERE published = true ORDER BY title retorna títulos dos cursos publicados em ordem alfabética. LIMIT restringe a quantidade retornada.\n\nAo receber um filtro digitado pelo usuário, utilize parâmetros da biblioteca de banco. Concatenar a entrada diretamente ao SQL abre espaço para injeção de SQL. Validação de formato não substitui parametrização.\n\nPrática\nEscreva uma consulta para listar cursos com mais de 60 minutos. Depois altere a ordenação para mostrar os cursos mais longos primeiro e limite o resultado a cinco registros.",
      ],
      [
        "Junções e contagens",
        "02 · Consultas",
        "JOIN combina registros de tabelas relacionadas. INNER JOIN retorna linhas que têm correspondência nos dois lados. LEFT JOIN mantém as linhas da tabela à esquerda mesmo quando não há correspondência à direita.\n\nCOUNT pode contar registros. Em uma junção externa, COUNT da chave da tabela relacionada conta apenas correspondências não nulas. GROUP BY reúne linhas por um critério antes de calcular agregações.\n\nAo contar matrículas por curso, inclua também cursos sem alunos quando o relatório precisa mostrar o catálogo completo. Use LEFT JOIN e conte a chave da matrícula para que esses cursos apareçam com zero.\n\nPrática\nDescreva uma consulta que retorne o título de cada curso e sua quantidade de matrículas. Explique por que INNER JOIN poderia deixar cursos fora do relatório.",
      ],
    ],
    questions: [
      [
        "Para que serve uma chave estrangeira?",
        [
          "Ordenar automaticamente todas as tabelas",
          "Relacionar um registro a outro",
          "Criptografar todas as colunas",
        ],
        1,
        "A chave estrangeira referencia um registro de outra tabela e ajuda a preservar a integridade.",
      ],
      [
        "Como enviar um filtro do usuário para uma consulta SQL?",
        [
          "Concatenando o texto sem tratamento",
          "Removendo apenas espaços",
          "Usando parâmetros da biblioteca de banco",
        ],
        2,
        "Parâmetros separam os valores da estrutura da consulta e evitam injeção de SQL.",
      ],
      [
        "Qual junção mantém cursos sem nenhuma matrícula no resultado?",
        [
          "LEFT JOIN partindo de cursos",
          "INNER JOIN partindo de matrículas",
          "Qualquer junção sempre mantém todas as linhas",
        ],
        0,
        "LEFT JOIN preserva as linhas da tabela à esquerda mesmo sem registros relacionados.",
      ],
    ],
  },
  {
    slug: "projetos-na-pratica",
    title: "Da ideia ao projeto: organize a entrega",
    category: "Negócios",
    instructor: "Lucas Alves",
    image: "/images/business.jpg",
    duration_minutes: 45,
    description:
      "Tire um projeto da cabeça e transforme a ideia em tarefas possíveis. Defina prioridades, acompanhe o trabalho e prepare uma entrega que outra pessoa consiga usar.",
    lessons: [
      [
        "Defina o resultado",
        "01 · Planejamento",
        "Um projeto começa com um resultado esperado. Dizer criar uma plataforma é amplo demais para orientar decisões. Descrever que um aluno deve conseguir entrar, fazer uma aula e consultar seu progresso torna o objetivo verificável.\n\nListe as condições necessárias para considerar a entrega concluída. Separe requisitos indispensáveis de melhorias que podem esperar. Registre também o que fica fora do escopo, para evitar assumir compromissos sem perceber.\n\nPrazo, capacidade da equipe e dependências limitam o trabalho possível. Um plano precisa considerar essas restrições e reservar tempo para revisão.\n\nPrática\nEscolha um projeto e escreva três critérios de aceite observáveis. Peça a outra pessoa que leia e diga como verificaria cada um.",
      ],
      [
        "Divida e acompanhe",
        "02 · Execução",
        "Uma tarefa pequena deve produzir algo que possa ser conferido. Configurar o cadastro é menos preciso que permitir cadastrar uma pessoa com nome, e-mail e senha, recusando e-mails repetidos.\n\nUse um quadro com tarefas a fazer, em andamento e concluídas. Limite a quantidade em andamento para que a equipe termine o que começou antes de abrir novas frentes. Cada tarefa precisa de responsável e critério de conclusão.\n\nRegistre bloqueios cedo. Se uma tarefa depende de uma informação externa, acompanhe essa dependência em vez de tratar a espera como trabalho concluído.\n\nPrática\nDivida um critério de aceite em três tarefas. Ordene as dependências e identifique qual resultado precisa existir para a próxima tarefa começar.",
      ],
      [
        "Entregue com evidências",
        "03 · Encerramento",
        "Uma entrega deve permitir que outra pessoa use e confira o resultado. Documente requisitos de instalação, comandos, credenciais de demonstração e limitações conhecidas. Não dependa da memória de quem desenvolveu.\n\nTeste a partir de uma instalação limpa, seguindo os próprios passos da documentação. Registre o que foi verificado e separe isso do que ainda não foi testado. Capturas ajudam a apresentar a interface, mas não substituem verificar as ações.\n\nDepois da entrega, registre dificuldades e melhorias para o próximo ciclo. Uma retrospectiva deve resultar em ações específicas, com responsáveis, em vez de apenas elogios e reclamações.\n\nPrática\nMonte uma lista de verificação para alguém que nunca viu seu projeto. Peça que essa pessoa tente executar o procedimento e anote onde precisou de ajuda.",
      ],
    ],
    questions: [
      [
        "Qual critério de aceite é verificável?",
        [
          "O sistema deve ser incrível",
          "O aluno consegue consultar seu progresso após entrar",
          "Tudo deve parecer moderno",
        ],
        1,
        "Um critério observável descreve uma ação e um resultado que podem ser conferidos.",
      ],
      [
        "Por que limitar tarefas em andamento?",
        [
          "Para impedir a colaboração",
          "Para esconder bloqueios",
          "Para concentrar esforço em concluir o trabalho iniciado",
        ],
        2,
        "Limitar trabalho em andamento reduz dispersão e ajuda a terminar entregas.",
      ],
      [
        "Como verificar instruções de instalação?",
        [
          "Seguindo os passos em um ambiente limpo",
          "Apenas conferindo se há capturas",
          "Perguntando se o texto está bonito",
        ],
        0,
        "Executar o procedimento revela passos ausentes e dependências não documentadas.",
      ],
    ],
  },
  {
    slug: "aprender-com-autonomia",
    title: "Aprender a aprender, no seu ritmo",
    category: "Desenvolvimento pessoal",
    instructor: "Felipe Moreira Silva",
    image: "/images/study.jpg",
    duration_minutes: 45,
    description:
      "Construa uma rotina possível de estudo. Organize objetivos, pratique a recuperação do conteúdo e acompanhe sua evolução sem depender de longas maratonas.",
    lessons: [
      [
        "Um plano que cabe na rotina",
        "01 · Preparação",
        "Planejar o estudo começa por reconhecer o tempo disponível. Uma rotina possível é mais útil que uma agenda ideal que nunca acontece. Escolha horários curtos e defina uma tarefa específica para cada sessão.\n\nTroque estudar programação por concluir uma aula e resolver dois exercícios. Um objetivo concreto permite decidir quando a sessão terminou e o que deve vir depois. Prepare o material e reduza interrupções previsíveis.\n\nObserve seu próprio ritmo. Se o plano falhar repetidamente, ajuste duração, horário ou dificuldade. O registro serve para orientar mudanças, não para punir quem está aprendendo.\n\nPrática\nReserve três sessões de vinte minutos na próxima semana. Escreva o objetivo de cada uma e deixe uma alternativa de horário para imprevistos.",
      ],
      [
        "Recupere antes de reler",
        "02 · Estudo ativo",
        "Depois de estudar um assunto, feche o material e tente explicar o que lembra. Essa recuperação ativa mostra quais partes você consegue reconstruir e quais precisam de revisão.\n\nFaça perguntas sobre o conteúdo, resolva exercícios e compare a resposta com uma referência. O erro oferece informação quando você entende por que aconteceu e tenta novamente. Apenas reconhecer uma frase durante a releitura pode dar uma impressão exagerada de domínio.\n\nDistribua revisões ao longo de vários dias. Misture explicação, exemplos e aplicação. Não existe um único intervalo que funcione igualmente para todas as pessoas e conteúdos.\n\nPrática\nEscolha uma aula já concluída e escreva três perguntas sem olhar o texto. Responda de memória, confira o material e registre uma dúvida para revisar depois.",
      ],
      [
        "Acompanhe o que consegue fazer",
        "03 · Continuidade",
        "Tempo de estudo e aulas assistidas são registros úteis, mas não mostram sozinhos o que foi aprendido. Observe também quais problemas você consegue resolver e o que consegue explicar com suas próprias palavras.\n\nMantenha exemplos do seu trabalho: um exercício, um resumo ou um pequeno projeto. Compare tentativas ao longo do tempo para identificar mudanças. Uma avaliação é uma fotografia de um momento e pode orientar a próxima revisão.\n\nAo terminar um curso, escolha uma aplicação pequena para o conteúdo. Se houver lacunas, volte às aulas relacionadas. Pedir ajuda com uma dúvida específica facilita receber uma resposta útil.\n\nPrática\nEscreva uma coisa que você já consegue fazer, uma que ainda exige consulta e uma próxima ação. Use essa lista para planejar a semana seguinte.",
      ],
    ],
    questions: [
      [
        "Qual objetivo orienta melhor uma sessão curta de estudo?",
        [
          "Aprender tudo de uma vez",
          "Concluir uma aula e resolver dois exercícios",
          "Deixar o material aberto o dia inteiro",
        ],
        1,
        "Objetivos concretos ajudam a planejar o tempo e identificar quando a tarefa foi concluída.",
      ],
      [
        "O que caracteriza recuperação ativa?",
        [
          "Apenas reler o mesmo parágrafo",
          "Copiar o texto sem pensar",
          "Tentar explicar ou responder sem consultar o material",
        ],
        2,
        "Recuperar o conteúdo de memória revela o que foi compreendido e o que precisa ser revisado.",
      ],
      [
        "Qual registro ajuda a acompanhar a aprendizagem?",
        [
          "Problemas que você já consegue resolver",
          "Somente a quantidade de abas abertas",
          "Apenas o tamanho do caderno",
        ],
        0,
        "A capacidade de aplicar e explicar o conteúdo oferece evidências do aprendizado.",
      ],
    ],
  },
]
