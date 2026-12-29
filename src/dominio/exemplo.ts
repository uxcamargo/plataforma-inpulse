import { DIA, HORA } from './texto';
import type { Candidatura, Estado, Tarefa } from './tipos';

export const VERSAO = 2;

/** Dados fictícios. Endereços terminam em .example, domínio reservado que não existe. */
export function estadoInicial(agora = Date.now()): Estado {
  const ha = (dias: number, horas = 0) => agora - dias * DIA - horas * HORA;

  const tarefas: Tarefa[] = [
    { id: 't1', startupId: 'diego', area: 'marketing', tipoId: 'pagina-venda', titulo: 'Escrever a página de venda do plano pago',
      problema: 'O plano pago do app de estudos está pronto, mas o texto que escrevi parece manual técnico. Preciso que quem usa o plano gratuito entenda o que ganha ao assinar.',
      entrega: 'Texto completo da página, dividido por seção, em um documento editável.',
      criterios: ['A primeira seção explica o plano em uma frase', 'Há resposta para 5 dúvidas de quem estuda para concurso'],
      horas: 8, prazoDias: 10, valor: 280, pagamento: { tipo: 'metade' }, revisoes: 2, portfolio: 'publica', limite: 10, publicadaEm: ha(0, 3), status: 'aberta' },
    { id: 't2', startupId: 'marina', area: 'dev', tipoId: 'integracao', titulo: 'Criar um lembrete de consulta por WhatsApp',
      problema: 'As clínicas pedem um lembrete automático antes da consulta. Queremos um primeiro módulo separado, que nosso dev vai revisar e ligar ao sistema depois.',
      entrega: 'Script que lê uma agenda fictícia e monta as mensagens de lembrete, sem enviar a ninguém de verdade.',
      criterios: ['O script gera o lembrete 24 horas antes de cada consulta', 'Roda só com a agenda fictícia de exemplo', 'O README explica como instalar'],
      horas: 24, prazoDias: 21, valor: 1080, pagamento: { tipo: 'metade' }, revisoes: 2, portfolio: 'sem_citar', isolamento: 'repositorio', semAcesso: true, limite: 10, publicadaEm: ha(1), status: 'aberta' },
    { id: 't3', startupId: 'marina', area: 'marketing', tipoId: 'emails', titulo: 'Escrever 5 e-mails para quem testou e não assinou',
      problema: 'Muita clínica testa o sistema por 14 dias e some. Quero uma sequência curta que lembre o que a pessoa já fez no teste e convide para assinar.',
      entrega: 'Textos de 5 e-mails, com assunto e botão, em um documento editável.',
      criterios: ['Os 5 e-mails têm assunto, texto e chamada para ação', 'Cada e-mail cabe em até 150 palavras'],
      horas: 10, prazoDias: 10, valor: 350, pagamento: { tipo: 'entrega' }, revisoes: 2, portfolio: 'publica', limite: 10, publicadaEm: ha(3), status: 'aberta' },
    { id: 't4', startupId: 'quintal', area: 'design', tipoId: 'telas', titulo: 'Redesenhar o cadastro de assinantes',
      problema: 'Quem assina a cesta de hortaliças desiste na escolha do dia de entrega. O caminho tem três telas e a do meio confunde.',
      entrega: 'Arquivo do Figma com 3 telas, em celular e computador.',
      criterios: ['As telas cobrem o caminho inteiro, com estado de erro', 'O arquivo usa componentes e estilos nomeados'],
      horas: 16, prazoDias: 14, valor: 640, pagamento: { tipo: 'metade' }, revisoes: 2, portfolio: 'publica', limite: 10, publicadaEm: ha(2), status: 'aberta' },
    { id: 't5', startupId: 'lume', area: 'dev', tipoId: 'componente', titulo: 'Programar um calendário de horários para salões',
      problema: 'Precisamos de um calendário semanal em que o salão marque horários livres. Temos o desenho pronto e vamos integrar por conta própria.',
      entrega: 'Componente em React, em um projeto separado, com página de demonstração.',
      criterios: ['Funciona por teclado e toque', 'A demonstração mostra a semana vazia, cheia e com conflito'],
      horas: 18, prazoDias: 20, valor: 810, pagamento: { tipo: 'dias', dias: 15 }, revisoes: 2, portfolio: 'publica', isolamento: 'repositorio', semAcesso: true, limite: 20, publicadaEm: ha(4), status: 'aberta' },
    { id: 't6', startupId: 'boapraca', area: 'dev', tipoId: 'pagina-estatica', titulo: 'Programar a página para síndicos',
      problema: 'Temos o layout de uma página para apresentar o serviço a síndicos. Falta transformar em código. A campanha é sigilosa até o lançamento.',
      entrega: 'Página em HTML e CSS, enviada em arquivo.',
      criterios: ['A página segue o layout em celular e computador', 'Abre sem instalar nada'],
      horas: 12, prazoDias: 14, valor: 540, pagamento: { tipo: 'dias', dias: 30 }, revisoes: 1, portfolio: 'nao_publica', isolamento: 'arquivo', semAcesso: true, limite: null, publicadaEm: ha(5), status: 'aberta' },
    { id: 't7', startupId: 'boapraca', area: 'design', tipoId: 'apresentacao', titulo: 'Diagramar a apresentação para assembleias',
      problema: 'O texto de 12 slides está escrito, mas cada um tem um visual. Vamos usar em assembleias de condomínio, com projetor antigo.',
      entrega: 'Apresentação editável de 12 slides, com o texto já fornecido.',
      criterios: ['Todos os slides usam o mesmo modelo', 'O texto é legível em uma tela projetada'],
      horas: 8, prazoDias: 7, valor: 320, pagamento: { tipo: 'entrega' }, revisoes: 2, portfolio: 'publica', limite: 5, publicadaEm: ha(3, 5), status: 'aberta' },
    { id: 't8', startupId: 'patricia', area: 'marketing', tipoId: 'estudo-caso', titulo: 'Transformar 1 entrevista em estudo de caso',
      problema: 'Temos três entrevistas gravadas com transportadoras. Queremos começar por uma: 40 minutos de áudio, já transcritos e autorizados pelo cliente.',
      entrega: 'Um estudo de caso de até 2 páginas, em um documento editável.',
      criterios: ['O texto mostra problema, solução e resultado', 'Todas as falas citadas estão na entrevista'],
      horas: 12, prazoDias: 14, valor: 420, pagamento: { tipo: 'dias', dias: 20 }, revisoes: 2, portfolio: 'publica', limite: 10, publicadaEm: ha(3, 2), status: 'combinado' },
    { id: 't9', startupId: 'quintal', area: 'design', tipoId: 'pecas', titulo: 'Criar 6 peças sobre a safra do mês',
      problema: 'Todo mês mudam as hortaliças da cesta e as artes saem atrasadas. Queremos um conjunto que dê para reaproveitar.',
      entrega: '6 peças em imagem, com o arquivo editável.',
      criterios: ['As 6 peças seguem as cores e fontes da marca', 'Há versão quadrada e vertical de cada uma'],
      horas: 8, prazoDias: 7, valor: 300, pagamento: { tipo: 'entrega' }, revisoes: 2, portfolio: 'publica', limite: 10, publicadaEm: ha(12), status: 'fechada' },
  ];

  let n = 0;
  const cand = (tarefaId: string, estudanteId: string, projetoId: string, dias: number, status: Candidatura['status'], mensagem: string, extra: Pick<Candidatura, 'link' | 'motivo'> = {}): Candidatura =>
    ({ id: `c0${++n}`, tarefaId, estudanteId, projetoId, mensagem, enviadaEm: ha(dias, 1), status, ...extra });

  return {
    versao: VERSAO, agora, seq: 100, sessao: null, listaVazia: false, tarefas,
    startups: [
      { id: 'marina', persona: 'Cofundadora, equipe de 4 pessoas', nome: 'Vetria', faz: 'Sistema de gestão para clínicas veterinárias', site: 'https://vetria.example', responsavel: 'Marina Teles', email: 'marina@vetria.example', telefone: '(31) 90000-0001' },
      { id: 'diego', persona: 'Fundador solo e desenvolvedor', nome: 'Passa Já', faz: 'App de estudos para concursos', site: 'https://passaja.example', responsavel: 'Diego Farias', email: 'diego@passaja.example', telefone: '(48) 90000-0002' },
      { id: 'patricia', persona: 'Gerente de marketing, empresa de 22 pessoas', nome: 'Cargueiro', faz: 'Plataforma de logística para transportadoras', site: 'https://cargueiro.example', responsavel: 'Patrícia Moura', email: 'patricia@cargueiro.example', telefone: '(11) 90000-0003' },
      { id: 'quintal', nome: 'Quintal', faz: 'Assinatura de cestas de hortaliças', site: 'https://quintal.example', responsavel: 'Renata Prado', email: 'renata@quintal.example', telefone: '(19) 90000-0004' },
      { id: 'lume', nome: 'Lume', faz: 'Agenda online para salões de beleza', site: 'https://lume.example', responsavel: 'Otávio Reis', email: 'otavio@lume.example', telefone: '(21) 90000-0005' },
      { id: 'boapraca', nome: 'Boa Praça', faz: 'Gestão de condomínios pequenos', site: 'https://boapraca.example', responsavel: 'Sônia Lacerda', email: 'sonia@boapraca.example', telefone: '(51) 90000-0006' },
    ],
    estudantes: [
      { id: 'lucas', persona: 'Desenvolve e nunca teve projeto pago', nome: 'Lucas', sobrenome: 'Andrade', area: 'dev', conhecimentos: ['React', 'TypeScript', 'HTML e CSS', 'Node básico'], email: 'lucas.andrade@correio.example', telefone: '(19) 90000-0011', matricula: { status: 'nao_enviada' },
        projetos: [{ id: 'pl1', titulo: 'Sistema de agendamento', tipo: 'academico', contexto: 'Trabalho em grupo de quatro pessoas para uma barbearia fictícia: agenda, cadastro e aviso de horário.', papel: 'Fiz toda a interface em React e a regra que impede dois clientes no mesmo horário.', link: 'https://codigo.example/agendamento' }] },
      { id: 'camila', persona: 'Trabalha em outra área e tem poucas horas', nome: 'Camila', sobrenome: 'Rocha', area: 'marketing', conhecimentos: ['Redação', 'Planejamento de campanha', 'Atendimento ao público'], email: 'camila.rocha@correio.example', telefone: '(41) 90000-0012', matricula: { status: 'verificada', validade: agora + 150 * DIA },
        projetos: [{ id: 'pc1', titulo: 'Campanha de reabertura de uma cafeteria', tipo: 'ficticio', contexto: 'Plano de campanha para uma cafeteria inventada, com público, mensagens e calendário de quatro semanas.', papel: 'Fiz sozinha a pesquisa de público, os textos e o calendário.' }] },
      { id: 'rafael', persona: 'Foco em UX/UI, busca um caso real', nome: 'Rafael', sobrenome: 'Nunes', area: 'design', conhecimentos: ['Figma', 'UX/UI', 'Componentes', 'Prototipagem'], email: 'rafael.nunes@correio.example', telefone: '(81) 90000-0013', matricula: { status: 'verificada', validade: agora + 120 * DIA },
        projetos: [{ id: 'pr1', titulo: 'Redesenho de um app de ônibus', tipo: 'pessoal', contexto: 'Refiz a busca de linhas de um app de transporte, porque a informação do próximo ônibus ficava escondida.', papel: 'Cuidei da hierarquia, dos componentes e do protótipo. Conversei com cinco amigos que usam ônibus.', link: 'https://portfolio.example/onibus' }] },
      { id: 'bruna', nome: 'Bruna', sobrenome: 'Lima', area: 'marketing', conhecimentos: ['E-mail marketing', 'Redação'], email: 'bruna@correio.example', telefone: '(85) 90000-0014', matricula: { status: 'verificada', validade: agora + 90 * DIA },
        projetos: [{ id: 'pb1', titulo: 'Boletim semanal de uma feira de livros', tipo: 'pessoal', contexto: 'Boletim por e-mail para os moradores do bairro, com a agenda da feira.', papel: 'Escrevi oito edições e testei dois tipos de assunto.' }] },
      { id: 'joao', nome: 'João', sobrenome: 'Pires', area: 'marketing', conhecimentos: ['Redes sociais', 'Textos curtos'], email: 'joao@correio.example', telefone: '(62) 90000-0015', matricula: { status: 'verificada', validade: agora + 90 * DIA },
        projetos: [{ id: 'pj1', titulo: 'Lançamento de um jogo de tabuleiro', tipo: 'academico', contexto: 'Plano de lançamento para um jogo criado em sala.', papel: 'Escrevi os textos das publicações e o roteiro do vídeo.' }] },
      { id: 'yasmin', nome: 'Yasmin', sobrenome: 'Costa', area: 'dev', conhecimentos: ['Python', 'Automação', 'Planilhas'], email: 'yasmin@correio.example', telefone: '(71) 90000-0016', matricula: { status: 'verificada', validade: agora + 90 * DIA },
        projetos: [{ id: 'py1', titulo: 'Robô de avisos do condomínio', tipo: 'pessoal', contexto: 'Script que lê uma planilha e prepara avisos de manutenção para os moradores.', papel: 'Programei tudo e escrevi o guia de instalação.' }] },
      { id: 'tiago', nome: 'Tiago', sobrenome: 'Melo', area: 'design', conhecimentos: ['Diagramação', 'Identidade visual'], email: 'tiago@correio.example', telefone: '(27) 90000-0017', matricula: { status: 'verificada', validade: agora + 90 * DIA },
        projetos: [{ id: 'pt1', titulo: 'Relatório anual de uma biblioteca', tipo: 'academico', contexto: 'Diagramação de um relatório de 20 páginas com gráficos.', papel: 'Defini a grade, os estilos de texto e os gráficos.' }] },
      { id: 'helena', nome: 'Helena', sobrenome: 'Dias', area: 'design', conhecimentos: ['Ilustração', 'Apresentações'], email: 'helena@correio.example', telefone: '(92) 90000-0018', matricula: { status: 'verificada', validade: agora + 90 * DIA },
        projetos: [{ id: 'ph1', titulo: 'Guia ilustrado de trilhas', tipo: 'pessoal', contexto: 'Guia de bolso com cinco trilhas da região.', papel: 'Desenhei os mapas e montei as páginas.' }] },
      { id: 'andre', nome: 'André', sobrenome: 'Sales', area: 'design', conhecimentos: ['Apresentações', 'Ícones'], email: 'andre@correio.example', telefone: '(61) 90000-0019', matricula: { status: 'verificada', validade: agora + 90 * DIA },
        projetos: [{ id: 'pa1', titulo: 'Modelo de slides para um grupo de estudos', tipo: 'academico', contexto: 'Modelo usado por doze colegas em seminários.', papel: 'Criei a grade, os ícones e um guia de uso.' }] },
      { id: 'livia', nome: 'Lívia', sobrenome: 'Freitas', area: 'design', conhecimentos: ['Tipografia', 'Diagramação'], email: 'livia@correio.example', telefone: '(84) 90000-0020', matricula: { status: 'verificada', validade: agora + 90 * DIA },
        projetos: [{ id: 'pf1', titulo: 'Cartazes para um cineclube', tipo: 'pessoal', contexto: 'Série de seis cartazes com o mesmo sistema visual.', papel: 'Fiz o sistema, os cartazes e a impressão.' }] },
    ],
    candidaturas: [
      cand('t3', 'bruna', 'pb1', 2, 'enviada', 'Já escrevi oito edições de um boletim e aprendi a cortar texto. Começaria pelo que a clínica já cadastrou durante o teste.', { link: 'https://textosdabruna.example' }),
      cand('t3', 'joao', 'pj1', 1, 'enviada', 'Gosto de textos curtos com um pedido só. Entregaria o primeiro e-mail logo no início, para acertar o tom antes dos outros.'),
      cand('t2', 'yasmin', 'py1', 0, 'enviada', 'Fiz um robô parecido, que lê uma planilha e prepara avisos. Consigo separar bem a parte que monta a mensagem.', { link: 'https://github.example/yasmin-dev' }),
      cand('t4', 'rafael', 'pr1', 1, 'em_analise', 'O dia de entrega parece o mesmo problema que resolvi na busca de linhas: a informação que decide estava escondida.', { link: 'https://portfolio.example/rafael' }),
      cand('t4', 'helena', 'ph1', 1, 'em_analise', 'Tenho cuidado com instruções passo a passo e posso ilustrar os dias de entrega.', { link: 'https://helenailustra.example' }),
      cand('t7', 'tiago', 'pt1', 2, 'em_analise', 'Diagramei um relatório com muitos dados e posso montar um modelo fácil de reaproveitar.', { link: 'https://portfolio.example/tiago' }),
      cand('t7', 'helena', 'ph1', 2, 'em_analise', 'Penso primeiro no fundo da sala: letra grande e pouco texto por slide.', { link: 'https://helenailustra.example' }),
      cand('t7', 'andre', 'pa1', 2, 'em_analise', 'Meu modelo de slides já é usado por doze pessoas e tem versão de alto contraste.'),
      cand('t7', 'livia', 'pf1', 1, 'em_analise', 'Faço cartazes, então penso em leitura a distância o tempo todo.', { link: 'https://cartazesdalivia.example' }),
      cand('t7', 'rafael', 'pr1', 1, 'em_analise', 'Posso criar os slides como componentes, para a equipe montar novas versões.', { link: 'https://portfolio.example/rafael' }),
      cand('t8', 'camila', 'pc1', 2, 'escolhida', 'Trabalho com atendimento e sei ouvir o que a pessoa quis dizer. Consigo dedicar os fins de semana.'),
      cand('t8', 'joao', 'pj1', 1, 'em_analise', 'Já escrevi roteiros e posso destacar as melhores falas da entrevista.'),
      cand('t9', 'livia', 'pf1', 11, 'escolhida', 'A série de cartazes que fiz usa um sistema que muda de cor a cada edição, como a safra.', { link: 'https://cartazesdalivia.example' }),
      cand('t9', 'rafael', 'pr1', 10, 'nao_escolhida', 'Posso montar as peças com componentes no Figma, fáceis de trocar todo mês.', { link: 'https://portfolio.example/rafael', motivo: 'Outra pessoa foi escolhida.' }),
    ],
    combinados: [
      { id: 'k1', tarefaId: 't8', candidaturaId: 'c011', criadoEm: ha(0, 20), startupEm: ha(0, 19), status: 'pendente' },
      { id: 'k2', tarefaId: 't9', candidaturaId: 'c013', criadoEm: ha(9), startupEm: ha(9), estudanteEm: ha(8), status: 'confirmado' },
    ],
    avisos: [
      { id: 'av1', papel: 'estudante', para: 'camila', texto: 'A startup confirmou "Transformar 1 entrevista em estudo de caso". Falta você.', link: '/combinado/k1', em: ha(0, 19), lido: false },
      { id: 'av2', papel: 'startup', para: 'marina', texto: 'Yasmin C. se candidatou a "Criar um lembrete de consulta por WhatsApp".', link: '/startup/tarefas/t2', em: ha(0, 1), lido: false },
      { id: 'av3', papel: 'estudante', para: 'rafael', texto: 'Criar 6 peças sobre a safra do mês: Outra pessoa foi escolhida.', link: '/candidaturas', em: ha(8), lido: true },
    ],
  };
}
