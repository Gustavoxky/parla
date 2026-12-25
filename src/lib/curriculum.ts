import { MISSIONS_DE, PHASES_DE } from "./curriculumDe";
import { MISSIONS_EN, PHASES_EN } from "./curriculumEn";
import { MISSIONS_FR, PHASES_FR } from "./curriculumFr";
import type { Lang, Line, MissionTranslation, TranslatedLang } from "./lang";

export type { Line } from "./lang";

/** Os textos de uma missão num idioma. */
export type MissionText = {
  title: string;
  /** O que a pessoa passa a conseguir fazer falando. */
  goal: string;
  /** Armadilha típica de quem fala português. */
  note: string;
  prompt: string;
  cues: string[];
};
export type Mission = MissionText & Record<TranslatedLang, MissionText> & {
  id: string;
  /** Diálogo curto; as falas alternam entre duas pessoas. */
  lines: Line[];
};
export type Phase = Record<TranslatedLang, string> & {
  id: string;
  title: string;
  subtitle: string;
  level: string;
  color: string;
  /** Duração da rodada mais curta; as rodadas seguem a proporção 4/3/2. */
  unit: number;
  /** Vocabulário profissional: um percurso à parte, aberto desde o começo. */
  work?: boolean;
  missions: Mission[];
};

type ItalianLine = Pick<Line, "it" | "pt">;
type ItalianMission = MissionText & { id: string; lines: ItalianLine[] };
type ItalianPhase = Omit<Phase, TranslatedLang | "missions"> & { missions: ItalianMission[] };

const l = (it: string, pt: string): ItalianLine => ({ it, pt });

