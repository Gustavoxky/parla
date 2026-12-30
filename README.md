# Parla!

Mapa mental para chegar à fluência em italiano, inglês, alemão e francês, com foco na fala. São 8 fases (A1 a C2) e 2 de trabalho (software e IA), com 50 missões.

Cada missão tem quatro etapas, inspiradas nas quatro frentes de Paul Nation:

1. **Ouvir** um diálogo sem ler e depois conferir o texto.
2. **Shadowing**, falando junto com o áudio, com retorno palavra por palavra.
3. **Lembrar**, dizendo as frases no idioma em estudo a partir do português. Elas entram na revisão espaçada.
4. **Contar** (técnica 4/3/2), repetindo a mesma história três vezes, com cada vez menos tempo.

A chave **IT | EN | DE | FR** no topo troca o idioma em estudo. Missões, palavras e diálogos são os mesmos em todos, com progresso separado e dias seguidos somados.

Além das etapas:

- **Palavras:** cada fase tem pacotes de palavras frequentes (cerca de 5.150 no total), sempre em frases.
- **Papéis:** cada missão tem três diálogos, ou cinco no C1, no C2 e no trabalho (190 no total). O app faz uma das vozes e você diz a outra; as falas difíceis vão para a revisão.
- **Minhas frases:** escreva uma frase em português, veja a tradução nos quatro idiomas e ouça cada uma. As frases ficam salvas no banco e entram na revisão diária do idioma em estudo.

O app não usa IA na nuvem nem chaves de API. A tradução é a do próprio Chrome (138 ou mais novo, no computador) e roda no aparelho; no primeiro uso ele baixa os idiomas.

## Rodar

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # testes (Vitest + Testing Library)
npm run build
```

Use Chrome ou Safari para o reconhecimento de voz. 

## Banco de dados

O progresso é salvo por uma API do próprio Next (`GET /api/progress` e `PUT /api/progress/[idioma]`) num arquivo SQLite, `data/parla.db`, criado sozinho na primeira vez. Exige Node 24 (`node:sqlite`). Para guardar em outro lugar, defina `PARLA_DB` com o caminho do arquivo.

O navegador mantém uma cópia no `localStorage`: sem servidor o app continua funcionando e envia tudo quando ele volta. Quando as cópias divergem, elas são unidas, e em cada cartão vale a última revisão.

Para fazer backup, copie `data/parla.db`. A API não tem login: antes de publicar o app com ela na internet, é preciso adicionar um.

## GitHub Pages

Cada envio para a `main` publica uma versão estática em <https://gustavoxky.github.io/parla/> (`.github/workflows/pages.yml`). Ela não tem API nem banco: progresso e frases ficam no `localStorage` de cada navegador. Para levá-los de um lugar a outro, use Exportar e Importar em "O método".

`npm run build:pages` gera o site em `out/`. As rotas da API terminam em `.server.ts` para ficar de fora dele.

## Onde mexer

- `src/lib/curriculum.ts`: fases, missões, diálogos e temas
- `src/lib/curriculumEn.ts`, `curriculumDe.ts` e `curriculumFr.ts`: as missões em cada idioma (o progresso fica em `parla-progress-en`, `-de` e `-fr`)
- `src/lib/lang.ts`: idiomas e o par de cada frase
- `src/lib/words/`: palavras e frases por fase; `frequent-forms.ts` deriva de [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (CC BY-SA 4.0)
- `src/lib/dialogueRows.ts`: diálogos extras
- `src/server/progressDb.ts` e `src/app/api/progress/`: banco e API
- `src/lib/translate.ts`, `src/lib/phrases.ts` e `src/server/phrasesDb.ts`: tradução e frases salvas
- `src/lib/sync.ts`: sincronização entre navegador e banco
- `src/lib/`: lógica pura (nota da fala, revisão espaçada, progresso, layout do mapa)
- `src/components/`: mapa, painéis e etapas
