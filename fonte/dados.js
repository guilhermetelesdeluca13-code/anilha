// Base de grupos, exercícios e divisões semanais. Edite aqui para mudar o conteúdo do app.
// Grupo: [id, nome, partes do mapa corporal, tamanho (2 = grande, 1 = pequeno), ordem no treino combinado]
const GRUPOS = [
  ['peito', 'Peito', ['chest'], 2, 5],
  ['costas', 'Costas', ['upper-back'], 2, 4],
  ['ombros', 'Ombros', ['deltoids'], 2, 6],
  ['trapezio', 'Trapézio', ['trapezius'], 1, 8],
  ['biceps', 'Bíceps', ['biceps'], 1, 11],
  ['triceps', 'Tríceps', ['triceps'], 1, 10],
  ['antebraco', 'Antebraço', ['forearm'], 1, 12],
  ['abdomen', 'Abdômen', ['abs', 'obliques'], 1, 14],
  ['lombar', 'Lombar', ['lower-back'], 1, 7],
  ['gluteos', 'Glúteos', ['gluteal'], 2, 2],
  ['quadriceps', 'Coxa anterior', ['quadriceps'], 2, 1],
  ['posterior', 'Coxa posterior', ['hamstring'], 2, 3],
  ['adutores', 'Adutores e abdutores', ['adductors'], 1, 9],
  ['panturrilha', 'Panturrilhas', ['calves', 'tibialis'], 1, 13],
];

const EQUIP = { barra: 'Barra', halteres: 'Halteres', polia: 'Polia', maquina: 'Máquina', corpo: 'Peso do corpo' };