const ITALIAN: ItalianPhase[] = [
  {
    id: "suoni", title: "Suoni", subtitle: "Primeiros sons e contatos", level: "A1", color: "#ff8b7a", unit: 15,
    missions: [
      {
        id: "presentarsi", title: "Presentarsi", goal: "Se apresentar e perguntar sobre o outro",
        lines: [
          l("Ciao, io sono Marco. E tu?", "Oi, eu sou o Marco. E você?"),
          l("Piacere, mi chiamo Ana.", "Prazer, me chamo Ana."),
          l("Di dove sei?", "De onde você é?"),
          l("Sono brasiliana, ma abito a Roma.", "Sou brasileira, mas moro em Roma."),
          l("Che lavoro fai?", "O que você faz da vida?"),
          l("Lavoro in un ufficio in centro.", "Trabalho num escritório no centro."),
        ],
        note: "“Che” soa “quê” e “ci” soa “tchi”. O H endurece o C: che, chi, mas ce, ci são “tche, tchi”.",
        prompt: "Apresente-se a alguém que você acabou de conhecer numa festa.",
        cues: ["mi chiamo…", "sono di…", "abito a…", "lavoro come…", "mi piace…"],
      },
      {
        id: "bar", title: "Al bar", goal: "Pedir um café como quem mora lá",
        lines: [
          l("Buongiorno, mi dica.", "Bom dia, pois não."),
          l("Vorrei un caffè e un cornetto, per favore.", "Queria um café e um croissant, por favor."),
          l("Il cornetto, vuoto o alla crema?", "O croissant, sem recheio ou com creme?"),
          l("Alla crema, grazie. Quant'è?", "Com creme, obrigada. Quanto é?"),
          l("Tre euro in tutto.", "Três euros no total."),
          l("Ecco a lei. Buona giornata!", "Aqui está. Tenha um bom dia!"),
        ],
        note: "“Caffè” tem F duplo: segure o F por um instante. Pedir “un latte” rende um copo de leite, não um café com leite.",
        prompt: "Você está no balcão do bar. Cumprimente, peça algo para comer e beber, pergunte o preço e se despeça.",
        cues: ["vorrei…", "per favore", "quant'è?", "ecco a lei", "buona giornata"],
      },
      {
        id: "suoni-difficili", title: "Suoni difficili", goal: "Dominar gli, gn e consoantes duplas",
        lines: [
          l("Mio figlio vuole gli gnocchi.", "Meu filho quer os nhoques."),
          l("Con l'aglio o con la panna?", "Com alho ou com creme de leite?"),
          l("Con la panna. Ha molta sete, c'è dell'acqua?", "Com creme. Ele está com muita sede, tem água?"),
          l("Sì, la bottiglia è sulla sedia rossa.", "Sim, a garrafa está na cadeira vermelha."),
          l("Che meraviglia questa famiglia a tavola!", "Que maravilha esta família à mesa!"),
          l("Ogni anno mangiamo tutti insieme in campagna.", "Todo ano comemos todos juntos no campo."),
        ],
        note: "“Gli” parece o LH de “filho” e “gn” o NH de “ninho”. A consoante dupla muda o sentido: “pena” é pena, “penna” é caneta.",
        prompt: "Descreva um almoço da sua família usando o máximo de palavras com gli, gn e consoantes duplas.",
        cues: ["la famiglia", "il figlio / la figlia", "la bottiglia", "ogni", "tutti", "mangiamo"],
      },
      {
        id: "chiedere-aiuto", title: "Non ho capito", goal: "Continuar em italiano mesmo sem entender",
        lines: [
          l("Scusi, non ho capito. Può ripetere?", "Desculpe, não entendi. Pode repetir?"),
          l("Certo. Il treno parte dal binario due.", "Claro. O trem parte da plataforma dois."),
          l("Può parlare più lentamente, per favore?", "Pode falar mais devagar, por favor?"),
          l("Il treno parte dal binario due.", "O trem parte da plataforma dois."),
          l("Ah, ecco! Come si dice \"atraso\" in italiano?", "Ah, sim! Como se diz “atraso” em italiano?"),
          l("Si dice \"ritardo\". Oggi il treno è in ritardo.", "Diz-se “ritardo”. Hoje o trem está atrasado."),
        ],
        note: "“Capire” é entender. “Intendere” existe, mas soa formal e quer dizer mais “ter a intenção”.",
        prompt: "Você está perdido numa estação barulhenta. Peça ajuda, peça para repetir e confirme o que entendeu.",
        cues: ["scusi…", "può ripetere?", "più lentamente", "come si dice…?", "quindi…"],
      },
      {
        id: "come-va", title: "Come va?", goal: "Puxar e manter conversa fiada",
        lines: [
          l("Ehi, quanto tempo! Come va?", "Ei, quanto tempo! Como vai?"),
          l("Tutto bene, grazie. E tu, che mi racconti?", "Tudo bem, obrigado. E você, o que me conta?"),
          l("Niente di nuovo, sempre di corsa.", "Nada de novo, sempre na correria."),
          l("A chi lo dici! E la famiglia?", "Nem me fala! E a família?"),
          l("Stanno tutti bene. Prendiamo un caffè?", "Estão todos bem. Tomamos um café?"),
          l("Volentieri, ho giusto dieci minuti.", "Com prazer, tenho uns dez minutos."),
        ],
        note: "Para pessoas próximas, “come stai?”; para formalidade, “come sta?”. “Volentieri” é um sim muito mais caloroso que “sì”.",
        prompt: "Você encontra um conhecido na rua. Cumprimente, pergunte da vida dele e combine um café.",
        cues: ["quanto tempo!", "come va?", "tutto bene", "che mi racconti?", "volentieri"],
      },
    ],
  },
  {
    id: "sopravvivenza", title: "Cavarsela", subtitle: "Se virar em qualquer cidade", level: "A1–A2", color: "#74b9ff", unit: 20,
    missions: [
      {
        id: "ristorante", title: "Al ristorante", goal: "Jantar fora do início ao fim",
        lines: [
          l("Buonasera, avete un tavolo per due?", "Boa noite, vocês têm uma mesa para dois?"),
          l("Certo, accomodatevi. Cosa prendete da bere?", "Claro, fiquem à vontade. O que vão beber?"),
          l("Una bottiglia d'acqua naturale. Cosa ci consiglia?", "Uma garrafa de água sem gás. O que nos recomenda?"),
          l("Oggi abbiamo un ottimo risotto ai funghi.", "Hoje temos um ótimo risoto de cogumelos."),
          l("Perfetto. Sono allergica alle noci, però.", "Perfeito. Mas sou alérgica a nozes."),
          l("Nessun problema. Lo dico subito in cucina.", "Sem problema. Já aviso na cozinha."),
        ],
        note: "“Prendere” é o verbo de pedir comida: “prendo il risotto”. E “burro” é manteiga!",
        prompt: "Peça um jantar completo: mesa, bebida, prato, uma restrição alimentar e a conta.",
        cues: ["avete un tavolo…?", "prendo…", "cosa ci consiglia?", "sono allergico a…", "il conto, per favore"],
      },
      {
        id: "citta", title: "In giro per la città", goal: "Pedir e entender direções",
        lines: [
          l("Scusi, come arrivo alla stazione?", "Com licença, como chego à estação?"),
          l("Vada sempre dritto e poi giri a destra.", "Vá sempre em frente e depois vire à direita."),
          l("È lontano a piedi?", "É longe a pé?"),
          l("No, ci vogliono dieci minuti.", "Não, leva dez minutos."),
          l("C'è una fermata dell'autobus qui vicino?", "Tem um ponto de ônibus aqui perto?"),
          l("Sì, proprio davanti alla farmacia.", "Sim, bem em frente à farmácia."),
        ],
        note: "“Ci vuole” e “ci vogliono” indicam o tempo que algo leva: ci vuole un'ora, ci vogliono dieci minuti.",
        prompt: "Explique a um turista como ir da sua casa até o seu lugar favorito da cidade.",
        cues: ["vada dritto", "giri a destra / sinistra", "ci vogliono…", "davanti a", "vicino a"],
      },
      {
        id: "spesa", title: "Fare la spesa", goal: "Comprar no mercado e nas lojas",
        lines: [
          l("Buongiorno, a chi tocca?", "Bom dia, de quem é a vez?"),
          l("Tocca a me. Vorrei mezzo chilo di pomodori.", "É a minha. Queria meio quilo de tomates."),
          l("Ecco. Le serve altro?", "Aqui. Precisa de mais alguma coisa?"),
          l("Sì, un po' di formaggio. Posso assaggiarlo?", "Sim, um pouco de queijo. Posso provar?"),
          l("Certo! Questo è più dolce, quello è più forte.", "Claro! Este é mais suave, aquele é mais forte."),
          l("Prendo quello forte. Posso pagare con la carta?", "Levo o forte. Posso pagar com cartão?"),
        ],
        note: "“Fare la spesa” é comprar comida; “fare spese” ou “fare shopping” é ir às compras.",
        prompt: "Você vai cozinhar para amigos. Compre os ingredientes na feira, fazendo perguntas ao vendedor.",
        cues: ["vorrei un chilo di…", "quanto costa?", "posso assaggiare?", "prendo questo", "basta così"],
      },
      {
        id: "albergo", title: "In albergo", goal: "Resolver problemas de hospedagem",
        lines: [
          l("Buonasera, ho una prenotazione a nome Souza.", "Boa noite, tenho uma reserva em nome de Souza."),
          l("Benvenuta. Mi dà un documento, per favore?", "Bem-vinda. Pode me dar um documento, por favor?"),
          l("Ecco il passaporto. La colazione è inclusa?", "Aqui está o passaporte. O café da manhã está incluído?"),
          l("Sì, dalle sette alle dieci.", "Sim, das sete às dez."),
          l("Scusi, in camera non funziona il riscaldamento.", "Com licença, o aquecimento do quarto não funciona."),
          l("Mi dispiace, mando subito qualcuno.", "Sinto muito, vou mandar alguém agora mesmo."),
        ],
        note: "“Camera” é quarto, não câmera (que é “macchina fotografica”). “Mi dispiace” é para lamentar; “scusi” é para chamar atenção.",
        prompt: "Faça o check-in e depois ligue para a recepção para reclamar, com educação, de dois problemas.",
        cues: ["ho una prenotazione", "è incluso…?", "non funziona…", "potrebbe…?", "mi dispiace"],
      },
      {
        id: "medico", title: "Dal medico", goal: "Explicar o que está sentindo",
        lines: [
          l("Buongiorno, che cosa si sente?", "Bom dia, o que a senhora está sentindo?"),
          l("Ho mal di gola e un po' di febbre.", "Estou com dor de garganta e um pouco de febre."),
          l("Da quanto tempo sta così?", "Há quanto tempo está assim?"),
          l("Da tre giorni, e la notte tossisco molto.", "Há três dias, e à noite tusso muito."),
          l("È allergica a qualche medicina?", "É alérgica a algum remédio?"),
          l("No, che io sappia. È grave, dottore?", "Não, que eu saiba. É grave, doutor?"),
        ],
        note: "Com dor se diz “ho mal di testa” ou “mi fa male la testa”. No plural: “mi fanno male i piedi”.",
        prompt: "Você acordou mal numa viagem. Explique ao farmacêutico os sintomas, desde quando e o que já tomou.",
        cues: ["mi fa male…", "ho la febbre", "da ieri", "ho preso…", "sono allergico/a a…"],
      },
    ],
  },
  {
    id: "quotidiano", title: "Ogni giorno", subtitle: "Falar da sua própria vida", level: "A2", color: "#f5bd5c", unit: 30,
    missions: [
      {
        id: "giornata", title: "La mia giornata", goal: "Contar sua rotina com naturalidade",
        lines: [
          l("A che ora ti svegli di solito?", "A que horas você costuma acordar?"),
          l("Mi sveglio alle sette, ma mi alzo più tardi.", "Acordo às sete, mas me levanto mais tarde."),
          l("E poi cosa fai?", "E depois, o que você faz?"),
          l("Faccio colazione, mi vesto ed esco di corsa.", "Tomo café, me visto e saio correndo."),
          l("Torni a casa per pranzo?", "Você volta para casa para almoçar?"),
          l("Quasi mai. Mangio qualcosa con i colleghi.", "Quase nunca. Como alguma coisa com os colegas."),
        ],
        note: "Não esqueça o pronome: “mi sveglio”, “mi alzo”, “mi vesto”. No Brasil a gente o derruba; em italiano ele é obrigatório.",
        prompt: "Conte um dia comum seu, de quando acorda até a hora de dormir.",
        cues: ["mi sveglio", "faccio colazione", "di solito", "poi / dopo", "quasi mai", "vado a letto"],
      },
      {
        id: "famiglia", title: "Famiglia e amici", goal: "Descrever pessoas importantes para você",
        lines: [
          l("Hai fratelli o sorelle?", "Você tem irmãos ou irmãs?"),
          l("Sì, ho una sorella più piccola. Si chiama Giulia.", "Sim, tenho uma irmã mais nova. Ela se chama Giulia."),
          l("Com'è? Ti somiglia?", "Como ela é? Parece com você?"),
          l("Per niente! Lei è alta e molto chiacchierona.", "Nem um pouco! Ela é alta e muito tagarela."),
          l("Andate d'accordo?", "Vocês se dão bem?"),
          l("Sì, ci sentiamo quasi tutti i giorni.", "Sim, nos falamos quase todo dia."),
        ],
        note: "Com parentes no singular o artigo some: “mia sorella”, “mio padre”. No plural ele volta: “le mie sorelle”.",
        prompt: "Descreva três pessoas importantes para você: como são e como é a relação de vocês.",
        cues: ["mia madre / mio padre", "ha … anni", "è molto…", "mi somiglia", "andiamo d'accordo"],
      },
      {
        id: "tempo-libero", title: "Tempo libero", goal: "Falar de gostos e hobbies",
        lines: [
          l("Cosa ti piace fare nel tempo libero?", "O que você gosta de fazer no tempo livre?"),
          l("Mi piace cucinare e mi piacciono i film italiani.", "Gosto de cozinhar e gosto de filmes italianos."),
          l("Anche a me! Suoni qualche strumento?", "Eu também! Você toca algum instrumento?"),
          l("Suono la chitarra, ma non sono molto bravo.", "Toco violão, mas não sou muito bom."),
          l("Da quanto tempo suoni?", "Há quanto tempo você toca?"),
          l("Suono da due anni, più o meno.", "Toco há dois anos, mais ou menos."),
        ],
        note: "“Piacere” concorda com a coisa: mi piace il film, mi piacciono i film. E instrumento se “suona”, não se “gioca”.",
        prompt: "Fale do que você gosta e não gosta de fazer, desde quando e por quê.",
        cues: ["mi piace / mi piacciono", "non mi piace", "da … anni", "perché", "preferisco"],
      },
      {
        id: "progetti", title: "Fare progetti", goal: "Convidar, combinar e recusar",
        lines: [
          l("Ti va di andare al cinema sabato?", "Está a fim de ir ao cinema no sábado?"),
          l("Mi piacerebbe, ma sabato non posso.", "Eu adoraria, mas sábado não posso."),
          l("Peccato! E domenica sera?", "Que pena! E domingo à noite?"),
          l("Domenica va benissimo. A che ora ci vediamo?", "Domingo está ótimo. A que horas nos vemos?"),
          l("Alle otto davanti al cinema?", "Às oito em frente ao cinema?"),
          l("Perfetto, non vedo l'ora!", "Perfeito, mal posso esperar!"),
        ],
        note: "“Non vedo l'ora” não é reclamação: significa “mal posso esperar”.",
        prompt: "Deixe um áudio para um amigo propondo um programa, com dia, hora, lugar e um plano B.",
        cues: ["ti va di…?", "ci vediamo", "che ne dici di…?", "altrimenti", "fammi sapere"],
      },
      {
        id: "cercare-casa", title: "Cercare casa", goal: "Visitar e negociar um apartamento",
        lines: [
          l("Buongiorno, chiamo per l'appartamento in affitto.", "Bom dia, ligo pelo apartamento para alugar."),
          l("Certo. È al terzo piano, con due camere.", "Claro. Fica no terceiro andar, com dois quartos."),
          l("Le spese sono comprese nell'affitto?", "O condomínio está incluído no aluguel?"),
          l("No, sono cento euro in più al mese.", "Não, são cem euros a mais por mês."),
          l("Quando posso venire a vederlo?", "Quando posso ir vê-lo?"),
          l("Anche domani, se le va bene.", "Até amanhã, se for bom para você."),
        ],
        note: "“Affitto” é aluguel. “Salire” é subir, não sair; sair é “uscire”.",
        prompt: "Descreva a casa onde você mora e a casa ideal que procuraria na Itália, com bairro, tamanho e preço.",
        cues: ["in affitto", "al … piano", "ci sono due camere", "vicino a", "le spese", "troppo caro"],
      },
    ],
  },
  {
    id: "raccontare", title: "Raccontare", subtitle: "Contar histórias no passado", level: "A2–B1", color: "#62d49f", unit: 40,
    missions: [
      {
        id: "weekend", title: "Il fine settimana", goal: "Contar o que você fez",
        lines: [
          l("Cosa hai fatto nel fine settimana?", "O que você fez no fim de semana?"),
          l("Sono andata al mare con degli amici.", "Fui à praia com uns amigos."),
          l("Che bello! Avete fatto il bagno?", "Que legal! Vocês entraram no mar?"),
          l("Io sì, ma gli altri sono rimasti in spiaggia.", "Eu sim, mas os outros ficaram na areia."),
          l("E la sera siete usciti?", "E à noite vocês saíram?"),
          l("No, abbiamo mangiato una pizza e siamo tornati a casa.", "Não, comemos uma pizza e voltamos para casa."),
        ],
        note: "Verbos de movimento usam “essere” e concordam: sono andato, sono andata, siamo andati. Os demais, em geral, “avere”: ho mangiato.",
        prompt: "Conte seu último fim de semana, na ordem em que as coisas aconteceram.",
        cues: ["sono andato/a", "ho visto", "prima… poi…", "alla fine", "mi sono divertito/a"],
      },
      {
        id: "infanzia", title: "Da bambino", goal: "Descrever como as coisas eram",
        lines: [
          l("Dove vivevi da bambino?", "Onde você morava quando era criança?"),
          l("Vivevo in un paese piccolo, vicino al fiume.", "Morava numa cidade pequena, perto do rio."),
          l("E com'eri a scuola?", "E como você era na escola?"),
          l("Ero timido, però leggevo tantissimo.", "Era tímido, mas lia muitíssimo."),
          l("Cosa facevate d'estate?", "O que vocês faziam no verão?"),
          l("Giocavamo fuori finché non faceva buio.", "Brincávamos na rua até escurecer."),
        ],
        note: "O imperfeito é parecido com o nosso: parlavo, leggevo, dormivo. Use-o para hábitos e cenários, não para fatos pontuais.",
        prompt: "Descreva sua infância: a casa, a escola, as brincadeiras e uma pessoa marcante.",
        cues: ["da bambino/a", "vivevo", "c'era / c'erano", "di solito", "mi ricordo che…"],
      },
      {
        id: "viaggio", title: "Un viaggio", goal: "Misturar cenário e acontecimentos",
        lines: [
          l("Sei mai stato in Sicilia?", "Você já esteve na Sicília?"),
          l("Sì, ci sono andato due anni fa.", "Sim, fui para lá há dois anos."),
          l("Com'era il tempo?", "Como estava o tempo?"),
          l("Faceva caldissimo, ma il mare era stupendo.", "Fazia muito calor, mas o mar era lindo."),
          l("Qual è stata la cosa più bella?", "Qual foi a coisa mais bonita?"),
          l("Mentre camminavamo sull'Etna, abbiamo visto il tramonto.", "Enquanto caminhávamos no Etna, vimos o pôr do sol."),
        ],
        note: "“Ci” substitui o lugar: “ci sono andato” é “fui lá”. Cenário vai no imperfeito; o que aconteceu, no passato prossimo.",
        prompt: "Conte a viagem mais marcante da sua vida, com cenário e acontecimentos.",
        cues: ["… anni fa", "mentre", "faceva caldo / freddo", "all'improvviso", "la cosa più bella"],
      },
      {
        id: "imprevisto", title: "Un imprevisto", goal: "Prender a atenção com uma história",
        lines: [
          l("Non sai cosa mi è successo ieri!", "Você não sabe o que me aconteceu ontem!"),
          l("Dimmi, sono curiosa!", "Conta, estou curiosa!"),
          l("Stavo uscendo di casa quando ho perso le chiavi.", "Eu estava saindo de casa quando perdi as chaves."),
          l("Ma dai! E come hai fatto?", "Não acredito! E como você fez?"),
          l("Per fortuna la vicina ne aveva una copia.", "Por sorte a vizinha tinha uma cópia."),
          l("Meno male! Ti è andata bene.", "Ainda bem! Você deu sorte."),
        ],
        note: "Reagir faz parte da fluência: “ma dai!”, “davvero?”, “meno male!”, “che sfortuna!” mantêm a conversa viva.",
        prompt: "Conte uma situação em que tudo deu errado, com suspense e um desfecho.",
        cues: ["non sai cosa…", "stavo … quando…", "a un certo punto", "per fortuna", "alla fine"],
      },
      {
        id: "hai-sentito", title: "Hai sentito?", goal: "Contar o que outra pessoa disse",
        lines: [
          l("Hai sentito? Paola si trasferisce a Berlino.", "Você soube? A Paola vai se mudar para Berlim."),
          l("Ma va! Chi te l'ha detto?", "Não brinca! Quem te contou?"),
          l("Me l'ha detto lei. Ha detto che parte a giugno.", "Ela mesma. Disse que vai embora em junho."),
          l("E Luca cosa ne pensa?", "E o Luca, o que acha disso?"),
          l("Mi ha chiesto se sapevo qualcosa, figurati.", "Ele me perguntou se eu sabia de algo, imagina."),
          l("Quindi non glielo aveva ancora detto!", "Então ela ainda não tinha contado para ele!"),
        ],
        note: "Os pronomes se juntam: “me l'ha detto” é “ela me disse isso” e “glielo dico” é “digo isso a ele”. Treine como blocos prontos.",
        prompt: "Conte uma notícia sobre alguém que você conhece: quem contou, o que a pessoa disse e como os outros reagiram.",
        cues: ["ha detto che…", "mi ha chiesto se…", "me l'ha detto…", "a quanto pare", "secondo lui / lei"],
      },
    ],
  },
  {
    id: "opinioni", title: "Dire la mia", subtitle: "Opinar, discordar, imaginar", level: "B1–B2", color: "#b9a5ff", unit: 50,
    missions: [
      {
        id: "opinione", title: "Secondo me", goal: "Dar uma opinião e justificá-la",
        lines: [
          l("Cosa ne pensi del lavoro da casa?", "O que você acha do trabalho em casa?"),
          l("Secondo me ha più vantaggi che svantaggi.", "Na minha opinião tem mais vantagens que desvantagens."),
          l("Per esempio?", "Por exemplo?"),
          l("Innanzitutto si risparmia un sacco di tempo.", "Antes de tudo, economiza-se um monte de tempo."),
          l("Però credo che manchi il contatto umano.", "Mas acho que falta o contato humano."),
          l("È vero, dipende molto dalla persona.", "É verdade, depende muito da pessoa."),
        ],
        note: "Depois de “credo che” e “penso che” vem o subjuntivo: credo che sia, penso che abbia. Com “secondo me” basta o indicativo.",
        prompt: "Defenda sua opinião sobre morar numa cidade grande ou numa pequena, com três argumentos.",
        cues: ["secondo me", "credo che sia…", "innanzitutto", "inoltre", "per esempio", "insomma"],
      },
      {
        id: "disaccordo", title: "Non sono d'accordo", goal: "Discordar sem perder o amigo",
        lines: [
          l("Il calcio di oggi è solo una questione di soldi.", "O futebol de hoje é só uma questão de dinheiro."),
          l("Mah, non sono del tutto d'accordo.", "Olha, não concordo totalmente."),
          l("Davvero? Perché no?", "Sério? Por que não?"),
          l("Capisco il tuo punto di vista, ma la passione conta ancora.", "Entendo seu ponto de vista, mas a paixão ainda conta."),
          l("Forse hai ragione, ma i biglietti costano troppo.", "Talvez você tenha razão, mas os ingressos custam caro demais."),
          l("Su questo ti do ragione.", "Nisso eu te dou razão."),
        ],
        note: "“Essere d'accordo” usa essere: “sono d'accordo”. Já “ter razão” é igual ao português: “hai ragione”.",
        prompt: "Um amigo diz que aprender idiomas é perda de tempo, pois existe tradutor. Discorde com elegância.",
        cues: ["non sono d'accordo", "capisco, ma…", "da un lato… dall'altro", "hai ragione su…", "tuttavia"],
      },
      {
        id: "ipotesi", title: "Se potessi…", goal: "Falar de hipóteses e sonhos",
        lines: [
          l("Se vincessi alla lotteria, cosa faresti?", "Se você ganhasse na loteria, o que faria?"),
          l("Comprerei una casa in campagna.", "Compraria uma casa no campo."),
          l("E smetteresti di lavorare?", "E pararia de trabalhar?"),
          l("No, ma lavorerei molto di meno.", "Não, mas trabalharia bem menos."),
          l("Se fossi in te, viaggerei per un anno.", "Se eu fosse você, viajaria por um ano."),
          l("Magari! Sarebbe un sogno.", "Quem dera! Seria um sonho."),
        ],
        note: "Se + imperfeito do subjuntivo, depois condicional: “se avessi tempo, verrei”. “Magari!” sozinho é “quem dera!”.",
        prompt: "Se você pudesse morar um ano na Itália sem trabalhar, o que faria? Conte em detalhes.",
        cues: ["se potessi…", "se avessi…", "vivrei", "andrei", "mi piacerebbe", "magari"],
      },
      {
        id: "colloquio", title: "Il colloquio", goal: "Falar da carreira com segurança",
        lines: [
          l("Mi parli un po' di lei.", "Fale-me um pouco sobre você."),
          l("Mi occupo di progetti digitali da cinque anni.", "Trabalho com projetos digitais há cinco anos."),
          l("Quali sono i suoi punti di forza?", "Quais são seus pontos fortes?"),
          l("Sono precisa e so lavorare bene in squadra.", "Sou precisa e sei trabalhar bem em equipe."),
          l("Perché vorrebbe lavorare con noi?", "Por que gostaria de trabalhar conosco?"),
          l("Perché condivido i valori della vostra azienda.", "Porque compartilho os valores da sua empresa."),
        ],
        note: "Em contexto formal use “Lei” com o verbo na terceira pessoa. “Sapere” é saber fazer; “potere” é ter a possibilidade.",
        prompt: "Responda numa entrevista: quem é você, o que já fez, um desafio que superou e o que procura.",
        cues: ["mi occupo di…", "ho lavorato come…", "una sfida", "sono riuscito/a a…", "il mio obiettivo è…"],
      },
      {
        id: "riunione", title: "In riunione", goal: "Propor, negociar e chegar a um acordo",
        lines: [
          l("Direi di cominciare dal punto più urgente.", "Eu diria para começarmos pelo ponto mais urgente."),
          l("Prima vorrei aggiungere una cosa, se posso.", "Antes eu gostaria de acrescentar algo, se puder."),
          l("Prego, dimmi pure.", "Claro, pode falar."),
          l("Temo che la scadenza sia troppo vicina.", "Receio que o prazo esteja perto demais."),
          l("E se la spostassimo di una settimana?", "E se a gente adiasse uma semana?"),
          l("Per me va bene, purché il cliente sia d'accordo.", "Por mim tudo bem, desde que o cliente concorde."),
        ],
        note: "“Temo che” e “purché” pedem subjuntivo. “E se…” com o imperfeito do subjuntivo é o jeito mais natural de sugerir algo.",
        prompt: "Numa reunião, proponha uma mudança no trabalho, responda às dúvidas e feche um acordo com próximos passos.",
        cues: ["direi di…", "vorrei aggiungere", "temo che…", "e se…?", "purché", "siamo d'accordo?"],
      },
    ],
  },
  {
    id: "spontaneita", title: "A braccio", subtitle: "Improvisar em tempo real", level: "B2+", color: "#ff94c8", unit: 60,
    missions: [
      {
        id: "telefono", title: "Al telefono", goal: "Resolver tudo sem ver o rosto do outro",
        lines: [
          l("Pronto, buongiorno, con chi parlo?", "Alô, bom dia, com quem falo?"),
          l("Buongiorno, chiamo per disdire un appuntamento.", "Bom dia, estou ligando para desmarcar um horário."),
          l("Mi può dire il suo cognome?", "Pode me dizer seu sobrenome?"),
          l("Certo. Sarebbe possibile spostarlo alla settimana prossima?", "Claro. Seria possível passá-lo para a próxima semana?"),
          l("Vediamo. Le andrebbe bene giovedì mattina?", "Vejamos. Quinta de manhã seria bom para você?"),
          l("Benissimo, la ringrazio per la disponibilità.", "Ótimo, agradeço pela disponibilidade."),
        ],
        note: "Ao atender se diz “Pronto?”. “Cognome” é sobrenome e “nome” é o primeiro nome.",
        prompt: "Ligue para a operadora: explique uma cobrança errada, conte o que já tentou e exija uma solução.",
        cues: ["chiamo per…", "le spiego", "ho già provato a…", "sarebbe possibile…?", "la ringrazio"],
      },
      {
        id: "modi-di-dire", title: "Modi di dire", goal: "Soar natural com expressões",
        lines: [
          l("Allora, com'è andato l'esame?", "E aí, como foi a prova?"),
          l("Un disastro! Ho fatto scena muta.", "Um desastre! Me deu branco e não falei nada."),
          l("Dai, non tutto il male viene per nuocere.", "Vamos, há males que vêm para bem."),
          l("Facile a dirsi! Sono proprio giù di morale.", "Falar é fácil! Estou bem para baixo."),
          l("In bocca al lupo per la prossima volta!", "Boa sorte da próxima vez!"),
          l("Crepi il lupo! Mi rimbocco le maniche.", "Obrigado! Vou arregaçar as mangas."),
        ],
        note: "A “in bocca al lupo” se responde “crepi!” ou “viva il lupo!”; muita gente evita o “grazie” por superstição.",
        prompt: "Console um amigo que teve um dia péssimo, usando pelo menos quatro expressões idiomáticas.",
        cues: ["in bocca al lupo", "dai, su!", "giù di morale", "rimboccarsi le maniche", "meno male"],
      },
      {
        id: "scherzare", title: "Scherzare", goal: "Brincar e ser irônico",
        lines: [
          l("Sei in ritardo solo di un'ora, complimenti!", "Só uma hora de atraso, parabéns!"),
          l("Non esagerare, saranno stati venti minuti.", "Não exagera, devem ter sido uns vinte minutos."),
          l("Certo, e io sono il re d'Italia.", "Claro, e eu sou o rei da Itália."),
          l("Va bene, maestà, mi perdoni. Offro io.", "Está bem, majestade, me perdoe. Eu pago."),
          l("Ecco, adesso sì che cominciamo a ragionare!", "Isso, agora sim estamos nos entendendo!"),
          l("Sapevo di poter contare sulla tua fame.", "Eu sabia que podia contar com a sua fome."),
        ],
        note: "O futuro também serve para supor: “saranno le otto” é “devem ser oito horas”. A ironia está quase toda na entonação.",
        prompt: "Conte uma história engraçada sua, exagerando e fazendo as vozes dos personagens.",
        cues: ["figurati", "ma che dici?", "sarà stato…", "e io gli ho detto…", "roba da matti"],
      },
      {
        id: "dibattito", title: "Convincere", goal: "Sustentar um debate de improviso",
        lines: [
          l("Le macchine andrebbero vietate in centro.", "Os carros deveriam ser proibidos no centro."),
          l("Aspetta, e chi non può andare in bicicletta?", "Espera, e quem não pode andar de bicicleta?"),
          l("Basterebbe che i mezzi pubblici funzionassero meglio.", "Bastaria que o transporte público funcionasse melhor."),
          l("Ammesso che funzionino, chi paga?", "Supondo que funcione, quem paga?"),
          l("Se avessimo investito prima, ora costerebbe meno.", "Se tivéssemos investido antes, agora custaria menos."),
          l("Mi hai quasi convinto, ma resto della mia idea.", "Você quase me convenceu, mas mantenho minha opinião."),
        ],
        note: "“Andare” + particípio expressa dever: “va fatto” é “deve ser feito”. Dá força ao argumento sem repetir “bisogna”.",
        prompt: "Defenda uma ideia polêmica. Antecipe duas objeções, responda a elas e feche com uma conclusão forte.",
        cues: ["andrebbe…", "ammesso che…", "qualcuno potrebbe dire che…", "eppure", "in conclusione"],
      },
      {
        id: "reclamo", title: "Un reclamo", goal: "Insistir com firmeza e educação",
        lines: [
          l("Guardi, è la terza volta che torno per lo stesso problema.", "Olhe, é a terceira vez que volto pelo mesmo problema."),
          l("Mi dispiace, ma senza scontrino non posso farci nulla.", "Sinto muito, mas sem a nota não posso fazer nada."),
          l("Lo scontrino ce l'ha il suo collega, l'ha tenuto lui.", "A nota está com o seu colega, ele ficou com ela."),
          l("Capisco, però dovrebbe tornare domani.", "Entendo, mas a senhora teria que voltar amanhã."),
          l("Non se ne parla. Vorrei parlare con il responsabile.", "Nem pensar. Quero falar com o responsável."),
          l("Va bene, vedo cosa posso fare.", "Está bem, vou ver o que posso fazer."),
        ],
        note: "“Guardi” e “senta” (formais) abrem uma reclamação firme sem agressividade. “Non se ne parla” é “nem pensar”.",
        prompt: "O produto que você comprou quebrou em dois dias e a loja não quer trocar. Argumente até conseguir.",
        cues: ["guardi…", "è inaccettabile che…", "avevate detto che…", "pretendo…", "mi faccia parlare con…"],
      },
    ],
  },
  {
    id: "sfumature", title: "Sfumature", subtitle: "Argumentar com precisão e tato", level: "C1", color: "#cfe26b", unit: 60,
    missions: [
      {
        id: "presentazione", title: "Parlare in pubblico", goal: "Apresentar uma ideia e segurar a plateia",
        lines: [
          l("Prima di entrare nel merito, vorrei porvi una domanda.", "Antes de entrar no assunto, gostaria de lhes fazer uma pergunta."),
          l("Prego, siamo curiosi di sentirla.", "À vontade, estamos curiosos para ouvir."),
          l("Quanti di voi rinuncerebbero al telefono per una settimana?", "Quantos de vocês abririam mão do telefone por uma semana?"),
          l("Temo che nessuno alzerà la mano, me compreso.", "Receio que ninguém vá levantar a mão, inclusive eu."),
          l("Ecco, è proprio da questo silenzio che vorrei partire.", "Pois é justamente desse silêncio que eu gostaria de partir."),
          l("Se permette, avrei già un'obiezione da farle.", "Se me permite, eu já teria uma objeção a lhe fazer."),
        ],
        note: "Em português se “faz uma pergunta”; em italiano formal se diz “porre una domanda”, além de “fare una domanda”.",
        prompt: "Apresente um projeto seu a uma plateia exigente: abertura, três pontos, uma objeção respondida e um fecho.",
        cues: ["prima di entrare nel merito", "passiamo ora a…", "come accennavo prima", "vorrei soffermarmi su…", "per concludere"],
      },
      {
        id: "negoziare", title: "Trattare", goal: "Negociar sem ceder o essencial",
        lines: [
          l("Apprezziamo la proposta, ma il prezzo resta fuori portata.", "Apreciamos a proposta, mas o preço continua fora do alcance."),
          l("Capisco. Qualora firmaste per due anni, potremmo rivederlo.", "Entendo. Caso assinassem por dois anos, poderíamos revê-lo."),
          l("Due anni sono un vincolo pesante. E se facessimo diciotto mesi?", "Dois anos são um vínculo pesado. E se fizéssemos dezoito meses?"),
          l("A patto che il pagamento sia anticipato.", "Contanto que o pagamento seja antecipado."),
          l("Diciamo metà subito e il resto a fine lavori.", "Digamos metade agora e o resto no fim dos trabalhos."),
          l("Mi sta mettendo alle strette, ma credo che ci siamo.", "Está me encurralando, mas acho que chegamos lá."),
        ],
        note: "“Qualora”, “a patto che” e “purché” pedem subjuntivo. “Trattare” é negociar; “tratar um doente” é “curare”.",
        prompt: "Negocie seu salário ou um contrato: faça uma proposta, recuse a primeira oferta e chegue a um meio-termo.",
        cues: ["a patto che…", "qualora…", "le veniamo incontro", "non è negoziabile", "troviamo un compromesso"],
      },
      {
        id: "attualita", title: "Attualità", goal: "Comentar notícias e tendências com nuance",
        lines: [
          l("Hai letto che il paese si sta svuotando?", "Você leu que o país está se esvaziando?"),
          l("Sì, e i dati sulle nascite sono impietosi.", "Sim, e os dados de nascimentos são implacáveis."),
          l("C'è chi dice che basterebbero gli incentivi alle famiglie.", "Há quem diga que bastariam incentivos às famílias."),
          l("Sarà, ma senza asili e stipendi decenti cambia ben poco.", "Pode ser, mas sem creches e salários decentes muda muito pouco."),
          l("Resta il fatto che qualcosa bisogna pur fare.", "O fato é que alguma coisa é preciso fazer."),
          l("Su questo non ci piove. È sul come che ci dividiamo.", "Disso não há dúvida. É no como que divergimos."),
        ],
        note: "“Paese” é país e também cidadezinha: o contexto decide. “Sarà” sozinho mostra ceticismo: “pode até ser…”.",
        prompt: "Comente uma notícia recente: resuma os fatos, apresente dois lados e diga onde você fica, com ressalvas.",
        cues: ["stando ai dati…", "c'è chi sostiene che…", "resta il fatto che…", "sarà, ma…", "non ci piove"],
      },
      {
        id: "delicati", title: "Discorsi delicati", goal: "Dizer o difícil sem ferir",
        lines: [
          l("Posso dirti una cosa senza che tu te la prenda?", "Posso te dizer uma coisa sem você se ofender?"),
          l("Quando cominci così, mi preoccupo già.", "Quando você começa assim, já fico preocupado."),
          l("Ultimamente ho l'impressione che tu mi stia evitando.", "Ultimamente tenho a impressão de que você está me evitando."),
          l("Non è che ti eviti, è che non sapevo come dirtelo.", "Não é que eu te evite, é que eu não sabia como te dizer."),
          l("Avrei preferito saperlo da te, anziché da altri.", "Eu teria preferido saber por você, em vez de por outros."),
          l("Hai ragione, e me ne assumo la responsabilità.", "Você tem razão, e assumo a responsabilidade por isso."),
        ],
        note: "“Non è che” + subjuntivo suaviza a negação: “non è che non voglia”. Já “è che” pede indicativo.",
        prompt: "Diga a um amigo próximo algo que ele não quer ouvir. Suavize, dê exemplos e proteja a amizade.",
        cues: ["non te la prendere, ma…", "non è che…", "avrei preferito che…", "mettiti nei miei panni", "ci tengo a dirti che…"],
      },
      {
        id: "spiegare", title: "Spiegare bene", goal: "Explicar algo complexo com simplicidade",
        lines: [
          l("Mi spieghi l'inflazione come se avessi dieci anni?", "Me explica a inflação como se eu tivesse dez anos?"),
          l("Immagina che con un euro oggi compri due caramelle.", "Imagina que com um euro você compra hoje duas balas."),
          l("Fin qui ci sono.", "Até aqui estou acompanhando."),
          l("Ecco, tra un anno con lo stesso euro ne compri una sola.", "Pois então, daqui a um ano, com o mesmo euro, compra só uma."),
          l("Quindi non è la caramella che vale di più, è l'euro che vale di meno.", "Então não é a bala que vale mais, é o euro que vale menos."),
          l("Esatto! In parole povere, l'hai spiegato meglio di me.", "Exato! Em poucas palavras, você explicou melhor que eu."),
        ],
        note: "O “ne” é obrigatório com quantidade: “ne compro una”, nunca “compro una” sozinho. É o erro mais persistente de brasileiros.",
        prompt: "Explique algo do seu trabalho a uma criança e depois a um especialista. Compare as duas versões.",
        cues: ["in parole povere", "mettiamo che…", "è un po' come se…", "fin qui ci sei?", "in altri termini"],
      },
    ],
  },
  {
    id: "maestria", title: "Da maestro", subtitle: "Humor, estilo e registro de nativo", level: "C2", color: "#5fdce4", unit: 60,
    missions: [
      {
        id: "sottintesi", title: "Tra le righe", goal: "Entender e usar o que não é dito",
        lines: [
          l("Che bel taglio di capelli, coraggioso.", "Que belo corte de cabelo, corajoso."),
          l("Coraggioso? Dal tuo tono direi che ti fa orrore.", "Corajoso? Pelo seu tom, eu diria que você acha um horror."),
          l("Ma no, dico solo che non è da tutti.", "Que nada, só digo que não é para qualquer um."),
          l("Ecco, sei riuscita a peggiorare la situazione.", "Pronto, você conseguiu piorar a situação."),
          l("Lo sai che, se tacessi, sarebbe molto peggio.", "Você sabe que, se eu me calasse, seria muito pior."),
          l("Anche questo è vero: il tuo silenzio fa più danni.", "Isso também é verdade: seu silêncio faz mais estrago."),
        ],
        note: "“Non è da tutti” elogia ou alfineta, conforme o tom. “Bravo!” dito devagar costuma ser crítica.",
        prompt: "Critique três coisas sem dizer nada negativo diretamente. Deixe a ironia só no tom e nas pausas.",
        cues: ["coraggioso, non c'è che dire", "se lo dici tu…", "per carità", "non è da tutti", "chissà come mai"],
      },
      {
        id: "registri", title: "Cambiare registro", goal: "Passar do formal ao íntimo sem tropeçar",
        lines: [
          l("Le sarei grato se volesse ricevermi in settimana.", "Eu lhe seria grato se quisesse me receber esta semana."),
          l("Ma dottore, diamoci pure del tu, siamo colleghi.", "Mas doutor, vamos nos tratar por você, somos colegas."),
          l("Volentieri! Allora te lo dico chiaro: sono nei guai.", "Com prazer! Então te digo claramente: estou encrencado."),
          l("Così si ragiona. Vuota il sacco.", "Assim é que se fala. Abre o jogo."),
          l("Ho mandato al direttore un messaggio che era per mia moglie.", "Mandei ao diretor uma mensagem que era para minha esposa."),
          l("Oh, accidenti. Spero almeno che fosse affettuoso!", "Puxa vida. Espero pelo menos que fosse carinhosa!"),
        ],
        note: "Quem propõe o “tu” é, por tradição, a pessoa mais velha ou de cargo mais alto. Misturar “Lei” e “tu” soa descuidado.",
        prompt: "Conte o mesmo problema a um juiz, a um chefe e ao melhor amigo. Mude vocabulário, verbos e ritmo.",
        cues: ["le sarei grato se…", "diamoci del tu", "mi permetta di…", "te la faccio breve", "voglia gradire…"],
      },
      {
        id: "narrare", title: "L'arte di narrare", goal: "Contar histórias com ritmo e suspense",
        lines: [
          l("Era una di quelle sere in cui non succede mai niente.", "Era uma daquelas noites em que nunca acontece nada."),
          l("Già dall'inizio capisco che è successo di tutto.", "Já pelo começo entendo que aconteceu de tudo."),
          l("Stavo per spegnere la luce, quand'ecco che bussano.", "Eu estava para apagar a luz, quando eis que batem à porta."),
          l("A quell'ora? E tu hai aperto, immagino.", "Àquela hora? E você abriu, imagino."),
          l("Macché! Rimasi immobile, trattenendo il respiro.", "Que nada! Fiquei imóvel, prendendo a respiração."),
          l("Non tenermi sulle spine: chi diavolo era?", "Não me deixe na expectativa: quem diabos era?"),
        ],
        note: "O “passato remoto” (rimasi, vidi, disse) domina a narração escrita e a fala do Sul. No Norte, na conversa, prevalece “sono rimasto”.",
        prompt: "Conte um episódio da sua vida como um conto: ambiente, tensão, pausa, virada e uma última frase memorável.",
        cues: ["quand'ecco che…", "di punto in bianco", "stavo per…", "per farla breve", "e da allora…"],
      },
      {
        id: "arte", title: "Arte e cultura", goal: "Discutir obras com gosto e argumento",
        lines: [
          l("Questo quadro mi lascia del tutto indifferente.", "Este quadro me deixa totalmente indiferente."),
          l("Davvero? Io ci trovo una malinconia struggente.", "Sério? Eu encontro nele uma melancolia pungente."),
          l("Sarò io, ma vedo solo una sedia vuota.", "Deve ser eu, mas só vejo uma cadeira vazia."),
          l("Appunto: è l'assenza a essere il vero soggetto.", "Justamente: a ausência é que é o verdadeiro tema."),
          l("Detto così, comincia quasi a commuovermi.", "Dito assim, quase começa a me comover."),
          l("Vedi? A volte basta che qualcuno ci presti gli occhi.", "Está vendo? Às vezes basta que alguém nos empreste os olhos."),
        ],
        note: "“Sarò io, ma…” é um jeito elegante de discordar assumindo a culpa. “Soggetto” num quadro é o tema retratado.",
        prompt: "Defenda um livro, filme ou música que quase ninguém aprecia. Descreva o estilo, não só o enredo.",
        cues: ["ci trovo…", "a tratti", "per certi versi", "non è tanto… quanto…", "lascia il segno"],
      },
      {
        id: "oratoria", title: "L'ultima parola", goal: "Persuadir com ritmo, imagem e concessão",
        lines: [
          l("Ci hanno detto che era impossibile, e forse lo era.", "Disseram-nos que era impossível, e talvez fosse."),
          l("Bell'inizio, ma non rischi di dargli ragione?", "Belo começo, mas não corre o risco de dar razão a eles?"),
          l("È voluto: concedo un punto per poi ribaltarlo.", "É proposital: concedo um ponto para depois virá-lo."),
          l("Astuto. E come chiuderesti il discorso?", "Astuto. E como você encerraria o discurso?"),
          l("Con una frase breve, dopo una lunga pausa.", "Com uma frase curta, depois de uma longa pausa."),
          l("Purché non sia una citazione, te ne prego.", "Contanto que não seja uma citação, te peço."),
        ],
        note: "A frase clivada dá relevo: “è a voi che parlo”. Em italiano a ordem das palavras faz o que a voz faz em português.",
        prompt: "Faça um discurso para mudar a opinião de uma sala inteira. Conceda, vire o argumento e termine em silêncio.",
        cues: ["concedo che…", "ma badate bene", "è a voi che…", "non già… bensì…", "e allora vi chiedo"],
      },
    ],
  },
  {
    id: "software", title: "Software", subtitle: "O dia a dia de quem programa", level: "B1–B2", color: "#e6cba9", unit: 45, work: true,
    missions: [
      {
        id: "daily", title: "La daily", goal: "Contar o que fez, o que vai fazer e o que trava",
        lines: [
          l("Buongiorno a tutti. Ieri ho finito la pagina di ricerca.", "Bom dia a todos. Ontem terminei a página de busca."),
          l("Ottimo. E oggi su cosa lavori?", "Ótimo. E hoje, em que você trabalha?"),
          l("Oggi scrivo i test e apro la pull request.", "Hoje escrevo os testes e abro a pull request."),
          l("C'è qualcosa che ti blocca?", "Tem alguma coisa te travando?"),
          l("Sì, aspetto ancora l'accesso al database.", "Sim, ainda estou esperando o acesso ao banco de dados."),
          l("Te lo faccio avere entro stamattina.", "Consigo para você ainda hoje de manhã."),
        ],
        note: "Os termos em inglês ficam, com artigo italiano: la daily, il bug, la pull request, il deploy. “Entro” é até, não dentro: “entro venerdì” é “até sexta”.",
        prompt: "Faça a sua daily de verdade: o que fez ontem, o que faz hoje e o que está travando você.",
        cues: ["ieri ho finito…", "oggi lavoro su…", "sono bloccato/a su…", "mi serve…", "entro venerdì"],
      },
      {
        id: "code-review", title: "Code review", goal: "Criticar código sem criticar a pessoa",
        lines: [
          l("Ho guardato il tuo codice: nel complesso va bene.", "Olhei o seu código: no geral está bom."),
          l("Grazie. Hai trovato qualcosa da cambiare?", "Obrigado. Achou alguma coisa para mudar?"),
          l("Sì, questa funzione è un po' lunga. Io la dividerei.", "Sim, esta função está um pouco longa. Eu dividiria."),
          l("Hai ragione. E il nome della variabile ti convince?", "Você tem razão. E o nome da variável te convence?"),
          l("Non molto, ne userei uno più chiaro.", "Não muito, eu usaria um mais claro."),
          l("Va bene, correggo e ti chiedo un'altra review.", "Está bem, corrijo e te peço outra review."),
        ],
        note: "O condicional suaviza: “io la dividerei” sugere, “dividila” manda. No escritório se diz “mergiare”, “committare”, “pushare”; por escrito, prefira “unire” ou “fare il merge”.",
        prompt: "Comente uma pull request real ou inventada: um elogio, duas sugestões com motivo e uma pergunta.",
        cues: ["nel complesso va bene", "io farei…", "perché hai scelto…?", "non mi è chiaro…", "per me si può mergiare"],
      },
      {
        id: "debug", title: "A caccia di bug", goal: "Descrever um problema e investigar em voz alta",
        lines: [
          l("La pagina si blocca quando premo salva.", "A página trava quando aperto salvar."),
          l("Riesci a riprodurlo ogni volta?", "Você consegue reproduzir toda vez?"),
          l("Solo se il campo della data è vuoto.", "Só se o campo da data está vazio."),
          l("Hai controllato cosa dicono i log?", "Você verificou o que dizem os logs?"),
          l("Sì, manca un controllo prima di salvare.", "Sim, falta uma verificação antes de salvar."),
          l("Allora scrivi prima un test, poi lo correggiamo.", "Então escreve um teste primeiro, depois a gente corrige."),
        ],
        note: "“Riuscire a” é conseguir, e pede “essere” no passado: “sono riuscito a riprodurlo”. “Salvare” serve para arquivo e para vidas.",
        prompt: "Conte um bug difícil que você resolveu: o sintoma, as pistas falsas, a causa e a correção.",
        cues: ["si blocca quando…", "riesco a riprodurlo", "ho controllato i log", "la causa era…", "l'ho corretto così"],
      },
      {
        id: "incidente", title: "L'incidente", goal: "Manter a calma quando a produção cai",
        lines: [
          l("Il sito è giù, i clienti non riescono a entrare.", "O site caiu, os clientes não conseguem entrar."),
          l("Da quando? Abbiamo rilasciato qualcosa stamattina?", "Desde quando? A gente lançou alguma coisa hoje de manhã?"),
          l("Sì, alle nove. Gli errori sono cominciati subito dopo.", "Sim, às nove. Os erros começaram logo depois."),
          l("Allora torniamo alla versione precedente.", "Então voltamos para a versão anterior."),
          l("Fatto. Il servizio sta tornando su.", "Feito. O serviço está voltando."),
          l("Bene. Avvisa il supporto e poi cerchiamo la causa.", "Bom. Avisa o suporte e depois procuramos a causa."),
        ],
        note: "Sistema que cai “è giù” e depois “torna su”. “Rilasciare” é lançar uma versão; no escritório também se diz “deployare” ou “fare il deploy”.",
        prompt: "Narre um incidente do começo ao fim, como se atualizasse a equipe a cada quinze minutos.",
        cues: ["il servizio è giù", "da quando…?", "stiamo verificando", "facciamo il rollback", "vi aggiorno tra…"],
      },
      {
        id: "architettura", title: "Architettura", goal: "Propor uma solução e defender as escolhas",
        lines: [
          l("Come faresti a gestire tutte queste richieste?", "Como você faria para lidar com todas essas requisições?"),
          l("Metterei una coda tra il sito e il servizio di invio.", "Colocaria uma fila entre o site e o serviço de envio."),
          l("Non rischiamo di complicare troppo le cose?", "Não corremos o risco de complicar demais as coisas?"),
          l("Un po' sì, ma così non perdiamo nessun messaggio.", "Um pouco sim, mas assim não perdemos nenhuma mensagem."),
          l("E se il servizio si ferma per un'ora?", "E se o serviço parar por uma hora?"),
          l("I messaggi restano in coda e partono dopo.", "As mensagens ficam na fila e saem depois."),
        ],
        note: "“Come faresti a…?” é o jeito natural de perguntar “como você faria para…?”. “Richiesta” é pedido e também requisição; “coda” é fila e também rabo.",
        prompt: "Explique a arquitetura de um sistema seu: as partes, o caminho dos dados e uma escolha de que alguém discordou.",
        cues: ["metterei…", "il vantaggio è che…", "lo svantaggio è che…", "e se…?", "dipende dal carico"],
      },
    ],
  },
  {
    id: "ia", title: "IA e squadra", subtitle: "IA, prazos, clientes e entrevistas", level: "B2–C1", color: "#c9d6e2", unit: 60, work: true,
    missions: [
      {
        id: "assistenti", title: "Programmare con l'IA", goal: "Discutir o uso de assistentes de código",
        lines: [
          l("Usi l'intelligenza artificiale per scrivere codice?", "Você usa inteligência artificial para escrever código?"),
          l("Sì, tutti i giorni, soprattutto per i test.", "Sim, todo dia, principalmente para os testes."),
          l("E ti fidi di quello che scrive?", "E você confia no que ela escreve?"),
          l("Fino a un certo punto. Rileggo sempre tutto.", "Até certo ponto. Sempre releio tudo."),
          l("Ti fa davvero risparmiare tempo?", "Ela te faz mesmo economizar tempo?"),
          l("Sulle cose ripetitive sì, sulle decisioni no.", "Nas coisas repetitivas sim, nas decisões não."),
        ],
        note: "IA se lê “i-a”; em inglês, AI. “Fidarsi di” é confiar em: “non mi fido di questo codice”.",
        prompt: "Conte como você usa IA no trabalho: em que ajuda, em que atrapalha e qual regra você proporia à equipe.",
        cues: ["la uso per…", "non mi fido di…", "rileggo sempre…", "mi fa risparmiare…", "la responsabilità resta…"],
      },
      {
        id: "prodotto-ia", title: "Un prodotto con l'IA", goal: "Projetar algo com um modelo de linguagem",
        lines: [
          l("Vogliamo un assistente che risponda ai clienti.", "Queremos um assistente que responda aos clientes."),
          l("Su quali documenti dovrebbe basarsi?", "Em que documentos ele deveria se basear?"),
          l("Sulla nostra guida, che cambia ogni settimana.", "No nosso guia, que muda toda semana."),
          l("Allora il modello deve cercare lì prima di rispondere.", "Então o modelo tem que buscar ali antes de responder."),
          l("E come sappiamo se risponde bene?", "E como sabemos se ele responde bem?"),
          l("Prepariamo cento domande vere e misuriamo i risultati.", "Preparamos cem perguntas reais e medimos os resultados."),
        ],
        note: "“Un assistente che risponda” leva subjuntivo: ele ainda não existe. Com “abbiamo un assistente che risponde”, já existe.",
        prompt: "Proponha um recurso com IA para um produto: o problema, de onde vêm os dados, os riscos e como medir a qualidade.",
        cues: ["si basa su…", "il modello può sbagliare", "misuriamo…", "il costo per richiesta", "se non lo sa, deve dirlo"],
      },
      {
        id: "stime", title: "Stime e scadenze", goal: "Estimar, negociar prazo e avisar de atraso",
        lines: [
          l("Quando pensi di finire questa funzionalità?", "Quando você acha que termina esta funcionalidade?"),
          l("Direi giovedì, se non ci sono sorprese.", "Eu diria quinta, se não houver surpresas."),
          l("Il cliente la vorrebbe per martedì.", "O cliente gostaria dela para terça."),
          l("Per martedì posso consegnare una versione ridotta.", "Para terça posso entregar uma versão reduzida."),
          l("Che cosa resterebbe fuori?", "O que ficaria de fora?"),
          l("Solo i filtri. Li aggiungiamo la settimana dopo.", "Só os filtros. Adicionamos na semana seguinte."),
        ],
        note: "“Per martedì” é o prazo combinado; “entro martedì” é até terça, no máximo. “Scadenza” é o prazo final e também a validade do leite.",
        prompt: "Seu gerente pede para uma semana algo que leva três. Explique, ofereça alternativas e feche um acordo.",
        cues: ["direi…", "se non ci sono sorprese", "posso consegnare…", "dobbiamo scegliere tra…", "ti avviso subito se…"],
      },
      {
        id: "non-tecnici", title: "Spiegare ai non tecnici", goal: "Traduzir tecnologia para quem não programa",
        lines: [
          l("Perché l'applicazione è diventata così lenta?", "Por que o aplicativo ficou tão lento?"),
          l("Immagini un negozio con una sola cassa aperta.", "Imagine uma loja com um só caixa aberto."),
          l("E tutti in fila, ho capito.", "E todo mundo na fila, entendi."),
          l("Esatto. Stiamo aprendo altre tre casse.", "Exato. Estamos abrindo mais três caixas."),
          l("Quanto ci costa, e quando sarà pronto?", "Quanto nos custa, e quando fica pronto?"),
          l("Poco, e da lunedì vedrà la differenza.", "Pouco, e a partir de segunda você vai ver a diferença."),
        ],
        note: "Com clientes, trate por “Lei”: “immagini”, “vedrà”. Troque o jargão por uma imagem: “è come se…” é a sua melhor frase.",
        prompt: "Explique o seu projeto atual a alguém da família, sem nenhum termo técnico.",
        cues: ["immagini…", "è come se…", "in pratica", "per voi significa che…", "in altre parole"],
      },
      {
        id: "colloquio-tecnico", title: "Il colloquio tecnico", goal: "Mostrar como você pensa numa entrevista",
        lines: [
          l("Mi racconti un progetto di cui è orgoglioso.", "Me conte um projeto de que você se orgulha."),
          l("Ho riscritto il sistema di pagamento della mia azienda.", "Reescrevi o sistema de pagamento da minha empresa."),
          l("Qual è stata la parte più difficile?", "Qual foi a parte mais difícil?"),
          l("Farlo senza mai fermare il servizio.", "Fazer isso sem nunca parar o serviço."),
          l("E come ci è riuscito?", "E como você conseguiu?"),
          l("Un pezzo alla volta, tenendo attivi entrambi i sistemi.", "Um pedaço por vez, mantendo os dois sistemas ativos."),
        ],
        note: "“Ho sviluppato”, “ho progettato”, “ho guidato” valem mais que “ho lavorato su”. “Azienda” é empresa; “fattoria” é fazenda, não fábrica.",
        prompt: "Apresente-se numa entrevista técnica: sua trajetória, um projeto difícil, uma decisão sua e o resultado.",
        cues: ["ho sviluppato…", "la parte più difficile", "ho scelto… perché…", "il risultato è stato…", "posso fare una domanda?"],
      },
    ],
  },
];

