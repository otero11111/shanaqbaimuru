# The script of the game goes in this file.

# Declare characters used by this game. The color argument colorizes the
# name of the character.

define c = Character("Criança")
define a = Character("Adulto")
define q = Character("???")  # "?" não é um nome válido em Ren'Py; use q "fala" para o personagem ???
define s = Character("Shamhat")
define e = Character("Enkidu")
define i = Character("𒀭𒈹")
define m = Character("𒀭𒌓")
define g = Character("Gilgamesh") 
# Fundos. Transform(size=...) estica as imagens para a tela de 1920x1080 do Ren'Py.
image bg teatro = Transform("images/bg_teatro.jpg", size=(1920, 1080))
image bg gilgamesh = Transform("images/bg_gilgamesh.jpg", size=(1920, 1080))
image bg sol = Transform("images/bg_sol.jpg", size=(1920, 1080))
image bg estatica = Transform("images/bg_estatica.jpg", size=(1920, 1080))
image bg sadam_husein = Transform("images/bg_sadam_husein.jpg", size=(1920, 1080))
image bg barro = Transform("images/bg_barro.jpg", size=(1920, 1080))
image bg barro_enkidu = Transform("images/bg_barro_enkidu.jpg", size=(1920, 1080))
image bg floresta = Transform("images/bg_floresta.jpg", size=(1920, 1080))
image bg floresta2 = Transform("images/bg_floresta2.jpg", size=(1920, 1080))
image bg floresta_enkidu = Transform("images/bg_floresta_enkidu.jpg", size=(1920, 1080))
image bg gilgamesh_enkidu = Transform("images/bg_gilgamesh_enkidu.jpg", size=(1920, 1080))
image bg podia_filme = Transform("images/bg_podia_filme.jpg", size=(1920, 1080))
image bg podia_jogo = Transform("images/bg_podia_jogo.jpg", size=(1920, 1080))
image bg podia_quadrinho = Transform("images/bg_podia_quadrinho.jpg", size=(1920, 1080))
image bg podia_teatro = Transform("images/bg_podia_teatro.jpg", size=(1920, 1080))
image bg uruk_distante = Transform("images/bg_uruk_distante.jpg", size=(1920, 1080))
image bg uruk_labirinto = Transform("images/bg_uruk_labirinto.jpg", size=(1920, 1080))
image bg uruk_rua = Transform("images/bg_uruk_rua.jpg", size=(1920, 1080))
image bigboom = Transform("images/bigboom.jpg", size=(1920, 1080))

# The game starts here.