// Exercício: [id, imagem, nome, também chamado de, grupo, secundários, equipamentos,
//   C = composto / I = isolado, padrão de movimento, séries, repetições, descanso (s), passos, erro comum]
// A ordem dentro do grupo é a prioridade: o montador escolhe de cima para baixo, sem repetir padrão.
const LISTA = [
  // Peito
  ['supino-reto', '0042', 'Supino reto com barra', 'bench press', 'peito', 'triceps ombros', 'barra', 'C', 'supino', 4, '6–10', 150, 'Deite com os pés firmes no chão e as escápulas juntas e para baixo.|Segure a barra um pouco além da largura dos ombros.|Desça até tocar a linha dos mamilos, cotovelos a uns 45–60° do tronco.|Empurre até quase estender os braços, sem perder o apoio das escápulas.', 'Quicar a barra no peito ou abrir os cotovelos em 90°.'],
  ['supino-inclinado-halteres', '0061', 'Supino inclinado com halteres', 'incline dumbbell press', 'peito', 'ombros triceps', 'halteres', 'C', 'inclinado', 3, '8–12', 120, 'Ajuste o banco entre 30° e 45°.|Comece com os halteres na linha da parte alta do peito.|Empurre para cima aproximando os halteres, sem batê-los.|Desça em 2 a 3 segundos até sentir o peito alongar.', 'Inclinar demais o banco: acima de 45° o ombro assume o trabalho.'],
  ['crossover', '0048', 'Crossover na polia alta', 'cross over, cruzamento de cabos', 'peito', 'ombros', 'polia', 'I', 'crucifixo', 3, '12–15', 75, 'Dê um passo à frente das polias e incline levemente o tronco.|Mantenha os cotovelos semiflexionados e fixos.|Feche os braços à frente do quadril, como num abraço.|Volte devagar até sentir o peito alongar.', 'Dobrar e estender os cotovelos, o que transforma o movimento em supino.'],
  ['paralelas-peito', '0054', 'Paralelas com tronco inclinado', 'mergulho, chest dips', 'peito', 'triceps ombros', 'corpo', 'C', 'mergulho', 3, '8–12', 120, 'Apoie-se nas barras e incline o tronco à frente.|Desça flexionando os cotovelos, abrindo-os levemente.|Pare quando o braço ficar paralelo ao chão.|Suba contraindo o peito.', 'Descer além do que o ombro permite sem dor.'],
  ['crucifixo-inclinado', '0062', 'Crucifixo inclinado com halteres', 'incline fly, abertura', 'peito', 'ombros', 'halteres', 'I', 'crucifixo', 3, '10–15', 75, 'Deite no banco inclinado com os halteres acima do peito e as palmas frente a frente.|Abra os braços em arco, com cotovelos semiflexionados.|Pare ao sentir o peito alongar.|Feche pelo mesmo arco.', 'Usar carga alta e perder o arco do movimento.'],
  ['supino-maquina', '0066', 'Supino na máquina', 'chest press, supino vertical', 'peito', 'triceps ombros', 'maquina', 'C', 'supino', 3, '10–12', 90, 'Ajuste o assento para as manoplas ficarem na altura do meio do peito.|Apoie as costas e junte as escápulas.|Empurre até quase estender os cotovelos.|Volte controlando, sem deixar as placas baterem.', 'Descolar os ombros do encosto no fim do movimento.'],
  ['supino-halteres', '0055', 'Supino reto com halteres', 'dumbbell bench press', 'peito', 'triceps ombros', 'halteres', 'C', 'supino', 3, '8–12', 120, 'Deite com os halteres ao lado do peito.|Empurre para cima aproximando os halteres.|Desça até os cotovelos passarem um pouco da linha do banco.', 'Descer rápido e perder a estabilidade do ombro.'],
  ['supino-inclinado-barra', '0043', 'Supino inclinado com barra', 'incline bench press', 'peito', 'ombros triceps', 'barra', 'C', 'inclinado', 3, '8–10', 120, 'Banco a 30–45°, escápulas juntas.|Desça a barra até a parte alta do peito.|Empurre em linha reta para cima.', 'Tirar o quadril do banco para vencer a carga.'],
  ['supino-declinado', '0051', 'Supino declinado com barra', 'decline bench press', 'peito', 'triceps', 'barra', 'C', 'declinado', 3, '8–10', 120, 'Prenda bem os pés no apoio.|Desça a barra até a parte baixa do peito.|Empurre até quase estender os braços.', 'Treinar sem alguém para ajudar a devolver a barra.'],
  ['flexao', '0077', 'Flexão de braço', 'apoio, push-up', 'peito', 'triceps ombros abdomen', 'corpo', 'C', 'supino', 3, '10–20', 75, 'Mãos um pouco além da largura dos ombros.|Corpo reto da cabeça aos calcanhares, abdômen firme.|Desça até o peito quase tocar o chão.|Empurre sem deixar o quadril cair.', 'Deixar o quadril afundar ou subir.'],
  ['flexao-pes-elevados', '0075', 'Flexão com os pés elevados', 'flexão declinada', 'peito', 'ombros triceps', 'corpo', 'C', 'inclinado', 3, '8–15', 90, 'Apoie os pés num banco e as mãos no chão.|Mantenha o corpo alinhado.|Desça até o rosto se aproximar do chão.|Empurre até estender os braços.', 'Projetar a cabeça à frente em vez de descer o peito.'],

  // Costas
  ['barra-fixa', '0087', 'Barra fixa pronada', 'pull-up', 'costas', 'biceps antebraco', 'corpo', 'C', 'puxada', 4, '6–10', 150, 'Pegada pronada, um pouco além da largura dos ombros.|Inicie puxando as escápulas para baixo.|Suba até o queixo passar a barra, com os cotovelos apontando para o chão.|Desça até quase estender os braços.', 'Balançar o corpo para subir. Se não chegar a 6, use elástico ou o graviton.'],
  ['remada-curvada', '0026', 'Remada curvada supinada', 'bent-over row', 'costas', 'biceps lombar', 'barra', 'C', 'remada', 4, '8–10', 120, 'Incline o tronco a cerca de 45°, joelhos semiflexionados.|Mantenha a coluna neutra e o abdômen firme.|Puxe a barra em direção ao umbigo.|Desça controlando até estender os braços.', 'Arredondar a lombar ou subir o tronco a cada repetição.'],
  ['puxada-triangulo', '0096', 'Puxada alta com triângulo', 'pulldown, puxador frente', 'costas', 'biceps', 'polia', 'C', 'puxada', 3, '10–12', 90, 'Prenda as coxas sob o apoio.|Puxe o triângulo até a parte alta do peito.|Leve os cotovelos para baixo e para trás.|Volte devagar até alongar o dorsal.', 'Deitar o tronco para trás e puxar com o impulso.'],
  ['remada-baixa', '0025', 'Remada baixa na polia', 'remada sentada, cable row', 'costas', 'biceps', 'polia', 'C', 'remada', 3, '10–12', 90, 'Sente com o tronco ereto e os joelhos semiflexionados.|Puxe até o abdômen juntando as escápulas.|Segure um segundo.|Estenda os braços sem arredondar a lombar.', 'Transformar o exercício num balanço de tronco.'],
  ['pulldown-estendido', '0092', 'Pulldown com braços estendidos', 'pullover na polia', 'costas', 'triceps', 'polia', 'I', 'extensao-ombro', 3, '12–15', 75, 'De pé, segure a barra na polia alta com os braços quase estendidos.|Leve a barra até as coxas num arco.|Contraia o dorsal embaixo.|Volte até a altura da cabeça.', 'Flexionar os cotovelos e acionar o tríceps.'],
  ['serrote', '0024', 'Remada unilateral com halter', 'serrote', 'costas', 'biceps ombros', 'halteres', 'C', 'remada', 3, '10–12 cada', 90, 'Apoie a mão e, se preferir, o joelho no banco.|Mantenha as costas paralelas ao chão.|Puxe o halter em direção ao quadril.|Desça até alongar bem o dorsal.', 'Girar o tronco para subir o peso.'],
  ['puxada-supinada', '0095', 'Puxada supinada', 'pulldown pegada invertida', 'costas', 'biceps', 'polia', 'C', 'puxada', 3, '10–12', 90, 'Pegada supinada na largura dos ombros.|Puxe a barra até a parte alta do peito.|Mantenha os cotovelos próximos ao corpo.|Volte controlando.', 'Puxar só com os braços, sem mover as escápulas.'],
  ['remada-cavalinho', '0029', 'Remada cavalinho', 'T-bar row', 'costas', 'biceps lombar', 'maquina', 'C', 'remada', 3, '8–12', 120, 'Pés na plataforma, tronco inclinado e coluna neutra.|Puxe a alça até o abdômen.|Junte as escápulas no topo.|Desça até estender os braços.', 'Usar tanta anilha que o movimento fica curto.'],
  ['pullover', '0079', 'Pullover com halter', 'dumbbell pullover', 'costas', 'peito triceps', 'halteres', 'I', 'extensao-ombro', 3, '10–15', 75, 'Deite no banco com o halter acima do peito.|Leve-o para trás da cabeça com os cotovelos levemente flexionados.|Pare ao sentir alongar.|Volte pelo mesmo arco.', 'Arquear a lombar para ganhar amplitude.'],
  ['remada-invertida', '0086', 'Remada invertida na barra', 'body row, remada australiana', 'costas', 'biceps', 'corpo', 'C', 'remada', 3, '8–15', 90, 'Fique sob uma barra fixa à altura da cintura.|Corpo reto, calcanhares no chão.|Puxe o peito até a barra.|Desça até estender os braços.', 'Deixar o quadril cair.'],

  // Ombros
  ['desenvolvimento-barra', '0004', 'Desenvolvimento militar sentado', 'military press', 'ombros', 'triceps trapezio', 'barra', 'C', 'desenvolvimento', 4, '6–10', 150, 'Sente com o tronco ereto e o abdômen firme.|Comece com a barra na altura do queixo.|Empurre acima da cabeça, passando rente ao rosto.|Desça controlando até o queixo.', 'Arquear demais a lombar no fim da subida.'],
  ['elevacao-lateral', '0018', 'Elevação lateral com halteres', 'lateral raise', 'ombros', 'trapezio', 'halteres', 'I', 'lateral', 4, '12–20', 60, 'Halteres ao lado do corpo, cotovelos semiflexionados.|Eleve até a altura dos ombros, conduzindo pelos cotovelos.|Segure um instante.|Desça em 2 a 3 segundos.', 'Subir com impulso do tronco ou encolher os ombros.'],
  ['crucifixo-invertido', '0032', 'Crucifixo invertido no banco', 'reverse fly, posterior de ombro', 'ombros', 'costas trapezio', 'halteres', 'I', 'posterior-ombro', 3, '12–15', 60, 'Incline o tronco com a testa apoiada no banco.|Halteres pendentes, palmas frente a frente.|Abra os braços até a linha dos ombros.|Desça sem relaxar.', 'Juntar demais as escápulas e trabalhar mais as costas.'],
  ['desenvolvimento-halteres', '0031', 'Desenvolvimento inclinado com halteres', 'dumbbell shoulder press', 'ombros', 'triceps peito', 'halteres', 'C', 'desenvolvimento', 3, '8–12', 120, 'Regule o encosto bem alto, perto de 75°.|Halteres na linha das orelhas.|Empurre acima da cabeça sem bater os pesos.|Desça até os cotovelos ficarem na linha dos ombros.', 'Encurtar a descida.'],
  ['crucifixo-invertido-polia', '0035', 'Crucifixo invertido na polia', 'rear delt cable', 'ombros', 'costas', 'polia', 'I', 'posterior-ombro', 3, '12–15', 60, 'Sente entre as polias baixas com o tronco inclinado.|Segure os cabos cruzados.|Abra os braços até a altura dos ombros.|Volte devagar.', 'Levantar o tronco durante a subida.'],
  ['elevacao-lateral-polia', '0017', 'Elevação lateral inclinada na polia', 'bent-over cable raise', 'ombros', 'trapezio', 'polia', 'I', 'lateral', 3, '12–15 cada', 60, 'Incline o tronco e segure o cabo da polia baixa oposta.|Eleve o braço para o lado até a linha do ombro.|Volte sem deixar as placas baterem.', 'Girar o tronco para completar a repetição.'],
  ['remada-alta', '0014', 'Remada alta com barra', 'upright row', 'ombros', 'trapezio biceps', 'barra', 'C', 'remada-alta', 3, '10–12', 90, 'Pegada na largura dos ombros ou mais aberta.|Suba a barra rente ao corpo, com os cotovelos na frente do movimento.|Pare com os cotovelos na altura dos ombros.|Desça controlando.', 'Pegada fechada e cotovelos acima dos ombros, o que pode pinçar o ombro.'],
  ['elevacao-frontal', '0033', 'Elevação frontal alternada', 'front raise', 'ombros', 'peito', 'halteres', 'I', 'frontal', 3, '10–15', 60, 'Halteres à frente das coxas.|Eleve um braço de cada vez até a altura dos olhos.|Desça devagar enquanto prepara o outro.', 'Balançar o quadril.'],
  ['elevacao-frontal-polia', '0008', 'Elevação frontal na polia', 'cable front raise', 'ombros', 'peito', 'polia', 'I', 'frontal', 3, '12–15 cada', 60, 'De costas para a polia baixa, segure a alça ao lado da coxa.|Eleve o braço à frente até a altura do ombro.|Volte controlando.', 'Inclinar o corpo para trás.'],

  // Trapézio
  ['encolhimento-barra', '0030', 'Encolhimento com barra', 'barbell shrug', 'trapezio', 'antebraco', 'barra', 'I', 'encolhimento', 4, '8–12', 90, 'De pé, barra à frente das coxas.|Eleve os ombros em direção às orelhas.|Segure um segundo no topo.|Desça até alongar.', 'Girar os ombros em círculo.'],
  ['remada-alta-halteres', '0016', 'Remada alta com halteres', 'dumbbell upright row', 'trapezio', 'ombros biceps', 'halteres', 'C', 'remada-alta', 3, '10–12', 75, 'Halteres à frente das coxas.|Suba rente ao corpo conduzindo pelos cotovelos.|Pare com os cotovelos na linha dos ombros.|Desça controlando.', 'Subir as mãos acima dos cotovelos.'],
  ['encolhimento-halteres', '0005', 'Encolhimento com halteres', 'dumbbell shrug', 'trapezio', 'antebraco', 'halteres', 'I', 'encolhimento', 3, '10–15', 75, 'Halteres ao lado do corpo, braços relaxados.|Eleve os ombros na vertical.|Segure um segundo.|Desça devagar.', 'Dobrar os cotovelos para ajudar.'],
  ['encolhimento-polia', '0009', 'Encolhimento na polia', 'cable shrug', 'trapezio', 'antebraco', 'polia', 'I', 'encolhimento', 3, '12–15', 60, 'Segure a barra na polia baixa com os braços estendidos.|Eleve os ombros na vertical.|Contraia no topo.|Desça mantendo a tensão.', 'Usar amplitude curta por excesso de carga.'],

  // Bíceps
  ['rosca-direta', '0211', 'Rosca direta com barra', 'barbell curl', 'biceps', 'antebraco', 'barra', 'I', 'rosca-direta', 4, '8–12', 90, 'De pé, pegada supinada na largura dos ombros.|Cotovelos fixos ao lado do tronco.|Suba até contrair bem o bíceps.|Desça em 2 a 3 segundos até quase estender.', 'Jogar o tronco para trás.'],
  ['rosca-inclinada', '0231', 'Rosca no banco inclinado', 'incline dumbbell curl', 'biceps', 'antebraco', 'halteres', 'I', 'rosca-alongada', 3, '10–12', 75, 'Sente no banco a 45–60° com os braços pendentes.|Suba os halteres sem levar os cotovelos à frente.|Contraia no topo.|Desça até alongar por completo.', 'Tirar as costas do banco.'],
  ['rosca-martelo', '0227', 'Rosca martelo', 'hammer curl', 'biceps', 'antebraco', 'halteres', 'I', 'rosca-neutra', 3, '10–12', 75, 'Palmas voltadas uma para a outra.|Suba os halteres mantendo a pegada neutra.|Desça controlando.', 'Balançar os braços.'],
  ['rosca-scott', '0239', 'Rosca Scott', 'preacher curl', 'biceps', 'antebraco', 'barra', 'I', 'rosca-encurtada', 3, '10–12', 75, 'Apoie toda a parte de trás do braço no banco.|Suba até quase a vertical.|Desça devagar até quase estender.', 'Soltar a descida e estender o cotovelo com tranco.'],
  ['rosca-polia', '0212', 'Rosca direta na polia', 'cable curl', 'biceps', 'antebraco', 'polia', 'I', 'rosca-direta', 3, '12–15', 60, 'Barra na polia baixa, cotovelos fixos.|Suba até contrair.|Volte sem deixar as placas encostarem.', 'Aproximar-se demais da polia e perder tensão.'],
  ['rosca-concentrada', '0220', 'Rosca concentrada', 'concentration curl', 'biceps', 'antebraco', 'halteres', 'I', 'rosca-encurtada', 3, '10–15 cada', 60, 'Sentado, apoie o cotovelo na parte interna da coxa.|Suba o halter até o ombro.|Contraia um segundo.|Desça até estender.', 'Usar a coxa como alavanca.'],
  ['rosca-martelo-corda', '0216', 'Rosca martelo na corda', 'rope hammer curl', 'biceps', 'antebraco', 'polia', 'I', 'rosca-neutra', 3, '12–15', 60, 'Segure a corda na polia baixa com pegada neutra.|Suba mantendo os cotovelos fixos.|Desça controlando.', 'Levar os cotovelos à frente.'],
  ['rosca-ez', '0226', 'Rosca com barra W', 'EZ curl', 'biceps', 'antebraco', 'barra', 'I', 'rosca-direta', 3, '8–12', 90, 'Segure nas curvas da barra W.|Cotovelos junto ao tronco.|Suba até contrair e desça devagar.', 'Dobrar os punhos.'],
  ['rosca-spider', '0245', 'Rosca spider', 'spider curl', 'biceps', 'antebraco', 'barra', 'I', 'rosca-encurtada', 3, '10–12', 75, 'Apoie os braços no lado vertical do banco Scott.|Suba a barra sem mover os cotovelos.|Contraia no topo e desça devagar.', 'Encurtar a descida.'],
  ['barra-neutra', '0090', 'Barra fixa com pegada neutra fechada', 'chin-up neutro', 'biceps', 'costas antebraco', 'corpo', 'C', 'puxada', 3, '6–12', 120, 'Segure as alças paralelas, palmas frente a frente.|Suba até o queixo passar as mãos.|Desça até quase estender os braços.', 'Descer solto.'],

  // Tríceps
  ['triceps-corda', '0206', 'Tríceps na corda', 'rope pushdown', 'triceps', '', 'polia', 'I', 'pushdown', 3, '10–15', 60, 'Cotovelos colados ao tronco.|Estenda os braços e abra a corda no fim.|Segure um segundo.|Volte até os antebraços passarem da horizontal.', 'Afastar os cotovelos e empurrar com o ombro.'],
  ['frances-barra', '0193', 'Tríceps francês sentado', 'overhead extension', 'triceps', '', 'barra', 'I', 'acima-cabeca', 3, '8–12', 90, 'Sentado, barra acima da cabeça.|Desça atrás da nuca flexionando só os cotovelos.|Mantenha os cotovelos apontados para cima.|Estenda sem arquear a lombar.', 'Abrir demais os cotovelos.'],
  ['supino-fechado', '0049', 'Supino fechado', 'close-grip bench press', 'triceps', 'peito ombros', 'barra', 'C', 'supino-fechado', 3, '6–10', 120, 'Pegada na largura dos ombros.|Desça a barra até a parte baixa do peito, cotovelos próximos ao corpo.|Empurre até estender os braços.', 'Fechar demais a pegada e forçar os punhos.'],
  ['triceps-testa', '0184', 'Tríceps testa com halteres', 'skull crusher', 'triceps', '', 'halteres', 'I', 'testa', 3, '10–12', 75, 'Deitado, braços estendidos acima dos ombros.|Flexione os cotovelos levando os halteres ao lado da cabeça.|Estenda sem mover os braços.', 'Mover os ombros e virar um pullover.'],
  ['frances-polia', '0199', 'Tríceps francês unilateral na polia', 'overhead cable extension', 'triceps', '', 'polia', 'I', 'acima-cabeca', 3, '12–15 cada', 60, 'De costas para a polia baixa, segure a alça atrás da cabeça.|Estenda o braço para cima.|Volte até alongar o tríceps.', 'Deixar o cotovelo abrir para o lado.'],
  ['paralelas-triceps', '0172', 'Paralelas com tronco ereto', 'mergulho, triceps dips', 'triceps', 'peito ombros', 'corpo', 'C', 'mergulho', 3, '8–12', 120, 'Apoie-se nas barras com o tronco na vertical.|Desça com os cotovelos rentes ao corpo.|Pare perto de 90°.|Suba até estender os braços.', 'Deixar os ombros subirem em direção às orelhas.'],
  ['testa-barra', '0183', 'Tríceps testa com barra', 'lying extension', 'triceps', '', 'barra', 'I', 'testa', 3, '8–12', 90, 'Deitado, barra acima dos ombros.|Desça em direção à testa flexionando só os cotovelos.|Estenda até quase travar.', 'Descer rápido demais perto do rosto.'],
  ['triceps-coice', '0204', 'Tríceps coice', 'kickback', 'triceps', '', 'halteres', 'I', 'coice', 3, '12–15 cada', 60, 'Tronco inclinado, braço paralelo ao chão.|Estenda o cotovelo por completo.|Segure um segundo e volte devagar.', 'Baixar o cotovelo a cada repetição.'],
  ['triceps-barra', '0205', 'Tríceps na polia com barra', 'pushdown', 'triceps', '', 'polia', 'I', 'pushdown', 3, '10–12', 60, 'Pegada pronada, cotovelos colados ao tronco.|Empurre a barra até estender os braços.|Volte controlando.', 'Jogar o peso do corpo sobre a barra.'],
  ['triceps-banco', '0162', 'Tríceps no banco', 'bench dips', 'triceps', 'peito ombros', 'corpo', 'C', 'mergulho-banco', 3, '10–20', 75, 'Mãos na borda do banco, pernas à frente.|Desça com as costas rentes ao banco.|Pare com os cotovelos perto de 90°.|Suba até estender os braços.', 'Afastar o corpo do banco ou descer demais.'],

  // Antebraço
  ['rosca-punho', 'w1', 'Rosca de punho', 'flexão de punho, wrist curl', 'antebraco', '', 'halteres barra', 'I', 'flexao-punho', 3, '12–20', 60, 'Apoie os antebraços no banco com as palmas para cima e as mãos para fora.|Deixe o peso rolar até a ponta dos dedos.|Feche a mão e flexione os punhos.|Desça devagar.', 'Tirar o antebraço do apoio.'],
  ['rosca-inversa', '0257', 'Rosca inversa', 'reverse curl', 'antebraco', 'biceps', 'halteres', 'I', 'braquiorradial', 3, '10–15', 60, 'Pegada pronada, palmas para baixo.|Suba com os cotovelos fixos e os punhos retos.|Desça em 2 a 3 segundos.', 'Dobrar os punhos para trás.'],
  ['punho-inversa', 'w2', 'Rosca de punho inversa', 'extensão de punho', 'antebraco', '', 'halteres barra', 'I', 'extensao-punho', 3, '15–20', 60, 'Apoie os antebraços com as palmas para baixo.|Eleve o dorso das mãos o máximo possível.|Desça devagar até alongar.', 'Usar a mesma carga da rosca de punho: aqui ela é bem menor.'],
  ['farmer', '0005', 'Caminhada do fazendeiro', 'farmer walk', 'antebraco', 'trapezio abdomen', 'halteres', 'C', 'pegada', 3, '30–45 s', 90, 'Segure halteres pesados ao lado do corpo.|Tronco ereto, ombros para trás.|Caminhe com passos curtos e firmes.|Pare antes de a pegada abrir.', 'Inclinar o tronco à frente.'],
  ['rosca-zottman', '0251', 'Rosca Zottman', 'Zottman curl', 'antebraco', 'biceps', 'halteres', 'I', 'braquiorradial', 3, '10–12', 75, 'Suba com as palmas para cima.|No topo, gire as palmas para baixo.|Desça devagar nessa posição.|Embaixo, volte à pegada inicial.', 'Girar antes de chegar ao topo.'],
  ['suspensao', '0087', 'Suspensão na barra', 'dead hang', 'antebraco', 'costas', 'corpo', 'C', 'pegada', 3, '30–60 s', 90, 'Pendure-se na barra com os braços estendidos.|Mantenha os ombros ativos, longe das orelhas.|Sustente até a pegada falhar.', 'Confundir com a barra fixa: aqui você só sustenta, sem subir.'],
  ['rosca-anilha', '0241', 'Rosca inversa com anilha', 'plate curl', 'antebraco', 'biceps', 'barra', 'I', 'braquiorradial', 3, '12–15', 60, 'Segure a anilha pelas laterais, palmas para baixo.|Suba até o peito com os cotovelos fixos.|Desça devagar.', 'Afastar os cotovelos do tronco.'],

  // Coxa anterior
  ['agachamento-livre', '0122', 'Agachamento livre', 'back squat', 'quadriceps', 'gluteos posterior lombar', 'barra', 'C', 'agachamento', 4, '6–10', 180, 'Barra sobre o trapézio, pés na largura dos ombros.|Desça flexionando quadril e joelhos ao mesmo tempo.|Vá ao menos até a coxa ficar paralela ao chão.|Suba empurrando o chão com o pé inteiro.', 'Deixar os joelhos caírem para dentro ou arredondar a lombar.'],
  ['leg-press', '0127', 'Leg press 45°', 'pressão de pernas', 'quadriceps', 'gluteos', 'maquina', 'C', 'leg-press', 4, '10–12', 120, 'Pés na largura dos ombros, no meio da plataforma.|Desça até os joelhos passarem de 90°, sem tirar o quadril do banco.|Empurre sem travar os joelhos.', 'Descer até a lombar descolar do encosto.'],
  ['extensora', '0142', 'Cadeira extensora', 'leg extension', 'quadriceps', '', 'maquina', 'I', 'extensao-joelho', 3, '12–15', 75, 'Alinhe o joelho com o eixo da máquina.|Estenda até contrair o quadríceps.|Segure um segundo.|Desça em 3 segundos.', 'Chutar o peso com impulso.'],
  ['bulgaro', '0147', 'Agachamento búlgaro', 'split squat, bulgarian squat', 'quadriceps', 'gluteos', 'barra halteres', 'C', 'unilateral', 3, '8–12 cada', 90, 'Pé de trás apoiado num banco baixo.|Desça na vertical até a coxa da frente ficar paralela ao chão.|Suba empurrando com o pé da frente.', 'Dar um passo curto demais e perder o equilíbrio.'],
  ['hack', '0123', 'Agachamento hack', 'hack squat', 'quadriceps', 'gluteos', 'maquina', 'C', 'agachamento', 3, '8–12', 120, 'Costas e quadril apoiados no encosto.|Desça até a coxa passar da linha paralela.|Suba sem travar os joelhos.', 'Tirar os calcanhares da plataforma.'],
  ['afundo', '0115', 'Afundo com halteres', 'lunge, avanço', 'quadriceps', 'gluteos posterior', 'halteres', 'C', 'unilateral', 3, '10–12 cada', 90, 'Dê um passo à frente com os halteres ao lado do corpo.|Desça até o joelho de trás quase tocar o chão.|Empurre com a perna da frente para voltar.', 'Bater o joelho no chão.'],
  ['agachamento-frontal', '0138', 'Agachamento frontal', 'front squat', 'quadriceps', 'gluteos abdomen', 'barra', 'C', 'agachamento', 3, '6–10', 150, 'Barra apoiada na frente dos ombros, cotovelos altos.|Desça com o tronco o mais ereto possível.|Suba mantendo os cotovelos altos.', 'Deixar os cotovelos caírem e a barra rolar.'],
  ['sissy', '0158', 'Agachamento sissy com apoio', 'sissy squat', 'quadriceps', '', 'corpo', 'I', 'extensao-joelho', 3, '10–15', 75, 'Segure-se num apoio firme.|Incline o corpo para trás levando os joelhos à frente.|Desça até onde for confortável.|Suba contraindo o quadríceps.', 'Insistir com dor no joelho: troque pela extensora.'],

  // Coxa posterior
  ['stiff', '0118', 'Levantamento terra romeno', 'stiff, RDL', 'posterior', 'gluteos lombar', 'barra', 'C', 'dobradica', 4, '8–10', 150, 'De pé, barra junto às coxas, joelhos levemente flexionados.|Leve o quadril para trás e desça a barra rente às pernas.|Pare quando a parte de trás da coxa alongar bem.|Suba empurrando o quadril à frente.', 'Arredondar as costas para descer mais.'],
  ['mesa-flexora', '0117', 'Mesa flexora', 'lying leg curl', 'posterior', 'panturrilha', 'maquina', 'I', 'flexao-joelho', 4, '10–12', 75, 'Deitado, rolo logo acima dos calcanhares.|Flexione os joelhos até perto do glúteo.|Contraia um segundo.|Desça em 3 segundos.', 'Levantar o quadril do banco.'],
  ['cadeira-flexora', '0119', 'Cadeira flexora', 'seated leg curl', 'posterior', 'panturrilha', 'maquina', 'I', 'flexao-joelho', 3, '10–15', 75, 'Ajuste o encosto e trave as coxas.|Puxe o rolo para baixo do assento.|Volte devagar até quase estender.', 'Deixar o peso puxar a perna na volta.'],
  ['stiff-halteres', '0107', 'Stiff com halteres', 'dumbbell deadlift', 'posterior', 'gluteos lombar', 'halteres', 'C', 'dobradica', 3, '10–12', 120, 'Halteres à frente das coxas.|Leve o quadril para trás com a coluna neutra.|Desça até alongar a parte de trás da coxa.|Suba contraindo o glúteo.', 'Transformar em agachamento dobrando demais os joelhos.'],
  ['flexora-em-pe', '0120', 'Flexora em pé', 'standing leg curl', 'posterior', 'gluteos', 'maquina', 'I', 'flexao-joelho-uni', 3, '12–15 cada', 60, 'Apoie o tronco e ajuste o rolo no calcanhar.|Flexione um joelho de cada vez.|Contraia no topo e desça devagar.', 'Mover o quadril para ajudar.'],
  ['bom-dia', '0101', 'Bom dia com barra', 'good morning', 'posterior', 'lombar gluteos', 'barra', 'C', 'dobradica', 3, '10–12', 120, 'Barra sobre o trapézio, joelhos semiflexionados.|Incline o tronco levando o quadril para trás.|Pare antes de a coluna arredondar.|Suba contraindo glúteos.', 'Começar com carga alta: aprenda o movimento com a barra vazia.'],

  // Glúteos
  ['elevacao-pelvica', '0109', 'Elevação pélvica', 'ponte, hip thrust', 'gluteos', 'posterior', 'barra corpo', 'C', 'extensao-quadril', 4, '8–12', 120, 'Deite com os joelhos flexionados e os pés firmes. Para dar carga, apoie a barra no quadril; com as costas num banco, a amplitude aumenta.|Empurre o quadril para cima.|Contraia o glúteo por um a dois segundos no topo.|Desça sem relaxar.', 'Subir arqueando a lombar em vez de contrair o glúteo.'],
  ['recuo', '0128', 'Afundo com recuo', 'reverse lunge', 'gluteos', 'quadriceps posterior', 'barra', 'C', 'unilateral', 3, '10–12 cada', 90, 'Barra sobre o trapézio.|Dê um passo longo para trás.|Desça com o tronco levemente inclinado à frente.|Volte empurrando com o calcanhar da frente.', 'Apoiar demais na perna de trás.'],
  ['gluteo-polia', '0112', 'Coice na polia', 'cable kickback', 'gluteos', 'posterior', 'polia', 'I', 'coice-gluteo', 3, '12–15 cada', 60, 'Prenda a caneleira na polia baixa e apoie as mãos.|Leve a perna para trás sem arquear a lombar.|Contraia no fim.|Volte controlando.', 'Balançar o tronco para ganhar altura.'],
  ['agachamento-sumo', '0152', 'Agachamento sumô com halter', 'plié squat', 'gluteos', 'adutores quadriceps', 'halteres', 'C', 'agachamento-aberto', 3, '10–15', 90, 'Pés bem afastados, pontas para fora.|Segure o halter entre as pernas.|Desça com o tronco ereto, joelhos na direção dos pés.|Suba contraindo glúteos.', 'Deixar os joelhos fecharem.'],
  ['subida-banco', '0134', 'Subida no banco com barra', 'step-up', 'gluteos', 'quadriceps', 'barra', 'C', 'subida', 3, '10–12 cada', 90, 'Apoie o pé inteiro no banco.|Suba empurrando só com a perna de cima.|Desça devagar com a mesma perna.', 'Dar impulso com o pé que está no chão.'],
  ['afundo-caminhando', '0121', 'Afundo caminhando', 'passada, walking lunge', 'gluteos', 'quadriceps posterior', 'halteres corpo', 'C', 'unilateral', 3, '10–12 cada', 90, 'Halteres ao lado do corpo.|Dê um passo longo e desça até o joelho de trás quase tocar o chão.|Suba já passando para o próximo passo.', 'Passos curtos, que jogam o trabalho para o joelho.'],
  ['agachamento-aberto', '0160', 'Agachamento sumô com barra', 'wide-stance squat', 'gluteos', 'adutores quadriceps', 'barra', 'C', 'agachamento-aberto', 3, '8–12', 150, 'Barra sobre o trapézio, pés bem afastados.|Desça levando o quadril para trás e os joelhos para fora.|Suba contraindo os glúteos.', 'Afastar mais do que a mobilidade permite.'],

  // Adutores e abdutores
  ['adutora', '0157', 'Cadeira adutora', 'hip adduction', 'adutores', '', 'maquina', 'I', 'aducao', 3, '12–15', 60, 'Sente com as costas apoiadas.|Feche as pernas até as almofadas se encontrarem.|Segure um segundo.|Abra devagar até alongar.', 'Deixar o peso abrir as pernas de uma vez.'],
  ['abdutora', '0156', 'Cadeira abdutora', 'hip abduction', 'adutores', 'gluteos', 'maquina', 'I', 'abducao', 3, '15–20', 60, 'Costas apoiadas, joelhos contra as almofadas.|Abra as pernas até o limite.|Segure um segundo.|Feche controlando.', 'Usar impulso no começo da repetição.'],
  ['aducao-polia', '0135', 'Adução na polia', 'cable adduction', 'adutores', '', 'polia', 'I', 'aducao', 3, '12–15 cada', 60, 'De lado para a polia, caneleira no tornozelo de dentro.|Cruze a perna à frente do corpo.|Volte devagar.', 'Inclinar o tronco para compensar.'],

  // Panturrilhas
  ['panturrilha-em-pe', '0282', 'Panturrilha em pé na máquina', 'standing calf raise', 'panturrilha', '', 'maquina', 'I', 'panturrilha-em-pe', 4, '10–15', 60, 'Ponta dos pés no apoio, joelhos quase estendidos.|Desça o calcanhar até alongar.|Suba o máximo possível.|Segure um segundo no topo.', 'Fazer repetições curtas e rápidas.'],
  ['panturrilha-sentado', '0279', 'Panturrilha sentado na máquina', 'gêmeos sentado, seated calf raise', 'panturrilha', '', 'maquina', 'I', 'panturrilha-sentado', 3, '15–20', 60, 'Joelhos a 90° sob a almofada.|Desça o calcanhar até alongar.|Suba e segure um segundo.', 'Quicar embaixo.'],
  ['panturrilha-barra', '0281', 'Panturrilha em pé com barra', 'barbell calf raise', 'panturrilha', '', 'barra', 'I', 'panturrilha-em-pe', 4, '12–15', 60, 'Barra sobre o trapézio, ponta dos pés numa anilha ou degrau.|Suba o calcanhar o máximo possível.|Desça devagar.', 'Flexionar os joelhos para ajudar.'],
  ['panturrilha-leg', '0273', 'Panturrilha no leg press', 'calf press', 'panturrilha', '', 'maquina', 'I', 'panturrilha-leg', 3, '12–15', 60, 'Só a ponta dos pés na plataforma, travas acionadas.|Deixe os calcanhares descerem.|Empurre com a ponta dos pés.', 'Soltar as travas de segurança.'],
  ['panturrilha-halter', '0276', 'Panturrilha sentado com halter', 'one-leg seated calf raise', 'panturrilha', '', 'halteres', 'I', 'panturrilha-sentado', 3, '15–20 cada', 60, 'Sentado, ponta do pé num degrau e halter sobre o joelho.|Desça o calcanhar até alongar.|Suba e contraia.', 'Apoiar o pé inteiro no degrau.'],
  ['panturrilha-burrinho', '0275', 'Panturrilha burrinho', 'donkey calf raise', 'panturrilha', '', 'corpo', 'I', 'panturrilha-em-pe', 4, '15–20', 60, 'Tronco inclinado e apoiado, ponta dos pés num degrau.|Desça os calcanhares.|Suba o máximo possível. Um parceiro sobre o quadril serve de carga, mas não é obrigatório.', 'Dobrar os joelhos.'],
  ['tibial', '0280', 'Elevação de ponta dos pés no Smith', 'tibial anterior, reverse calf raise', 'panturrilha', '', 'maquina', 'I', 'tibial', 3, '15–20', 45, 'Calcanhares no apoio, barra sobre o trapézio com carga leve.|Eleve a ponta dos pés em direção às canelas.|Desça devagar.', 'Usar carga pesada: o músculo é pequeno.'],

  // Abdômen
  ['abdominal-polia', '0288', 'Abdominal na polia', 'cable crunch', 'abdomen', '', 'polia', 'I', 'flexao-tronco', 3, '10–15', 60, 'Segure a corda da polia alta ao lado da cabeça.|Enrole a coluna levando as costelas ao quadril.|Contraia um segundo.|Volte devagar.', 'Puxar com os braços ou dobrar só o quadril.'],
  ['elevacao-pernas', '0021', 'Elevação de pernas no banco', 'leg raise', 'abdomen', '', 'corpo', 'I', 'infra', 3, '12–15', 60, 'Deitado, segure-se atrás da cabeça ou sob o quadril.|Eleve as pernas até a vertical.|Desça sem tocar o banco e sem tirar a lombar do apoio.', 'Arquear a lombar na descida.'],
  ['prancha-lateral', '0113', 'Prancha lateral', 'side plank', 'abdomen', 'gluteos', 'corpo', 'I', 'estabilizacao', 3, '30–45 s cada', 45, 'Apoie-se no antebraço com o cotovelo sob o ombro.|Eleve o quadril e alinhe o corpo.|Sustente respirando normalmente.', 'Deixar o quadril cair.'],
  ['infra', '0287', 'Abdominal infra', 'reverse crunch', 'abdomen', '', 'corpo', 'I', 'infra', 3, '12–20', 60, 'Deitado, joelhos flexionados.|Eleve o quadril do chão enrolando a pelve.|Desça devagar.', 'Usar o impulso das pernas.'],
  ['rollout', '0286', 'Rollout com barra', 'ab wheel, roda abdominal', 'abdomen', 'costas', 'barra', 'C', 'estabilizacao', 3, '8–12', 75, 'De joelhos, mãos na barra com anilhas redondas.|Role à frente mantendo o abdômen travado.|Volte puxando pelo abdômen.', 'Deixar a lombar afundar.'],
  ['bicicleta', '0284', 'Abdominal bicicleta', 'air bike', 'abdomen', '', 'corpo', 'I', 'obliquo', 3, '15–20 cada', 45, 'Deitado, mãos ao lado da cabeça.|Leve o cotovelo ao joelho oposto enquanto estende a outra perna.|Alterne de forma controlada.', 'Puxar o pescoço.'],
  ['supra', '0291', 'Abdominal supra', 'crunch', 'abdomen', '', 'corpo', 'I', 'flexao-tronco', 3, '15–20', 45, 'Deitado, panturrilhas apoiadas no banco.|Tire as escápulas do chão enrolando a coluna.|Desça devagar.', 'Puxar a cabeça com as mãos.'],
  ['abdominal-declinado', '0292', 'Abdominal declinado', 'decline crunch', 'abdomen', '', 'corpo', 'I', 'flexao-tronco', 3, '12–15', 60, 'Prenda os pés no banco declinado.|Suba enrolando a coluna.|Desça controlando sem encostar por completo.', 'Subir com o impulso dos braços.'],
  ['obliquo-halter', '0294', 'Flexão lateral com halter', 'side bend', 'abdomen', 'lombar', 'halteres', 'I', 'obliquo', 3, '12–15 cada', 45, 'De pé, halter em uma das mãos.|Incline-se para o lado do peso.|Volte à vertical usando o lado oposto.', 'Segurar um halter em cada mão, o que anula o esforço.'],

  // Lombar
  ['terra', '0099', 'Levantamento terra', 'deadlift', 'lombar', 'gluteos posterior trapezio', 'barra', 'C', 'dobradica', 3, '5–8', 180, 'Barra sobre o meio dos pés, pegada fora dos joelhos.|Coluna neutra, abdômen firme e ombros um pouco à frente da barra.|Empurre o chão e suba a barra rente às pernas.|Termine ereto, sem jogar o tronco para trás.', 'Arredondar a lombar ao tirar a barra do chão.'],
  ['hiperextensao', '0103', 'Extensão lombar no banco', 'banco romano, hiperextensão', 'lombar', 'gluteos posterior', 'maquina', 'I', 'extensao-coluna', 3, '12–15', 60, 'Quadril no apoio, pés presos.|Desça o tronco com a coluna alinhada.|Suba até o corpo ficar reto.', 'Passar da linha do corpo e hiperestender a coluna.'],
  ['super-homem', '0105', 'Super-homem', 'superman', 'lombar', 'gluteos', 'corpo', 'I', 'extensao-coluna', 3, '12–15', 45, 'Deite de bruços com os braços à frente.|Eleve braços e pernas ao mesmo tempo.|Segure dois segundos e desça.', 'Jogar a cabeça para trás.'],
];