const TRANSLATIONS: Record<TranslatedLang, { phases: Record<string, string>; missions: Record<string, MissionTranslation> }> = {
  en: { phases: PHASES_EN, missions: MISSIONS_EN },
  de: { phases: PHASES_DE, missions: MISSIONS_DE },
  fr: { phases: PHASES_FR, missions: MISSIONS_FR },
};

/** Monta um registro com o valor de cada idioma traduzido. */
const translated = <T>(of: (lang: TranslatedLang) => T): Record<TranslatedLang, T> => ({ en: of("en"), de: of("de"), fr: of("fr") });

function withTranslations(mission: ItalianMission): Mission {
  const texts = translated((lang) => {
    const { title, goal = mission.goal, prompt = mission.prompt, note, cues } = TRANSLATIONS[lang].missions[mission.id];
    return { title, goal, prompt, note, cues };
  });
  const lines = mission.lines.map((line, i): Line => {
    const own: Line["own"] = {};
    const phrases = translated((lang) => {
      const phrase = TRANSLATIONS[lang].missions[mission.id].lines[i];
      if (typeof phrase === "string") return phrase;
      own[lang] = phrase[1];
      return phrase[0];
    });
    return { ...line, ...phrases, own };
  });
  return { ...mission, ...texts, lines };
}

