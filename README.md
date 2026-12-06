# Writing Gilgamesh — versão web

Esta pasta é uma versão jogável no navegador da visual novel. Ela lê o
próprio `game/script.rpy`, então o roteiro continua sendo escrito no formato do Ren'Py.

## O que tem aqui

| Arquivo | Para que serve |
|---|---|
| `index.html` | A página do jogo. Abra com dois cliques para testar. |
| `engine.js` | O leitor de script (entende `define Character`, falas, narração, `extend`, `{i}`, `{b}`, `scene black`, `label start:` e `return`). |
| `game/script.rpy` | O script corrigido (ver abaixo). |
| `grito.js` | Grito de agonia com glitch (3 s), sintetizado no navegador. No roteiro: `play sound grito` numa linha antes da fala. |
| `grito.html` | Página para ouvir o grito, gerar outros e baixar como `.wav`. |
| `gui/` | Imagens copiadas da interface padrão do seu projeto Ren'Py. |
| `template.html` + `build.py` | Regeneram o `index.html` depois que você editar o script (só importa para abrir pelo disco). |
| `.nojekyll` | Faz o GitHub Pages servir os arquivos sem processar. |

## Correções no script.rpy

1. `define ? = Character("???")` virou `define q = Character("???")`. `?` não é um nome
   válido em Ren'Py. Para usar o personagem misterioso, escreva `q "fala"`.
2. Faltava `label start:` antes do `scene black`. Sem ele, o Ren'Py dá o erro
   "Line is indented, but the preceding say statement does not expect a block"
   (o que aparece no `errors.txt`). O `return` final também foi indentado para ficar dentro do label.
3. Alguns `extend` começavam sem espaço e grudavam na frase anterior
   (ex.: "...um tirano.Todos os homens..."). Coloquei um espaço no começo deles.
   Os `extend` de reticências ("..........") ficaram como estavam.

O seu script original em `projeto Ren'Py` não foi alterado.

## Retratos do Adulto e da Criança

Os sprites ficam em `game/images/sprites/` e aparecem em janelas quadradas em preto e branco,
com fundo de cor chapada, centralizadas na borda de cima da caixa de diálogo (no canto direito). No `script.rpy`:

| Comando | O que faz |
|---|---|
| `show adulto` / `show crianca` | Mostra a janela, com a última expressão usada |
| `show adulto happy` | Mostra e já troca a expressão |
| `hide adulto` / `hide crianca` | Esconde a janela |
| `a happy "fala"` / `c pensive "fala"` | Troca a expressão junto com a fala |

Expressões do Adulto: `neutro`, `happy`, `blink`, `chock`, `anger`, `true`.
Da Criança: `neutral`, `happy`, `angry`, `tired`, `pensive`, `violent`, `null`, `true`.
A cor de fundo de cada janela fica em `define cor_adulto` e `define cor_crianca`, no topo do script.
O tamanho fica em `define escala_retratos` (1 = tamanho do arquivo). Se um dia quiser mostrar só parte da imagem, use `define recorte_adulto = "x y largura altura"`.
Os retratos continuam na tela quando o fundo muda (`scene`), e o modo Host mostra os mesmos que o celular.

## Controles

