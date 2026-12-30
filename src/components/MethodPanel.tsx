import { PHASES, phaseTitle } from "@/lib/curriculum";
import { isStatic } from "@/lib/hosting";
import { LANG_INFO } from "@/lib/lang";
import type { Phrase } from "@/lib/phrases";
import { useLang } from "@/lib/store";
import { WORDS } from "@/lib/vocabulary";
import { BackupSection } from "./BackupSection";
import { Panel } from "./Panel";

const STRANDS = [
  ["Ouvir", "Input compreensível: primeiro o sentido, depois o texto."],
  ["Shadowing", "Falar junto com o áudio treina ritmo, entonação e pronúncia."],
  ["Lembrar", "Dizer a frase de memória, com revisões espaçadas em 1, 3, 7, 14, 30 e 60 dias."],
  ["Contar", "É a técnica 4/3/2: contar a mesma história em 4, 3 e 2 minutos. Repetir com menos tempo automatiza o que você já sabe. Nas primeiras fases as rodadas são mais curtas."],
];

const SOURCES = [
  ["Nation, The four strands of a language course", "https://openaccess.wgtn.ac.nz/articles/journal_contribution/The_four_strands_of_a_language_course/12560387"],
  ["de Jong e Perfetti (2011), treino de fluência com 4/3/2", "https://www.lrdc.pitt.edu/perfettilab/pubpdfs/de%20Jong%20Language%20Learning.pdf"],
  ["Kim e Webb (2022), meta-análise da prática espaçada", "https://ir.lib.uwo.ca/etd/8600/"],
  ["Revisão de 44 estudos sobre shadowing (Oxford, 2024)", "https://ora.ox.ac.uk/objects/uuid:3104cae1-3a6b-400a-b173-de44384238d2"],
  ["Lista de frequência: FrequencyWords, de Hermit Dave (CC BY-SA 4.0)", "https://github.com/hermitdave/FrequencyWords"],
];

export function MethodPanel({ onImport, onClose }: { onImport: (phrases: Phrase[]) => void; onClose: () => void }) {
  const lang = useLang();
  const { name, media } = LANG_INFO[lang];
  return (
    <Panel title="O método" subtitle="Quatro frentes em cada missão" onClose={onClose}>
      <section className="step">
        <p>
          Nenhum método é comprovadamente o melhor para todo mundo. Este mapa parte das quatro frentes de Paul Nation,
          que pedem equilíbrio entre entender, falar, estudar a língua e ganhar velocidade, e puxa todas para a fala.
        </p>
        <dl className="flex flex-col gap-4">
          {STRANDS.map(([name, text]) => (
            <div key={name}><dt className="font-semibold">{name}</dt><dd>{text}</dd></div>
          ))}
        </dl>
        <div>
          <h3 className="text-xl font-semibold">Plano até o C2</h3>
          <p className="mt-1">Todo dia, cerca de 45 minutos:</p>
          <ol className="mt-2 list-decimal pl-5">
            <li>Revisão do dia, 10 minutos.</li>
            <li>Um pacote de palavras, 10 minutos.</li>
            <li>Uma ou duas etapas de uma missão, 15 minutos.</li>
            <li>Um diálogo encenado nos dois papéis, 10 minutos.</li>
          </ol>
          <p className="mt-3">
            Por fora, e sem isso o B2 não vem: meia hora diária de áudio real ({media}) e, da terceira fase em diante,
            duas conversas por semana com nativos.
          </p>
          <p className="mt-3">
            Do C1 em diante, o app dá a base e o resto é imersão: ler livros e jornais, ver filmes sem legenda, escrever com
            correção de um professor e viver situações reais em {name}. O C2 costuma levar anos, não meses.
          </p>
        </div>
        <div>
          <h3 className="text-xl font-semibold">Mais de um idioma ao mesmo tempo</h3>
          <p className="mt-1">
            A chave no topo troca tudo entre italiano, inglês, alemão e francês. As missões e as palavras são as mesmas, e o
            português é a ponte entre elas. O progresso e a revisão são separados; os dias seguidos valem para todos.
          </p>
          <p className="mt-3">
            Para não embolar, comece um idioma de cada vez e leve no máximo dois a sério ao mesmo tempo. Italiano e francês são
            parecidos: espere um deles chegar ao B1 antes de abrir o outro.
          </p>
          <p className="mt-3">
            Faça a missão num idioma e deixe a mesma missão no outro para o dia seguinte. Se o tempo for curto, alterne os
            dias, mas mantenha a revisão de todos os que você estuda.
          </p>
        </div>
        <div>
          <h3 className="text-xl font-semibold">No trabalho</h3>
          <p className="mt-1">
            Os dois últimos ramos são um percurso à parte, para quem trabalha com software e IA. Dá para começar já, mas eles
            rendem mais depois de “{phaseTitle(PHASES[3], lang)}”, quando o passado estiver firme. O melhor uso é na véspera: encene a daily ou a
            entrevista de amanhã.
          </p>
        </div>
        <p>
          <strong>As palavras:</strong> {WORDS.length} palavras escolhidas a partir da frequência no italiano de filmes e
          séries; nos outros idiomas, são as equivalentes, na mesma ordem. O C1 e o C2 somam conectivos, expressões idiomáticas e termos cultos. O C2 pede um
          vocabulário bem maior, que vem de ouvir, ler e conversar.
        </p>
        <BackupSection onImport={onImport} />
        <p>
          <strong>Privacidade:</strong> {isStatic() ? "o progresso e as suas frases ficam só neste navegador, e limpar os dados do site apaga tudo" : "o progresso fica no banco de dados do próprio app e numa cópia neste navegador"}; as
          gravações não saem daqui. O reconhecimento de voz é do próprio
          navegador e pode enviar o áudio aos servidores dele (no Chrome, os do Google).
        </p>
        <ul className="flex flex-col gap-2">
          {SOURCES.map(([label, href]) => <li key={href}><a className="underline underline-offset-4" href={href} target="_blank" rel="noreferrer">{label}</a></li>)}
        </ul>
      </section>
    </Panel>
  );
}