export const PHASES: Phase[] = ITALIAN.map((p) => ({
  ...p,
  ...translated((lang) => TRANSLATIONS[lang].phases[p.id]),
  missions: p.missions.map(withTranslations),
}));

export const missionText = (mission: Mission, lang: Lang): MissionText => (lang === "it" ? mission : mission[lang]);
export const phaseTitle = (phase: Phase, lang: Lang) => (lang === "it" ? phase.title : phase[lang]);

export const MISSIONS: Mission[] = PHASES.flatMap((p) => p.missions);
export const WORK_MISSIONS: Mission[] = PHASES.filter((p) => p.work).flatMap((p) => p.missions);

const phaseByMission = new Map(PHASES.flatMap((p) => p.missions.map((m) => [m.id, p] as const)));

export const phaseOf = (missionId: string): Phase | undefined => phaseByMission.get(missionId);

export const cardId = (missionId: string, index: number) => `${missionId}:${index}`;

export function getCard(id: string): Line | undefined {
  const [missionId, index] = id.split(":");
  return MISSIONS.find((m) => m.id === missionId)?.lines[Number(index)];
}

/** Segundos de cada rodada da técnica 4/3/2, ajustados à fase. */
export function roundsFor(mission: Mission): number[] {
  const unit = phaseOf(mission.id)?.unit ?? 60;
  return [4 * unit, 3 * unit, 2 * unit];
}