Clique, Espaço ou Enter avançam. A roda do mouse para cima ou a seta ← voltam (como o rollback do Ren'Py).
A liga o modo automático, H abre o histórico, F põe em tela cheia.
Na caixa de diálogo há também os botões **Voltar**, **Histórico** e **Auto** (para o toque no celular).

**Modo diretor (tecla D ou `?dev=1` no endereço):** mostra os comentários `#` do script
(as notas de direção de arte, como "Tela tremendo e interface meio torta aparece")
numa caixa amarela no momento em que eles acontecem. Bom para revisar o ritmo antes de ter as artes.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub (este é o `shanaqbaimuru`).
2. Envie o conteúdo desta pasta para a raiz do repositório.
3. No repositório: **Settings → Pages → Branch: main / (root) → Save**.
4. Em um ou dois minutos o jogo fica em `https://otero11111.github.io/shanaqbaimuru/`.

Quando você editar o `game/script.rpy` e enviar de novo, o site já usa a versão nova.

## E quando entrarem as imagens, músicas e efeitos?

Este leitor só cobre texto. Para a versão final, com sprites, CGs, transições e a
interface que se monta e cai, o melhor caminho é a exportação web do próprio Ren'Py:
no Ren'Py Launcher, **Build Distributions → Web** (ele baixa o módulo web na primeira vez).
Ele gera uma pasta com `index.html` que vai para o GitHub Pages do mesmo jeito.

## Outros

O contador de toques que estava na raiz foi movido para `tap-counter/` (abre em `https://otero11111.github.io/shanaqbaimuru/tap-counter/`).

## Firebase (contas e banco de dados)

O site está ligado ao projeto Firebase `shanaqbaimuru-2018d` (app web "Writing Gilgamesh Web").

| Arquivo | Para que serve |
|---|---|
| `firebase.js` | Inicia o Firebase (Authentication e Firestore) e expõe `window.gilFirebase` para o jogo. A `firebaseConfig` ali é pública por natureza; quem protege os dados são as regras. |
| `controle/` | Modo Controle: muda tamanho da tela e volume da TV (modo Host) em tempo real. |
| `conta/` | Página de teste de login: criar conta, entrar, sair e trocar senha. Abre em `https://otero11111.github.io/shanaqbaimuru/conta/`. |
| `firestore.rules` | Regras de segurança do Firestore. Tudo fechado, e cada jogador só lê e escreve o próprio `users/{uid}`. |
| `firebase.json`, `.firebaserc` | Configuração do Firebase CLI. `firebase deploy --only firestore:rules` publica as regras deste arquivo. |

No jogo, `window.gilFirebase` oferece `signUp`, `signIn`, `signOut`, `resetPassword`, `onUser`,
`loadProfile`, `saveProfile` e `watchProfile`. O evento `gilfirebase-ready` avisa quando ele carregou.

Para guardar outra coisa no Firestore, é preciso abrir o caminho novo em `firestore.rules`.

## Modo Host (TV)

O botão **Host** (na tela inicial e na caixa de diálogo) pede uma senha (`123`). Com a senha certa,
aquele aparelho vira a TV: esconde os botões, ignora toques e fica em "Aguardando jogador…".
O modo fica guardado no aparelho (reabrir o site volta direto para ele); tocar em **HOST**, no canto, sai.
Para abrir direto no modo Host, sem senha (ex.: um mini PC que liga já como TV), use o link
`https://otero11111.github.io/shanaqbaimuru/?host=1`.

Quem abre o link e começa o jogo com a TV ligada e livre passa a controlá-la: cada fala no celular
aparece na TV (inclusive ao voltar). Se a TV já tem um controlador, o jogo segue só no celular.
Se o controlador ficar 30 s parado (sem tocar, clicar ou apertar tecla), ou fechar a página, a TV fica livre:
ela volta para "Aguardando jogador…" e o próximo que começar o jogo, ou que tocar no jogo que já está jogando no celular,
passa a controlá-la. Quem perdeu a TV por ficar parado pode tocar de novo para tentar voltar, se ela ainda estiver livre.
O modo Auto (e o Skip) andando conta como atividade.

A TV toca a música de abertura junto com o jogador e o clique de cada fala. Navegadores só liberam som
depois de um toque: se a TV abrir direto no modo Host, ela mostra "Toque na tela para ligar o som".
No Raspberry, para não precisar desse toque, abra o Chromium com `--autoplay-policy=no-user-gesture-required`
(por exemplo, `chromium-browser --kiosk --autoplay-policy=no-user-gesture-required https://otero11111.github.io/shanaqbaimuru/`).

O estado fica no documento `tv/state` do Firestore. A senha fica no código do site, então é só uma trava simples.

### Modo Controle

`https://otero11111.github.io/shanaqbaimuru/controle/` (senha `123`, a mesma do Host) ajusta a TV em tempo real,
de qualquer outro aparelho:

- **Largura** e **Altura** da tela, de 10 % a 200 % do tamanho normal. Com "Manter a proporção" marcado, as duas
  andam juntas; desmarcado, dá para esticar ou encolher só uma. Abaixo de 100 % o resto da tela fica preto
  (bom para projetor ou TV que corta as bordas). **Tela 100%** volta ao normal.
- **Volume geral** de 0 % a 100 % (música, trilhas e efeitos). **Mudo** zera e volta ao volume anterior.
- **Música** de 0 % a 100 %, só para o tema e as trilhas, separado do geral (o que toca é música × geral).

A bolinha no topo mostra se há uma TV no modo Host ligada. Em **Jogador**, o botão **Expulsar jogador da TV** tira quem está
controlando a TV: ela volta a aguardar e outro jogador pode entrar; o expulso segue jogando só no celular e só volta à TV se começar o jogo de novo. Os ajustes ficam no documento `tv/display`
do Firestore e a TV também os guarda no próprio aparelho, então continuam valendo depois de reabrir a página.
Celulares jogando normalmente não são afetados.