label start:

    scene black

    # Começar com algo como os flocos de neve do começo da ZATO. Fundo preto e alguns detalhes.



    centered "''Proclamarei ao mundo os feitos de Gilgamesh.''"
    centered "''Eis o homem para quem todas as coisas eram conhecidas;"
    extend " eis o rei que percorreu as nações do mundo."
    extend " Ele era sábio, ele viu coisas misteriosas e conheceu segredos."
    extend " Ele nos trouxe uma história dos dias que antecederam o dilúvio.''"
    centered "''Partiu numa longa jornada, cansou-se, exauriu-se em trabalhos e, ao retornar, descansou e gravou na pedra toda a sua história.''"
    scene bg teatro with dissolve
    # Só a caixa de texto e a caixa de nome da interface nova. Para tirar: hide screen caixas
    show screen caixas
    c "{i}De novo{/i} essa história?"
    a "Claro."
    c "Por quê?"
    c "Você não conhece nada mais novo, não?"
    a "Hmm... Até conheço, mas..."
    c "Mas?"
    a "Tudo o que veio depois é uma cópia barata."
    c "..."
    a "Brincadeira."
    a "Ainda tem um motivo para contar essa história."
    c "{i}Uuuugh.{/i} E qual seria?"
    a "É porque ela não é a mesma que você ouviu."
    c "Claro que é."
    c "O rei Gilgamesh é um otário, os deuses criam o homem selvagem Enkidu para o igualar e deter."
    c "Aí Enkidu é civilizado por uma mulher do templo, é levado pra brigar com Gilgamesh. Eles lutam, aí viram melhores amigos."
    c "Talvez namorados."
    c "Aí eles vão matar o guardião da floresta sagrada de Cedros porque sim, Gilgamesh irrita a deusa Ishtar. Aí retribuição divina em dobro."
    c "O Touro dos Céus é jogado contra eles, eles matam o touro também porque sim, e aí vem mais retribuição divina."
    c "Enkidu morre, Gilgamesh fica muito triste porque o namorado dele morreu e decide tentar virar imortal."
    c "Uma coisa leva a outra, ele visita o único sobrevivente do dilúvio e tenta passar por alguns testes pra ver se consegue."
    c "E aí não consegue."
    c "Aí ele volta pra cidade dele com uma lição de moral. Eu acho."
    a "{i}Essa{/i} é a sua interpretação?"
    c "É a história que você me contou. A parte mais interessante são as lutas."
    a "Ha."
    a "Então é a história de um homem que luta contra coisas que não deveria, é punido pelos deuses e embarca numa missão fútil para fugir da própria mortalidade?"
    c "Algo por aí, sim."
    a "E todo o resto da história? É apenas uma distração?"
    c "Hm?"
    a "O que você me contou agora já é diferente do que eu te contei."
    c "Como assim?"
    a "Você acabou de me contar a história de Gilgamesh."
    c "Sim."
    a "Mas não foi exatamente a versão que você ouviu."
    c "Lá vem..."
    a "Se você não gosta da versão que eu te contei..."
    a "Por que não tentamos contar de novo? Até você gostar da história."
    c "..."
    extend "................................................................"
    extend "................................................................................................................................................................................................................................................................"
    c "Você não vai me deixar dizer não, né?"
    a "Que bom que você concordou!"
    a "Vamos ao começo!"
    # UI do Renpy basica começando.
    a "Primeiro, temos que decidir como contar a história."
    c "Dá pra só falar."
    a "Eu tenho certeza que se fizéssemos isso, você ia desistir em cinco minutos."
    c "É. Tem isso."
    scene bg podia_teatro with dissolve
    a "Uma peça de teatro?"
    c "Não gosto de atores."
    a "Mais para 'os atores não gostam de você'."
    scene bg podia_filme with dissolve
    a "Um vídeo?"
    c "Não agora. Quero que o leitor controle o ritmo da história."
    scene bg podia_quadrinho with dissolve
    a "Então um quadrinho?"
    c "Nunca mais. Muito cansativo."
    scene bg podia_jogo with dissolve
    a "Um videogame?"
    c "Você tem noção de quanto trabalho dá fazer um videogame do zero?"
    scene bg teatro with dissolve
    a "Você é exigente demais..."
    extend " Temo que não tenha muitas outras opções."
    a "Se apenas houvesse alguma mídia que seguisse suas exigências..."
    extend " Alguma que fosse óbvia..."
    extend " Ou alguma que já estivéssemos usando..."
    c "..."
    a "Algum tipo de filho bastardo dos videogames com os quadrinhos..."
    c "..."
    c "Uma visual novel. Tá bom."
    a "Perfeito!"
    #Palmas e a UI aparece inteira aqui.
    # Interface nova (moldura + caixa de diálogo + caixa de nome). Para tirar: hide screen interface
    show screen interface
    a "Agora vamos-"
    a "Agora {i}você{/i} vai decidir os detalhes."
    c "Eu queria só chegar na história logo."
    a "Uma pena. Vamos começar com a interface, sim?"
    c "..."
    #Tela tremendo e interface meio torta aparece
    c "Pronto. Interface feita."
    a "Sugiro que você tome mais cuidado mesmo com as partes chatas."
    c "Pra quê?"
    #Pedaço da interface cai.
    c "..."
    c "Tá bom. Então..."
    #Interface 2 aparecendo aos poucos.
    c "Algo..."
    extend " Como..."
    extend " Isso?"
    a "{i}Hoh.{/i}"
    a "É um ótimo começo, mas não é um pouco genérico não?"
    c "..."
    c "É. Espera. Eu tenho uma ideia."
    #Interface babilonica sketch começa a aparecer.
    scene bg sadam_husein with dissolve
    a "Interessante... Essa cara mais antiga funciona."
    # Shit eating grin
    c "Antiga. Ha!"
    # interface babilonica sci fi aparece inteira
    c "Ainda parece antiga?!"
    a "Temo que sim. Já é o terceiro projeto que vejo que faz isso."
    c "Para de mentir."
    #Shit eating grin
    c "Mesmo se for verdade, dane-se! Esse tá bom!"
    a "Concordo."
    scene bg teatro with dissolve
    c "Então foi a interface. Agora vamos pros personagens!"
    a "E eu nem precisei pedir."
    #Cara de raiva.
    c "Vamos começar decidindo quem cortar."
    c "A versão original tem gente demais."
    a "Uma pena, eu gosto de todos."
    c "Até dos homens-escorpião aleatórios?"
    #Shit eating grin.
    c "{i}Tá.{/i} Vamos ver..."
    c "Gilgamesh e Enkidu são necessários."
    #Conforme os personagens aparecem, 1 silhueta de cada aparece.
    a "Podemos manter Shamhat também?"
    c "Por quê? É uma personagem tão irrelevante."
    a "Sem ela não tem a minha cena favorita."
    c "Hmmm... Tá. Só porque você pediu."
    c "Além dela..."
    c "Eu quero ter Humbaba na história. Então também vai ficar."
    a "..."
    c "Por que essa cara? É óbvio que precisamos do monstro gigante!"
    a "Certamente."
    c "Aí... No final, tem Atrahasis, sua esposa e depois Siduri."
    a "Utnapishtim, não Atrahasis."
    c "A história é minha."
    a "Nomes importam."
    c "Tá. Utnapishtim."
    c "Vou juntar os três em um só."
    a "..."
    c "Os três servem pra falar com Gilgamesh sobre a imortalidade, então são redundantes."
    c "Então..."
    c "Acho que é isso de personagens."
    a "..."
    a "{i}E quanto aos deuses?{/i} Nem mesmo Ishtar aparece nessa história?"
    c "Tem deuses demais. A maioria aparece, faz alguma coisa pequena e some depois."
    c "Só Ishtar é relevante de verdade. Os outros nem precisam de nome."
    a "Pois bem. Os outros deuses vão ser cortados."
    #Ishtar vai ser uma pessoa feita de foto.
    a "Me avise se mudar de ideia."
    c "Claro."
    c "Vamos começar."
    # Gilgamesh vai aparecendo com 1 rosto diferente a cada frase. Essas frases vão aparecendo no fundo até preencher a coisa inteira, em overlap com os designs.
    scene black with fade
    centered "''Proclamarei ao mundo os feitos de Gilgamesh.''"
    centered "''Eis o homem para quem todas as coisas eram conhecidas;"
    extend " eis o rei que percorreu as nações do mundo."
    extend " Ele era sábio, ele viu coisas misteriosas e conheceu segredos."
    extend " Ele nos trouxe uma história dos dias que antecederam o dilúvio.''"
    centered "''Partiu numa longa jornada, cansou-se, exauriu-se em trabalhos e, ao retornar, descansou e gravou na pedra toda a sua história.''"
    scene bg gilgamesh with dissolve
    a "E então? Se orgulha do seu Gilgamesh?"
    c "Por enquanto sim."
    a "Eu gostei da versão C.E.O. de Uruk."
    c "Quando for sua vez de contar a história você usa ele, então."
    a "Pois bem. Se você mudar de ideia-"
    c "É só voltar um pouco. Eu sei."
    #Outra tela.
    #Fade
    #Esse texto aparece em cima
    scene bg uruk_distante with fade
    "Arredores de Uruk, 2700 a.C."
    #Aqui começa a cena. Arredores de cidade épico
    "O rei Gilgamesh era sem dúvidas um tirano."
    extend " Todos os homens de Uruk o detestavam por sua ira, ganância e arrogância;"
    extend " e as mulheres pelo seu hábito de-"
    c "Não gosto dessa parte. Vamos mudar."
    a "Pois bem."
    "O rei Gilgamesh era um tirano."
    "Detestado por seus súditos, mas impossível de se enfrentar, mesmo em sua tirania."
    "Afinal, ele era dois terços deus e um terço homem."
    "E, portanto, inigualado abaixo dos céus."
    "O povo de Uruk clamou aos deuses, na busca de algo que pudesse impedi-lo."
    "E assim, Gilgamesh não estava mais inigualado."
    #  Ilustrações de Enkidu modo kaiju na selvagem
    #Floresta modo eden
    scene bg barro with dissolve
    "Aruru, a deusa de criação, mergulhou as mãos na água e pegou um pedaço de barro."
    scene bg barro_enkidu with dissolve
    "Quando ele foi largado na floresta, lá nasceu Enkidu."
    c "E agora os moradores de Uruk tinham {i}dois{/i} semideuses irritadiços para lidar."
    ". . ."
    scene bg floresta_enkidu with dissolve
    "Enkidu vivia entre as feras, comia grama nas colinas junto das gazelas e rondava os poços de água como os animais da floresta."
    "Junto com os rebanhos de animais de caça, ele se alegrava com a água."
    #CG do kaiju alegre no meio dos bichinhos.
    scene bg floresta with dissolve
    "Mas um dia, ele se viu frente a frente a uma criatura que nunca tinha visto antes."
    "Uma mulher."
    c "Enkidu é definido pela mudança. Então sua aparência estar em constante transição é uma boa ideia."
    a "Mas para Shamhat. O que você pensa?"
    c "Por que não cabelo preto e um piercing de septo?"
    #Shit eating grin.
    a ". . ."
    c "Ou olhos cansados e sobrancelhas tingidas."
    a ". . ."
    c "Ou uma fran-"
    a "Eu entendi a piada na primeira vez."
    a "A sua capacidade de me irritar deve ser estudada."
    c "Tá bom. Tá bom."
    c "Eu rabisquei um pouco e ficou..."
    extend " assim!"
    #Mostrar shamhat.
    a "De onde vem essa ideia?"
    c "Eu não quero gastar tempo pensando numa personagem que nem briga."
    c "Então eu fiz a primeira coisa que veio na minha mente e ficou assim."
    c "Alguma objeção?"
    a "Claro que não. Essa história é-"
    c "Essa história é minha. 'Pois bem.'"
    # O olhar deles se cruza. Aquela coisa de duas pngs pra isso.
    "Então Enkidu encontra Shamhat."
    "E os dois passam juntos seis dias e sete noites."
    "Shamhat o ensinou a comer do pão e beber do vinho."
    "O ensinou a ler e escrever a língua dos homens."
    #Enkidu vai se transformando em algo mais humanoide.
    extend " O ensinou a se vestir como eles."
    scene bg uruk_labirinto with dissolve
    "Ela lhe falou sobre uma cidade de muralhas imensas."
    "Falou sobre um rei que não conhecia limites."
    "Falou sobre homens que viviam sob suas ordens."
    c "E aí Enkidu decide ir até Uruk..."
    a "Hm?"
    c "Para enfrentar Gilgamesh."
    a "Antes disso."
    scene bg floresta with dissolve
    c "Antes disso... Ele tenta voltar a caminhar com as feras."
    "Mas as feras se afastavam com medo."
    "Ele tentava voltar a correr, mas suas pernas já não tinham a agilidade de antes."
    scene bg uruk_rua with dissolve
    c "E aí ele vai pra Uruk."
    #Montagem épica briga foda. Talvez só 2 bonecos de massinha dando porrada um no outro.
    a "Uma pena que a tabuleta se perdeu. Mas você conseguiu capturar bem o momento."
    c "É claro."
    scene bg gilgamesh_enkidu with dissolve
    "Eles lutaram por sete dias e sete noites."
    #Os dois exaustos no chão. Talvez bonecos de massinha épicos.
    #Fazer eles se beijarem depois tbm.
    "E no final, Gilgamesh abraça o homem selvagem, feliz por ter encontrado seu igual."
    "E um amigo que iria o acompanhar até o fim de sua vida."
    #Sequencia de cenas épicas só mostradas em CG rapidão fodase.
    scene bg floresta2 with dissolve
    "Eles derrubam o guardião da Floresta de Cedros."
    extend " E mesmo após a besta Humbaba implorar, eles o finalizam."
    a "Eu imaginava que você iria dar mais espaço para Humbaba."
    c "Mudei de ideia. E a história já está ficando longa."
    # Floresta de Cedros, Humbaba, Ishtar (Pessoa de verdade) esticando a mão pra Gilgamesh
    "E a morte de uma besta divina é o bastante para atrair a atenção dos deuses."
    "Em particular, da pior deusa que poderia aparecer."
    #Ishtar modo foda. Sprite dela é 1 foto de gente de verdade.
    i "Oh, Gilgamesh, rei e conquistador do brilho terrível, touro selvagem que pilha a montanha, que atravessa o mar, louvado seja;"
    "Mas, infelizmente, o homem em sua frente era sábio, viu coisas misteriosas e conhecia segredos."
    g "Sinto muito, mas terei de te rejeitar."
    g "Se eu lhe aceitar, acabarei como Dumuzi, teu amante da juventude, condenado a chorar ano após ano."
    g "Ou como o pássaro Allallu, cuja asa quebraste, deixando-o na floresta para lamentar eternamente."
    g "Ou como o poderoso leão, que..."
    #Uma pausa aqui
    g "Ou como Ishullanu, que foi transformado em anão simplesmente por rejeitar teu leito."
    g "Não serei mais um nome entre seus amantes desgraçados."
    "E, como tal, a deusa do amor foi rejeitada pela primeira vez em sua vida."
    i "Entendo."
    i "Essa é sua escolha."
    i "E portanto."
    i "Você conhecerá a morte."
    # Flashes do Big Boom (0,1 s cada).
    show bigboom
    pause 0.1
    hide bigboom
    pause 0.15
    show bigboom
    pause 0.1
    hide bigboom
    pause 0.15
    show bigboom
    pause 0.1
    hide bigboom
    pause 0.15
    show bigboom
    pause 0.1
    hide bigboom
    pause 0.15
    show bigboom
    pause 0.1
    hide bigboom
    pause 0.15
    # 3 CGS. Ishtar rindo, Touro dos Céus modo épico, luta épica
    c "Eu tô começando a ficar com raiva."
    # Efeito de tremer e coisas começando a quebrar
    scene bg estatica with dissolve
    a "Hm?"
    c "Sem 'Hm'."
    extend " Eu estou decidindo tudo isso e contando a história inteira de novo."
    extend " Mas pra quem?"
    c "Não acho que ninguém vai se dar o trabalho de ler isso tudo."
    a "Eu acho que pelo menos uma pessoa vai."
    c "Uma pessoa."
    a "Sim. E aí vai ter um propósito em você ter escrito isso."
    c "Você fica falando todo filosófico, mas qual que é o ponto?"
    c "Todo esse esforço pra {i}uma{/i} pessoa? Que eu nem sei quem é? Que eu nem sei se {i}existe{/i}?"
    a "Correto."
    a "Você não pode garantir que vão ler sua história até o fim."
    a "Você não vai saber se o leitor vai entender também. Isso é com ele."
    a "Tudo que você vai saber é que a história existe."
    extend " Te resta acreditar que em algum lugar, alguém leu e entendeu."
    c "Parece... Fútil."
    a "Como procurar a imortalidade?"
    extend " Ou visitar o fim do mundo para achar a erva da vida eterna, para perder tudo isso por causa de uma cobra qualquer?"
    c "Nem chegamos nessa parte da história ainda!"
    a "Bom. Mesmo se ninguém ler."
    a "Você pode contar a história só porque sim."
    c ". . ."
    c "Porque sim?"
    a "Correto. Porque sim."
    a "Me diga. Qual a sua cena favorita?"
    c ". . ."
    c "Eu não tenho certeza mais."
    a "Que tal eu te contar a minha, então?"
    a "Talvez te sirva de algo."
    c "Tá. Pode ser."
    a "Vamos ter que pular um pouco pra frente."
    #Enkidu moribundo.
    scene bg sol with fade
    e "Mulher."
    "Seu corpo, antes capaz de enfrentar os animais mais poderosos da terra, agora mal conseguia se mover."
    e "Foi você."
    e "{i}Foi tudo você!!{/i}"
    e "Antes de você eu era livre."
    e "Eu corria com as gazelas. Eu bebia das fontes. Eu dormia sob as estrelas."
    e "Então você apareceu."
    e "Você me trouxe até aqui."
    extend " Você me mostrou a terra dos homens. Suas cidades. Seus reis."
    e "Você me ensinou a comer o pão deles. A beber o vinho deles. Falar a língua deles."
    e "Você me mostrou Uruk. Você me mostrou Gilgamesh."
    e "E agora... Agora, olhe só para mim! Meu corpo outrora formidável sofre para levantar um músculo!"
    e "Aqui, diante a todos os deuses: EU A AMALDIÇOO!"
    e "Que os caminhos que você percorre sejam amaldiçoados!"
    e "Que suas roupas sejam rasgadas e seus adornos apodreçam!"
    e "Que você não encontre abrigo nas cidades, nem descanso nas estradas!"
    e "Que os homens que a desejarem a abandonem!"
    e "Que você seja condenada a vagar sem lar, sem família e sem amigos!"
    #Pausa longa
    "Mas, nesse instante."
    "Do próprio sol, uma voz desce."
    m "Enkidu!"
    m "Por que amaldiçoas Shamhat?"
    m "Não foi ela quem te deu o pão que alimenta os homens?"
    m "Não foi ela quem te deu o vinho que alegra o coração?"
    m "Não foi ela quem te vestiu com roupas magníficas?"
    m "Não foi ela quem te apresentou Gilgamesh, aquele que agora chora por ti?"
    m "E não foi por causa dela que encontraste um amigo que te amou mais do que qualquer outro homem?"
    #Pausa
    e "Como pude ser tão tolo?"
    e "Shamhat."
    e "Eu me lembro de quando as feras me abandonaram."
    e "Eu achei que tinha perdido tudo."
    e "Mas... Graças a você."
    e "Eu conheci o pão."
    e "Conheci o vinho."
    e "Conheci a amizade."
    e "Conheci o amor."
    e "E conheci Gilgamesh."
    e "Se não fosse por você, eu nunca teria conhecido nada disso."
    e "Que os caminhos que você percorre sejam abençoados."
    e "Que os homens a recebam com alegria."
    e "Que reis e nobres a procurem, e que os poderosos lhe ofereçam presentes."
    e "Que suas palavras sejam ouvidas e seus desejos atendidos."
    e "Que sua casa seja cheia de música, vinho e celebração."
    e "E que você nunca conheça a solidão que agora me acompanha."
    "Naquela noite, Enkidu morreu."
    "Gilgamesh permaneceu ao seu lado."
    "Por um dia inteiro, e por mais um."
    "Até que finalmente compreendeu que seu amigo não voltaria."
    "Então o rei de Uruk chorou."
    scene bg teatro with dissolve
    c "Que melodrama."
    a "Até eu gosto de ser dramático às vezes."
    c "Você... Parece uma cena meio específica."
    c "É sobre algo que você viveu?"
    a "De certo modo."
    a "Mas, no caso, a minha crise não foi por causa da minha própria morte."
    c "O que aconteceu?"
    a "Talvez eu seja tanto Enkidu quanto Gilgamesh na minha própria história."
    c "Isso não significa nada!"
    # Shit eating grin
    a "Eu passei pelo mesmo que Gilgamesh."
    extend " A morte de um amigo próximo. Seguida de um tempo de introspecção."
    c "Meus pêsames."
    c "Mas como que você é Enkidu também se quem morreu foi o seu amigo?"
    a "Não é nada demais."
    a "Eu passei alguns meses só amaldiçoando a ele."
    c "Que horrível."
    a "Dentro da minha cabeça, só."
    a "No mundo real, eu só passei um bom tempo sem nem mencionar o ocorrido."
    c "..."
    a "Mas, em um momento ou outro, tinha que passar."
    a "E, pulando uma boa parte da história,"
    extend " agora eu só sinto gratidão."
    a "E entrego a ele todas as bênçãos que posso. Se é que elas servem de algo."
    a "Perdão o monólogo."
    a "Serviu de algo ouvir minha cena favorita?"
    c "..."
    c "Talvez."
    c "Eu ainda não sei a minha favorita, mas..."
    c "Eu acho que entendi."
    c "Nós contamos essa história do jeito mais desajeitado que dava."
    a "De fato."
    c "E não fizemos muita coisa original."
    extend " Toda essa... Essa coisa meta já foi feita mil vezes antes."
    a "Correto."
    c "E colocamos um monte de detalhes que só nós dois vamos entender de verdade."
    a "Talvez."
    c "Mas talvez alguém ainda entenda, né?"
    a "Alguém vai entender alguma coisa."
    a "Talvez não o que nós pensamos."
    a "Mas isso também tem seu valor."
    c "Eu tive algumas ideias novas."
    c "Podemos voltar do começo?"
    a "É claro."
    scene black with fade
    centered "''Proclamarei ao mundo os feitos de Gilgamesh.''"
    centered "''Eis o homem para quem todas as coisas eram conhecidas;"
    extend " eis o rei que percorreu as nações do mundo."
    extend " Ele era sábio, ele viu coisas misteriosas e conheceu segredos."
    extend " Ele nos trouxe uma história dos dias que antecederam o dilúvio.''"


    return