// Combinações clássicas
const COMBOS = [
  ['Ombros + peito', 'peito ombros'],
  ['Bíceps + antebraço', 'biceps antebraco'],
  ['Peito + tríceps', 'peito triceps'],
  ['Costas + bíceps', 'costas biceps'],
  ['Ombros + trapézio', 'ombros trapezio'],
  ['Bíceps + tríceps', 'biceps triceps'],
  ['Glúteos + posterior', 'gluteos posterior'],
  ['Pernas completas', 'quadriceps posterior gluteos panturrilha'],
  ['Corpo inteiro', 'quadriceps posterior costas peito ombros abdomen'],
];

// Divisões semanais: [nome, dias por semana, para quem, [[dia, título, grupos]]]
const DIVISOES = [
  ['Corpo inteiro', 3, 'Para quem está começando ou tem pouco tempo. Peito e costas entram nos três dias e as pernas alternam o foco.', [
    ['Seg', 'Corpo inteiro A', 'quadriceps costas peito ombros abdomen'],
    ['Qua', 'Corpo inteiro B', 'posterior peito costas biceps triceps'],
    ['Sex', 'Corpo inteiro C', 'gluteos quadriceps costas peito panturrilha']]],
  ['Superior e inferior', 4, 'Bom equilíbrio entre volume e descanso. Peito, costas, ombros e coxas são treinados duas vezes.', [
    ['Seg', 'Superior A', 'peito costas ombros triceps'],
    ['Ter', 'Inferior A', 'quadriceps posterior panturrilha abdomen'],
    ['Qui', 'Superior B', 'costas peito ombros biceps'],
    ['Sex', 'Inferior B', 'gluteos posterior quadriceps panturrilha']]],
  ['ABC em seis dias', 6, 'Empurrar, puxar e pernas, duas voltas por semana. Para quem já treina com regularidade.', [
    ['Seg', 'A: empurrar', 'peito ombros triceps'],
    ['Ter', 'B: puxar', 'costas trapezio biceps'],
    ['Qua', 'C: pernas', 'quadriceps posterior gluteos panturrilha'],
    ['Qui', 'A: empurrar', 'ombros peito triceps'],
    ['Sex', 'B: puxar', 'costas biceps antebraco'],
    ['Sáb', 'C: pernas', 'gluteos quadriceps posterior abdomen']]],
  ['ABCDE', 5, 'Um foco por dia, com bastante volume. Como cada músculo é o foco uma vez por semana, capriche na intensidade.', [
    ['Seg', 'Peito e tríceps', 'peito triceps'],
    ['Ter', 'Costas e lombar', 'costas lombar'],
    ['Qua', 'Coxa anterior e panturrilha', 'quadriceps panturrilha'],
    ['Qui', 'Ombros, trapézio e abdômen', 'ombros trapezio abdomen'],
    ['Sex', 'Posterior, glúteos e bíceps', 'posterior gluteos biceps']]],
];
