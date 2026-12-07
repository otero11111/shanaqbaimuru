# The script of the game goes in this file.

# Declare characters used by this game. The color argument colorizes the
# name of the character.

define c = Character("Criança", image="crianca")
define a = Character("Adulto", image="adulto")
define q = Character("???")  # "?" não é um nome válido em Ren'Py; use q "fala" para o personagem ???
define s = Character("Shamhat")
define e = Character("Enkidu")
define i = Character("𒀭𒈹")
define m = Character("𒀭𒌓")
define g = Character("Gilgamesh") 
# Retratos do Adulto e da Criança: aparecem em janelas quadradas em cima da caixa de diálogo.
#   show adulto / show crianca        mostra a janela (com a última expressão usada)
#   show adulto happy                 mostra e já troca a expressão
#   c "Texto" with vpunch             a tela treme quando a fala aparece (ou hpunch, para os lados)
#   a "Texto" with pulo               o retrato de quem fala dá um pulinho
#   hide adulto / hide crianca        esconde a janela
#   a happy "fala"                    troca a expressão do Adulto junto com a fala
#   c pensive "fala"                  troca a expressão da Criança junto com a fala
# A expressão continua até ser trocada de novo. A primeira de cada lista é a inicial.
# Na versão web os retratos continuam na tela quando o fundo muda (scene).
# Cor chapada do fundo de cada janela:
define cor_adulto = "#b3262e"
define cor_crianca = "#d9a640"
# Opcional: mostrar só uma parte da imagem na janela, com "x y largura altura" em pixels do arquivo (427x427).
# Ex.: define recorte_adulto = "39 87 201 176". Sem recorte, a janela mostra a imagem inteira.
# Tamanho das imagens na tela (1 = tamanho do arquivo).
define escala_retratos = "0.45"
image adulto neutro = "images/sprites/adulto_neutro.png"
image adulto happy = "images/sprites/adulto_happy.png"
image adulto blink = "images/sprites/adulto_blink.png"
image adulto chock = "images/sprites/adulto_chock.png"
image adulto anger = "images/sprites/adulto_anger.png"
image adulto true = "images/sprites/adulto_true.png"
image crianca neutral = "images/sprites/crianca_neutral.png"
image crianca happy = "images/sprites/crianca_happy.png"
image crianca angry = "images/sprites/crianca_angry.png"
image crianca tired = "images/sprites/crianca_tired.png"
image crianca pensive = "images/sprites/crianca_pensive.png"
image crianca violent = "images/sprites/crianca_violent.png"
image crianca null = "images/sprites/crianca_null.png"
image crianca true = "images/sprites/crianca_true.png"
# Fundos. Transform(size=...) estica as imagens para a tela de 1920x1080 do Ren'Py.
# Sprites em pé (Shamhat e Enkidu): aparecem na cena, presos embaixo.
#   show shamhat happy at right       mostra (at left / at center / at right; sem "at" fica no centro)
#   show shamhat talking              troca a expressão e mantém a posição
#   hide shamhat                      esconde
#   (entre uma fala e um extend, o show/hide acontece só no clique do extend)
# Uma troca de fundo (scene) tira os sprites da tela.
# Tamanho dos sprites na tela (1 = tamanho do arquivo). É o mesmo para todos, então a
# diferença de altura entre os personagens vem dos próprios desenhos.
define escala_sprites = "0.565"
# A foto da Ishtar é cortada nas coxas, então ela sobe (em pixels da tela) para ficar na altura dos outros.
define subir_ishtar = "260"
# O Shamash também é cortado nas coxas, então sobe igual à Ishtar.
define subir_shamash = "360"
image ishtar neutral = "images/sprites/ishtar_neutral.png"
image ishtar serious = "images/sprites/ishtar_serious.png"
image ishtar threatening = "images/sprites/ishtar_threatening.png"
image shamash joyous = "images/sprites/shamash_joyous.png"
image shamash angry = "images/sprites/shamash_angry.png"
image shamash explaining = "images/sprites/shamash_explaining.png"
image shamhat happy = "images/sprites/shamhat_happy.png"
image shamhat talking = "images/sprites/shamhat_talking.png"
image shamhat shocked = "images/sprites/shamhat_shocked.png"
image shamhat tired = "images/sprites/shamhat_tired.png"
# Cansada com um degradê preto de cima até o pescoço (opacidade dobrada: preto total até metade do caminho, transparente no pescoço) (original em sprites/originais)
image shamhat sombra = "images/sprites/shamhat_sombra.png"
# Enkidu muda com o tempo: base (selvagem) -> intermediate_1 -> intermediate_2 -> final.
# Depois de "civilizado" ele só usa o final.
image enkidu base = "images/sprites/enkidu_base.png"
# Silhuetas da escolha de personagens (só a forma preta com contorno branco)
image silhueta_gilgamesh = "images/sprites/gilgamesh_silhueta.png"
image silhueta_enkidu = "images/sprites/enkidu_silhueta.png"
image silhueta_shamhat = "images/sprites/shamhat_silhueta.png"
image silhueta_esposa = "images/sprites/esposa_silhueta.png"
image silhueta_siduri = "images/sprites/siduri_silhueta.png"
image silhueta_atrahasis = "images/sprites/atrahasis_silhueta.png"
# Humbaba: arquivo reduzido a 80% do desenho original (inteiro passava da cena), com as garras no chão
define subir_silhueta_humbaba = "182"
image silhueta_humbaba = "images/sprites/humbaba_silhueta.png"
image enkidu intermediate_1 = "images/sprites/enkidu_intermediate_1.png"
image enkidu intermediate_2 = "images/sprites/enkidu_intermediate_2.png"
image enkidu final = "images/sprites/enkidu_final.png"

# Vídeos da criação do Enkidu: tocam em sequência, em tela inteira (sem a moldura da cena).
# O último vídeo repete até a próxima troca de fundo. Use: scene criacao_enkidu
image criacao_enkidu = Movie(play=["videos/barrinho.mp4", "videos/labomba.mp4"])

# Fundos animados das conversas entre a Criança e o Adulto (sobre a história, não contando).
# Com nome "bg ...", o vídeo fica dentro da moldura da cena, como um fundo normal, e repete.
image bg cinema = Movie(play="videos/bg_cinema.mp4")
image bg jogo = Movie(play="videos/bg_jogo.mp4")
# TV vermelha: a partir do "Hm?" do Adulto, quando a Criança começa a ficar com raiva.
image bg tvermelha = Movie(play="videos/bg_tvermelha.mp4")
# Som de pancada (dramatic thud stinger) em toda fala com vpunch
define som_vpunch = "audio/thud.mp3"
# Para tremer sem o thud numa fala só: c "Texto" with vpunch_mudo (ou hpunch_mudo)
define vpunch_mudo = vpunch
define hpunch_mudo = hpunch
# Rumor com rachadura fraco, em loop, enquanto a TV vermelha estiver na tela
define ambiente_tvermelha = "rumor"
# Olho de Shamash: o vídeo já está a 1/4 da velocidade; toca uma vez e fica parado no último quadro
image bg todeolho = Movie(play="videos/bg_todeolho.mp4", loop=False)
# "Do próprio sol, uma voz desce." só passa depois de 2 segundos do vídeo do olho (nem Skip nem Auto pulam antes)
# (True em vez do número: só passa quando o olho chega ao último quadro)
define travar_todeolho = 2
# Resumo da Criança ("O rei Gilgamesh é um otário..."): um vídeo por fala, de Historia1 a Historia8, repetindo.
image bg historia1 = Movie(play="videos/BG_Historia1.mp4")
image bg historia2 = Movie(play="videos/BG_Historia2.mp4")
image bg historia3 = Movie(play="videos/BG_Historia3.mp4")
image bg historia4 = Movie(play="videos/BG_Historia4.mp4")
image bg historia5 = Movie(play="videos/BG_Historia5.mp4")
image bg historia6 = Movie(play="videos/BG_Historia6.mp4")
image bg historia7 = Movie(play="videos/BG_Historia7.mp4")
image bg historia8 = Movie(play="videos/BG_Historia8.mp4")

# Luta de Enkidu e Gilgamesh (bonecos de massinha): a foto deles se encarando, depois o vídeo da briga
# (sem os 2 últimos segundos do original, com o som original) repetindo até o clique, e então o vídeo do beijo.
# Os vídeos entram com fade (with dissolve). Movie(..., audio="...") toca o som junto com o vídeo.
image bg enkidu_gilgamesh_olhando = Transform("images/bg_enkidu_gilgamesh_olhando.jpg", size=(1920, 1080))
image briga_enkidu_gilgamesh = Movie(play="videos/briga_enkidu_gilgamesh.mp4", audio="audio/briga_enkidu_gilgamesh.mp3")
# O beijo toca uma vez sem poder pular e fica parado no último quadro; a fala da tabuleta entra quando ele acaba.
image beijo_enkidu_gilgamesh = Movie(play="videos/beijo_enkidu_gilgamesh.mp4", loop=False)

image bg morte = Transform("images/bg_morte.jpg", size=(1920, 1080))
image bg teatro = Transform("images/bg_teatro.jpg", size=(1920, 1080))
image bg gilgamesh = Transform("images/bg_gilgamesh.jpg", size=(1920, 1080))
image bg sol = Transform("images/bg_sol.jpg", size=(1920, 1080))
image bg estatica = Transform("images/bg_estatica.jpg", size=(1920, 1080))
image bg sadam_husein = Transform("images/bg_sadam_husein.jpg", size=(1920, 1080))
# Luta contra Humbaba (originais em images/sprites/originais/humbaba_luta_*.png).
# Ajustadas para a moldura da cena, que mostra só a faixa do meio da imagem: na 1 o topo (máscara de Humbaba) desceu para dentro da faixa,
# na 2 e na 3 o rosto foi reduzido a 76% para caber inteiro. A 2 e a 3 têm fundo transparente (aparece o preto) e contorno branco (tools/contorno.py, largura 4).
image bg humbaba_luta_1 = Transform("images/humbaba_luta_1.jpg", size=(1920, 1080))
image bg humbaba_luta_2 = Transform("images/humbaba_luta_2.png", size=(1920, 1080))
image bg humbaba_luta_3 = Transform("images/humbaba_luta_3.png", size=(1920, 1080))
# Maldição de Enkidu (originais em images/sprites/originais/enkidu_maldicao_*.png).
# Ficam por cima do bg sol (show maldicao N; cada uma troca a anterior na hora, sem fade). Fundo transparente e contorno branco
# (tools/contorno.py, largura 4). Reduzidas a 72%, presas na borda direita e descidas 157px, para a cabeça inteira (topo do cabelo
# ao queixo) caber na faixa do meio que a moldura da cena mostra.
image maldicao 1 = Transform("images/enkidu_maldicao_1.png", size=(1920, 1080))
image maldicao 2 = Transform("images/enkidu_maldicao_2.png", size=(1920, 1080))
image maldicao 3 = Transform("images/enkidu_maldicao_3.png", size=(1920, 1080))
image maldicao 4 = Transform("images/enkidu_maldicao_4.png", size=(1920, 1080))
image maldicao 5 = Transform("images/enkidu_maldicao_5.png", size=(1920, 1080))
image maldicao 6 = Transform("images/enkidu_maldicao_6.png", size=(1920, 1080))
image maldicao 7 = Transform("images/enkidu_maldicao_7.png", size=(1920, 1080))
image maldicao 8 = Transform("images/enkidu_maldicao_8.png", size=(1920, 1080))
image maldicao 9 = Transform("images/enkidu_maldicao_9.png", size=(1920, 1080))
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
# Imagens que piscam entre os flashes do Big Boom
image flash_brumadinho = Transform("images/flash_brumadinho.jpg", size=(1920, 1080))
image flash_motherbomb = Transform("images/flash_motherbomb.jpg", size=(1920, 1080))
image flash_nagasaki = Transform("images/flash_nagasaki.jpg", size=(1920, 1080))
image flash_fogueira = Transform("images/flash_fogueira.jpg", size=(1920, 1080))

# The game starts here.

label start:

    scene black

    # Começar com algo como os flocos de neve do começo da ZATO. Fundo preto e alguns detalhes.
    # Folhas brancas caindo na diagonal até o "Partiu numa longa jornada..."
    show screen folhas



    centered "{cps=*0.8}''Proclamarei ao mundo os feitos de Gilgamesh.''{/cps}"
    centered "{cps=*0.8}''Eis o homem para quem todas as coisas eram conhecidas;{/cps}"
    extend "{cps=*0.8} eis o rei que percorreu as nações do mundo.{/cps}"
    extend "{cps=*0.8} Ele era sábio, ele viu coisas misteriosas e conheceu segredos.{/cps}"
    extend "{cps=*0.8} Ele nos trouxe uma história dos dias que antecederam o dilúvio.''{/cps}"
    centered "{cps=*0.8}''Partiu numa longa jornada, cansou-se, exauriu-se em trabalhos e, ao retornar, descansou e gravou na pedra toda a sua história.''{/cps}"
    # Buzina aguda junto com o corte seco do tema; o Geffen entra direto
    play sound buzina
    hide screen folhas
    scene bg cinema with dissolve
    # Só a caixa de texto e a caixa de nome da interface nova. Para tirar: hide screen caixas
    show screen caixas
    # Retratos do Adulto e da Criança. Para tirar: hide adulto / hide crianca
    show adulto
    show crianca
    # Exceção: o tema acaba de repente e o Geffen entra direto (sem crossfade)
    play music "audio/geffen.mp3" fadeout 0 fadein 0 delay 2.0
    c tired "{i}De novo{/i} essa história?" with vpunch
    a happy "Claro."
    c neutral "Por quê?"
    c tired "Você não conhece nada mais novo, não?"
    a blink "Hmm. . . Até conheço, mas. . ."
    c neutral "Mas?"
    a neutro "Tudo o que veio depois é uma cópia barata."
    c null ". . ."
    a happy "Brincadeira."
    a neutro "Ainda tem um motivo para contar essa história."
    c tired "{i}Uuuugh.{/i} E qual seria?"
    a blink "É porque ela não é a mesma que você ouviu."
    c neutral "Claro que é."
    # Um vídeo de fundo por fala no resumo da Criança; volta para o cinema em "Essa é a sua interpretação?"
    scene bg historia1
    c "O rei Gilgamesh é um otário, os deuses criam o homem selvagem Enkidu para o igualar e deter."
    scene bg historia2
    c "Aí Enkidu é civilizado por uma mulher do templo, é levado pra brigar com Gilgamesh. Eles lutam, aí viram melhores amigos."
    scene bg historia3
    play sound "audio/mola.mp3"
    c happy "Talvez namorados."
    scene bg historia4
    c neutral "Aí eles vão matar o guardião da floresta sagrada de Cedros porque sim, depois Gilgamesh irrita a deusa Ishtar. Aí retribuição divina em dobro."
    scene bg historia5
    c "O Touro dos Céus é jogado contra eles, eles matam o touro também porque sim, e aí vem mais retribuição divina."
    scene bg historia6
    c "Enkidu morre, Gilgamesh fica muito triste porque o namorado dele morreu e decide tentar virar imortal."
    scene bg historia7
    c "Uma coisa leva a outra, ele visita o único sobrevivente do dilúvio e tenta passar por alguns testes pra ver se consegue."
    c tired "E aí não consegue."
    scene bg historia8
    c pensive "Aí ele volta pra cidade dele com uma lição de moral. Eu acho."
    scene bg cinema
    a chock "{i}Essa{/i} é a sua interpretação?"
    c happy "É a história que você me contou. A parte mais interessante são as lutas."
    a blink "Ha."
    a neutro "Então é a história de um homem que luta contra coisas que não deveria, é punido pelos deuses e embarca numa missão fútil para fugir da própria mortalidade?"
    c neutral "Algo por aí, sim."
    a "E todo o resto da história? É apenas uma distração?"
    c pensive "Hm?"
    a "O que você me contou agora já é diferente do que eu te contei."
    c "Como assim?"
    a "Você acabou de me contar a história de Gilgamesh."
    c neutral "Sim."
    a blink "Mas não foi exatamente a versão que você ouviu."
    c tired "Lá vem. . ."
    a neutro "Se você não gosta da versão que eu te contei. . ."
    play music "audio/slight_disturbance.mp3"
    a happy "Por que não tentamos contar de novo? Até você gostar da história."
    c null "..."
    extend "................................................................"
    extend "................................................................................................................................................................................................................................................................"
    c tired "Você não vai me deixar dizer não, né?"
    a happy "Que bom que você concordou!" with pulo
    a "Vamos ao começo!"
    # UI do Renpy basica começando.
    a neutro "Primeiro, temos que decidir como contar a história."
    c neutral "Dá pra só falar."
    a blink "Eu tenho certeza que se fizéssemos isso, você ia desistir em cinco minutos."
    c tired "É. Tem isso."
    scene bg podia_teatro with dissolve
    a neutro "Uma peça de teatro?"
    c angry "Não gosto de atores."
    a blink "Mais para 'os atores não gostam de você'."
    scene bg podia_filme with dissolve
    a neutro "Um vídeo?"
    c pensive "Não agora. Quero que o leitor controle o ritmo da história."
    scene bg podia_quadrinho with dissolve
    a "Então um quadrinho?"
    c tired "Nunca mais. Muito cansativo."
    scene bg podia_jogo with dissolve
    a "Um videogame?"
    play sound "audio/mola.mp3"
    c angry "Você tem noção de quanto trabalho dá fazer um videogame do zero?" with vpunch
    scene bg cinema with dissolve
    a blink "Você é exigente demais. . ."
    extend " Temo que não tenha muitas outras opções."
    a happy "Se apenas houvesse alguma mídia que seguisse suas exigências. . ."
    extend " Alguma que fosse óbvia. . ."
    extend " Ou alguma que já estivéssemos usando. . ."
    c null ". . ."
    a "Algum tipo de filho bastardo dos videogames com os quadrinhos. . ."
    c ". . ."
    c tired "Uma visual novel. Tá bom."
    a happy "Perfeito!" with pulo
    #Palmas e a UI aparece inteira aqui.
    a "Agora vamos-"
    a blink "Agora {i}você{/i} vai decidir os detalhes."
    c tired "Eu queria só chegar na história logo."
    a happy "Uma pena. Vamos começar com a interface, sim?"
    c null ". . ."
    #Tela tremendo e interface meio torta aparece
    show screen papel with fade
    c happy "Pronto. Interface feita."
    a neutro "Sugiro que você tome mais cuidado mesmo com as partes chatas."
    c neutral "Pra quê?"
    #Pedaço da interface cai.
    show screen papel_caido with queda
    c null ". . ."
    c tired "Tá bom. Então. . ."
    #Interface 2 aparecendo aos poucos.
    hide screen papel
    hide screen papel_caido
    c pensive "Algo. . ."
    extend " Como. . ."
    # A janela de fundo (moldura da cena) aparece no "Isso?"
    show screen interface
    extend " Isso?"
    a chock "{i}Hoh.{/i}"
    #Interface babilonica sketch começa a aparecer.
    scene bg sadam_husein with dissolve
    a "Interessante. . . Essa cara mais antiga funciona."
    # Shit eating grin
    c violent "Antiga. Ha!"
    # interface babilonica sci fi aparece inteira
    c "Essa interface parece antiga?!"
    a blink "Temo que sim. Já é o terceiro projeto que vejo que faz isso."
    c angry "Para de mentir."
    #Shit eating grin
    c violent "Mesmo se for verdade, dane-se! Esse tá bom!"
    a happy "Concordo."
    scene bg jogo with dissolve
    c happy "Então foi a interface. Agora vamos pros personagens!" with pulo
    a blink "E eu nem precisei pedir."
    #Cara de raiva.
    c angry "Vamos começar decidindo quem cortar."
    c "A versão original tem gente demais."
    a neutro "Uma pena, eu gosto de todos."
    c neutral "Até dos homens-escorpião aleatórios?"
    show adulto blink
    extend ""
    #Shit eating grin.
    c violent "{i}Tá.{/i} Vamos ver. . ."
    #Conforme os personagens aparecem, 1 silhueta de cada aparece.
    # Só as silhuetas citadas em cada fala ficam na tela: as da fala anterior somem.
    show silhueta_gilgamesh at x28
    show silhueta_enkidu at x68
    c neutral "Gilgamesh e Enkidu são necessários."
    hide silhueta_gilgamesh
    hide silhueta_enkidu
    show silhueta_shamhat at center
    a "Podemos manter Shamhat também?"
    c tired "Por quê? É uma personagem tão irrelevante."
    a "Sem ela não tem a minha cena favorita."
    c pensive "Hmmm. . . Tá. Só porque você pediu."
    c neutral "Além dela. . ."
    hide silhueta_shamhat
    show silhueta_humbaba at center
    c happy "Eu quero ter Humbaba na história. Então também vai ficar."
    a chock ". . ."
    c angry "Por que essa cara? É óbvio que precisamos do monstro gigante!"
    a blink "Certamente."
    hide silhueta_humbaba
    show silhueta_atrahasis at x50
    show silhueta_esposa at x35
    show silhueta_siduri at x65
    c neutral "Aí. . . No final, tem Atrahasis, sua esposa e depois Siduri."
    a anger "Utnapishtim, não Atrahasis."
    c angry "A história é minha."
    a "Nomes importam."
    c tired "Tá. Utnapishtim."
    # Esposa e Siduri somem: fica só o Atrahasis
    hide silhueta_esposa
    hide silhueta_siduri
    c neutral "Vou juntar os três em um só."
    a chock ". . ."
    c "Os três servem pra falar com Gilgamesh sobre a imortalidade, então são redundantes."
    c pensive "Então. . ."
    c neutral "Acho que é isso de personagens."
    hide silhueta_atrahasis
    a neutro ". . ."
    a chock "E quanto aos deuses? Nem mesmo Ishtar aparece nessa história?"
    c tired "Tem deuses demais. A maioria aparece, faz alguma coisa pequena e some depois."
    c neutral "Só Ishtar é relevante de verdade. Os outros nem precisam de nome."
    a neutro "Pois bem. Os outros deuses vão ser cortados."
    #Ishtar vai ser uma pessoa feita de foto.
    a blink "Me avise se mudar de ideia."
    c neutral "Claro."
    c happy "Vamos começar."
    # Gilgamesh vai aparecendo com 1 rosto diferente a cada frase. Essas frases vão aparecendo no fundo até preencher a coisa inteira, em overlap com os designs.
    # Retratos escondidos durante a abertura
    hide adulto
    hide crianca
    stop music fadeout 1.0
    # Só a caixa de texto, sem a moldura da cena
    hide screen interface
    scene black with fade
    # Os 15 desenhos do Gilgamesh trocam enquanto o texto aparece (tempo dividido em 15 partes iguais)
    show screen designs
    "''Proclamarei ao mundo os feitos de Gilgamesh.''"
    "''Eis o homem para quem todas as coisas eram conhecidas;"
    extend " eis o rei que percorreu as nações do mundo."
    extend " Ele era sábio, ele viu coisas misteriosas e conheceu segredos."
    extend " Ele nos trouxe uma história dos dias que antecederam o dilúvio.''"
    "''Partiu numa longa jornada, cansou-se, exauriu-se em trabalhos e, ao retornar, descansou e gravou na pedra toda a sua história.''"
    hide screen designs
    scene bg gilgamesh with dissolve
    show screen interface
    show adulto
    show crianca
    a happy "E então? Se orgulha do seu Gilgamesh?"
    c happy "Por enquanto sim."
    # O tema some em 3 s depois desta fala; silêncio até Theme of Rael
    stop music fadeout 3.0
    a blink "Eu gostei da versão C.E.O. de Uruk."
    c tired "Quando for sua vez de contar a história você usa ele, então."
    a neutro "Pois bem. Se você mudar de ideia-"
    c tired "É só voltar um pouco. Eu sei."
    #Outra tela.
    #Fade
    #Esse texto aparece em cima
    scene bg uruk_distante with fade
    play music "audio/theme_of_rael.mp3"
    "Arredores de Uruk, 2700 a.C."
    #Aqui começa a cena. Arredores de cidade épico
    "O rei Gilgamesh era sem dúvidas um tirano."
    extend " Todos os homens de Uruk o detestavam por sua ira, ganância e arrogância;"
    extend " e as mulheres pelo seu hábito de-"
    c angry "Não gosto dessa parte. Vamos mudar." with vpunch
    a neutro "Pois bem."
    "O rei Gilgamesh era um tirano."
    "Detestado por seus súditos, mas impossível de se enfrentar, mesmo em sua tirania."
    "Afinal, ele era dois terços deus e um terço homem."
    "E, portanto, inigualado abaixo dos céus."
    "O povo de Uruk clamou aos deuses, na busca de algo que pudesse impedi-lo."
    "E assim, Gilgamesh não estava mais inigualado."
    #  Ilustrações de Enkidu modo kaiju na selvagem
    #Floresta modo eden
    scene criacao_enkidu with dissolve
    "Aruru, a deusa de criação, mergulhou as mãos na água e pegou um pedaço de barro."
    scene bg barro_enkidu with dissolve
    "Quando ele foi largado na floresta, lá nasceu Enkidu."
    show enkidu base at center
    c happy "E agora os moradores de Uruk tinham {i}dois{/i} semideuses irritadiços para lidar."
    ". . ."
    scene bg floresta_enkidu with dissolve
    show enkidu base at center
    "Enkidu vivia entre as feras, comia grama nas colinas junto das gazelas e rondava os poços de água como os animais da floresta."
    "Junto com os rebanhos de animais de caça, ele se alegrava com a água."
    #CG do kaiju alegre no meio dos bichinhos.
    scene bg floresta with dissolve
    show enkidu base at center
    "Mas um dia, ele se viu frente a frente a uma criatura que nunca tinha visto antes."
    c pensive "Enkidu é definido pela mudança. Então sua aparência estar em constante transição é uma boa ideia."
    a neutro "Mas para Shamhat. O que você pensa?"
    play sound "audio/mola.mp3"
    c happy "Por que não cabelo preto e um piercing de septo?" with pulo
    #Shit eating grin.
    a anger ". . ."
    c "Ou olhos cansados e sobrancelhas tingidas."
    a ". . ."
    c "Ou uma fran-"
    a anger "Eu entendi a piada na primeira vez."
    a "A sua capacidade de me irritar deve ser estudada."
    c null "Tá bom. Tá bom."
    # O Enkidu desliza para a direita; a Shamhat (assustada) entra à esquerda só no "assim!"
    show enkidu base at right
    c neutral "Eu rabisquei um pouco e ficou. . ."
    show shamhat shocked at left
    extend " assim!" with pulo
    a chock "De onde vem essa ideia?"
    c tired "Eu não quero gastar tempo pensando numa personagem que nem briga."
    c neutral "Então eu fiz a primeira coisa que veio na minha mente e ficou assim."
    c angry "Alguma objeção?"
    a neutro "Claro que não. Essa história é-"
    c happy "Essa história é minha. 'Pois bem.'"
    show shamhat happy
    "Enkidu se via frente a frente com uma criatura desconhecida."
    "Uma mulher."
    # O olhar deles se cruza. Aquela coisa de duas pngs pra isso.
    "Então Enkidu encontra Shamhat."
    show shamhat happy
    "E os dois passam juntos seis dias e sete noites."
    show shamhat talking
    show enkidu intermediate_1
    "Shamhat o ensinou a comer do pão e beber do vinho."
    show enkidu intermediate_2
    "O ensinou a ler e escrever a língua dos homens."
    #Enkidu vai se transformando em algo mais humanoide.
    extend " O ensinou a se vestir como eles."
    scene bg uruk_labirinto with dissolve
    # Daqui em diante o Enkidu já está "civilizado": só o sprite final.
    show enkidu final at right
    show shamhat talking at left
    "Ela lhe falou sobre uma cidade de muralhas imensas."
    "Falou sobre um rei que não conhecia limites."
    "Falou sobre homens que viviam sob suas ordens."
    c neutral "E aí Enkidu decide ir até Uruk. . ."
    a chock "Hm?"
    c neutral "Para enfrentar Gilgamesh."
    a neutro "Antes disso."
    scene bg floresta with dissolve
    show enkidu final at center
    c pensive "Antes disso. . . Ele tenta voltar a caminhar com as feras."
    "Mas as feras se afastavam com medo."
    "Ele tentava voltar a correr, mas suas pernas já não tinham a agilidade de antes."
    scene bg uruk_rua with dissolve
    show enkidu final at center
    c neutral "E aí ele vai pra Uruk."
    #Montagem épica briga foda. Talvez só 2 bonecos de massinha dando porrada um no outro.
    scene bg enkidu_gilgamesh_olhando with dissolve
    pause
    window hide
    scene briga_enkidu_gilgamesh with dissolve
    pause
    scene beijo_enkidu_gilgamesh with dissolve
    # pause logo depois do vídeo: espera o beijo acabar e a fala entra sozinha
    pause
    a happy "Uma pena que a tabuleta se perdeu. Mas você conseguiu capturar bem o momento."
    c happy "É claro."
    scene bg gilgamesh_enkidu with dissolve
    "Eles lutaram por sete dias e sete noites."
    #Os dois exaustos no chão. Talvez bonecos de massinha épicos.
    #Fazer eles se beijarem depois tbm.
    "E no final, Gilgamesh abraça o homem selvagem, feliz por ter encontrado seu igual."
    "E um amigo que iria o acompanhar até o fim de sua vida."
    #Sequencia de cenas épicas só mostradas em CG rapidão fodase.
    # Luta contra Humbaba: 1 = os dois encarando Humbaba, 2 = o rosto implorando, 3 = o rosto com sangue
    scene bg humbaba_luta_1 with dissolve
    "Eles derrubam o guardião da Floresta de Cedros."
    scene bg humbaba_luta_2 with dissolve
    "E mesmo após a besta Humbaba implorar. . ."
    # A 3 entra sem dissolve, junto com o golpe: som da lâmina + tremor (vpunch_mudo: sem o thud)
    scene bg humbaba_luta_3
    play sound "audio/blade_piercing_body.mp3"
    "Eles o finalizam." with vpunch_mudo
    a neutro "Eu imaginava que você iria dar mais espaço para Humbaba."
    c tired "Mudei de ideia. E a história já está ficando longa."
    scene bg floresta2 with dissolve
    # Retratos escondidos na cena de Ishtar
    hide adulto
    hide crianca
    # Floresta de Cedros, Humbaba, Ishtar (Pessoa de verdade) esticando a mão pra Gilgamesh
    "E a morte de uma besta divina é o bastante para atrair a atenção dos deuses."
    play music "audio/limits_of_darkness.mp3"
    show ishtar neutral at center
    "Em particular, da pior deusa que poderia aparecer."
    #Ishtar modo foda. Sprite dela é 1 foto de gente de verdade.
    show ishtar serious
    i "Oh, Gilgamesh, rei e conquistador do brilho terrível,"
    extend " touro selvagem que pilha a montanha, que atravessa o mar,"
    extend " louvado seja;"
    "Mas, infelizmente, o homem em sua frente era sábio, viu coisas misteriosas e conhecia segredos."
    show ishtar neutral
    g "Sinto muito, mas terei de te rejeitar."
    g "Se eu lhe aceitar, acabarei como Dumuzi, teu amante da juventude, condenado a chorar ano após ano."
    g "Ou como o pássaro Allallu, cuja asa quebraste, deixando-o na floresta para lamentar eternamente."
    g "Ou como o poderoso leão, que. . .{nw}"
    #Uma pausa aqui
    # Depois da fala inteira, a tela escurece por 1,2 s e o preto some sozinho.
    show screen escuro
    pause 1.2
    hide screen escuro
    g "Ou como Ishullanu, que foi transformado em anão simplesmente por rejeitar teu leito."
    g "Não serei mais um nome entre seus amantes desgraçados."
    "E, como tal, a deusa do amor foi rejeitada pela primeira vez em sua vida."
    i "Entendo."
    i "Essa é sua escolha."
    show ishtar serious
    i "E portanto."
    show ishtar threatening
    # {nw}: o flicker começa sozinho (0,8 s depois do texto aparecer inteiro), sem clique
    i "Você conhecerá a morte.{nw}"
    pause 0.8
    hide ishtar
    stop music fadeout 1.0
    # Flashes do Big Boom (0,2 s cada, 0,05 s de tela vazia entre eles), intercalados: Big Boom > outra > Big Boom > outra...
    # Som de glitch durante o flicker inteiro
    play sound "audio/glitch.mp3"
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    show flash_brumadinho
    pause 0.2
    hide flash_brumadinho
    pause 0.05
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    show flash_motherbomb
    pause 0.2
    hide flash_motherbomb
    pause 0.05
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    show flash_nagasaki
    pause 0.2
    hide flash_nagasaki
    pause 0.05
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    show flash_fogueira
    pause 0.2
    hide flash_fogueira
    pause 0.05
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    # Segunda vez da mesma sequência (o flicker roda duas vezes)
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    show flash_brumadinho
    pause 0.2
    hide flash_brumadinho
    pause 0.05
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    show flash_motherbomb
    pause 0.2
    hide flash_motherbomb
    pause 0.05
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    show flash_nagasaki
    pause 0.2
    hide flash_nagasaki
    pause 0.05
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    show flash_fogueira
    pause 0.2
    hide flash_fogueira
    pause 0.05
    show bigboom
    pause 0.2
    hide bigboom
    pause 0.05
    stop sound fadeout 0.2
    # 3 CGS. Ishtar rindo, Touro dos Céus modo épico, luta épica
    show adulto
    show crianca
    # Rumor grave com rachaduras
    play sound rumor
    c angry "Eu tô começando a ficar com raiva." with vpunch
    # Efeito de tremer e coisas começando a quebrar
    scene bg tvermelha with dissolve
    # Sem a moldura da cena até "...alguém leu e entendeu."
    hide screen interface
    a chock "Hm?"
    play music "audio/seven_days_seven_nights.mp3"
    c angry "Sem 'Hm'."
    extend " Eu estou decidindo tudo isso e contando a história inteira de novo."
    extend " Mas pra quem?"
    c tired "Não acho que ninguém vai se dar o trabalho de ler isso tudo."
    a neutro "Eu acho que pelo menos uma pessoa vai."
    c pensive "Uma pessoa."
    a "Sim. E aí vai ter um propósito em você ter escrito isso."
    c angry "Você fica falando todo filosófico, mas qual que é o ponto?"
    c violent "Todo esse esforço pra {i}uma{/i} pessoa? Que eu nem sei quem é? Que eu nem sei se {i}existe{/i}?" with vpunch
    a neutro "Correto."
    a "Você não pode garantir que vão ler sua história até o fim."
    a "Você não vai saber se o leitor vai entender também. Isso é com ele."
    a "Tudo que você vai saber é que a história existe."
    extend " Te resta acreditar que em algum lugar, alguém leu e entendeu."
    # A tela escurece e o teatro aparece saindo do preto (sem a moldura até "Vamos ter que pular um pouco pra frente.")
    show screen escuro
    pause 1.0
    # Teatro até "Vamos ter que pular um pouco pra frente."
    scene bg teatro
    hide screen escuro
    play music "audio/geffen.mp3"
    c tired "Parece. . . Fútil."
    a blink "Como procurar a imortalidade?"
    extend " Ou visitar o fim do mundo para achar a erva da vida eterna, para perder tudo isso por causa de uma cobra qualquer?"
    c angry "Nem chegamos nessa parte da história ainda!"
    a neutro "Bom. Mesmo se ninguém ler."
    a happy "Você pode contar a história só porque sim."
    c null ". . ."
    c pensive "Porque sim?"
    a "Correto. Porque sim."
    a neutro "Me diga. Qual a sua cena favorita?"
    c null ". . ."
    c pensive "Eu não tenho certeza mais."
    a happy "Que tal eu te contar a minha, então?"
    a neutro "Talvez te sirva de algo."
    c neutral "Tá. Pode ser."
    a blink "Vamos ter que pular um pouco pra frente."
    #Enkidu moribundo.
    # A tela escurece e a moldura volta junto com a cena, saindo do preto.
    show screen escuro
    pause 1.0
    # Retratos escondidos na morte de Enkidu
    hide adulto
    hide crianca
    show screen interface
    # Maldição: 9 imagens do rosto de Enkidu, que vai sendo tomado pela sombra por cima do sol (sem os sprites de Enkidu e Shamhat)
    scene bg sol
    show maldicao 1
    hide screen escuro
    play music "audio/saikai.mp3"
    e "Mulher."
    "Seu corpo, antes capaz de enfrentar os animais mais poderosos da terra, agora mal conseguia se mover."
    show maldicao 2
    e "Foi você."
    show maldicao 3
    e "{i}Foi tudo você!!{/i}"
    e "Antes de você eu era livre."
    e "Eu corria com as gazelas. Eu bebia das fontes. Eu dormia sob as estrelas."
    show maldicao 4
    e "Então você apareceu."
    e "Você me trouxe até aqui."
    extend " Você me mostrou a terra dos homens. Suas cidades. Seus reis."
    e "Você me ensinou a comer o pão deles. A beber o vinho deles. Falar a língua deles."
    e "Você me mostrou Uruk. Você me mostrou Gilgamesh."
    show maldicao 5
    e "E agora. . . Agora, olhe só para mim! Meu corpo outrora formidável sofre para levantar um músculo!"
    show maldicao 6
    e "Aqui, diante a todos os deuses: EU A AMALDIÇOO!" with vpunch
    show maldicao 7
    e "Que os caminhos que você percorre sejam amaldiçoados!"
    e "Que suas roupas sejam rasgadas e seus adornos apodreçam!"
    show maldicao 8
    e "Que você não encontre abrigo nas cidades, nem descanso nas estradas!"
    e "Que os homens que a desejarem a abandonem!"
    show maldicao 9
    e "Que você seja condenada a vagar sem lar, sem família e sem ninguém ao seu lado!"
    #Pausa longa
    "Mas, nesse instante."
    # Estrondo grave longo (~10 s)
    play sound estrondo
    # Shamash aparece: o olho vira o fundo
    scene bg todeolho with dissolve
    "Do próprio sol, uma voz desce."
    # Depois do olho, o Shamash é o único sprite na tela
    show shamash angry at center
    m "Enkidu!"
    m "Por que amaldiçoas Shamhat?"
    # A partir do "pão", o sprite troca a cada fala
    show shamash explaining
    m "Não foi ela quem te deu o pão que alimenta os homens?"
    show shamash joyous
    m "Não foi ela quem te deu o vinho que alegra o coração?"
    show shamash angry
    m "Não foi ela quem te vestiu com roupas magníficas?"
    show shamash explaining
    m "Não foi ela quem te apresentou Gilgamesh, aquele que agora chora por ti?"
    show shamash joyous
    m "E não foi por causa dela que encontraste um amigo que te amou mais do que qualquer outro homem?"
    #Pausa
    # Shamash some (o olho continua parado no fundo)
    hide shamash
    # Só a Shamhat volta (sem o Enkidu), com duas reações: cansada com sombra aqui e cansada normal na bênção
    show shamhat sombra at center
    e ". . ."
    e "Como. . ."
    e "Como pude ser tão tolo?"
    e "Shamhat."
    e "Eu me lembro de quando as feras me abandonaram."
    e "Eu achei que tinha perdido tudo."
    e "Mas. . . Graças a ti."
    e "Eu conheci o pão."
    e "Conheci o vinho."
    e "Conheci a amizade."
    e "Conheci o amor."
    e "E conheci Gilgamesh."
    e "Se não fosse por você, eu nunca teria conhecido nada disso."
    show shamhat tired
    e "Que os caminhos que você percorre sejam abençoados."
    e "Que os homens a recebam com alegria."
    e "Que reis e nobres a procurem, e que os poderosos lhe ofereçam presentes."
    e "Que suas palavras sejam ouvidas e seus desejos atendidos."
    e "Que sua casa seja cheia de música, vinho e celebração."
    e "E que você nunca conheça a solidão que agora me acompanha."
    hide shamhat
    # Gongo distante, três batidas
    play sound gongo
    "Naquela noite, Enkidu morreu."
    "Gilgamesh permaneceu ao seu lado."
    "Por um dia inteiro, e por mais um."
    "Até que finalmente compreendeu que seu amigo não voltaria."
    "Então o rei de Uruk chorou."
    scene bg jogo with dissolve
    show adulto
    show crianca
    # Último diálogo da Criança e do Adulto
    play music "audio/lingering_ice.mp3"
    c tired "Que melodrama."
    a happy "Até eu gosto de ser dramático às vezes."
    c pensive "Você. . . Parece uma cena meio específica."
    c neutral "É sobre algo que você viveu?"
    a neutro "De certo modo."
    a "Mas, no caso, a minha crise não foi por causa da minha própria morte."
    c pensive "O que aconteceu?"
    a blink "Talvez eu seja tanto Enkidu quanto Gilgamesh na minha própria história."
    c angry "Isso não significa nada!"
    # Shit eating grin
    # Adulto falando da amiga morta
    scene bg morte with dissolve
    # Chuva fina atrás da moldura e da caixa de texto, até voltar para o bg jogo
    show screen chuva
    a true "Eu passei pelo mesmo que Gilgamesh."
    extend " A morte de uma amiga próxima. Seguida de um tempo de introspecção."
    c pensive "Meus pêsames."
    c neutral "Mas como que você é Enkidu também se quem morreu foi a sua amiga?"
    a "Não é nada demais."
    a "Eu passei alguns meses só amaldiçoando a ela."
    c "Que horrível."
    a "Dentro da minha cabeça, só."
    a "No mundo real, eu só passei um bom tempo sem nem mencionar o ocorrido."
    c null ". . ."
    a "Mas, em um momento ou outro, tinha que passar."
    a "E, pulando uma boa parte da história,"
    extend " agora eu só sinto gratidão."
    a "E entrego a ela todas as bênçãos que posso. Se é que elas servem de algo."
    hide screen chuva
    scene bg jogo with dissolve
    a blink "Bom."
    a blink "Perdão o monólogo."
    a neutro "Serviu de algo ouvir minha cena favorita?"
    c null ". . ."
    c pensive "Talvez."
    c "Eu ainda não sei a minha favorita, mas. . ."
    c true "Eu acho que entendi."
    c neutral "Nós contamos essa história do jeito mais desajeitado que dava."
    a neutro "De fato."
    c pensive "E não fizemos muita coisa original."
    extend " Toda essa. . . Essa coisa meta já foi feita mil vezes antes."
    a blink "Correto."
    c neutral "E colocamos um monte de detalhes que só nós dois vamos entender de verdade."
    a neutro "Talvez."
    c true "Mas talvez alguém ainda entenda, né?"
    a happy "Alguém vai entender alguma coisa."
    a neutro "Talvez não o que nós pensamos."
    a happy "Mas isso também tem seu valor."
    c happy "Eu tive algumas ideias novas." with pulo
    c "Podemos voltar do começo?"
    a happy "É claro."
    hide adulto
    hide crianca
    stop music fadeout 1.0
    # Só o texto no fundo preto, como no começo
    hide screen interface
    hide screen caixas
    scene black with fade
    # Folhas brancas caindo de novo, como no começo
    show screen folhas
    centered "{cps=*0.8}''Proclamarei ao mundo os feitos de Gilgamesh.''{/cps}"
    centered "{cps=*0.8}''Eis o homem para quem todas as coisas eram conhecidas;{/cps}"
    extend "{cps=*0.8} eis o rei que percorreu as nações do mundo.{/cps}"
    extend "{cps=*0.8} Ele era sábio, ele viu coisas misteriosas e conheceu segredos.{/cps}"
    extend "{cps=*0.8} Ele nos trouxe uma história dos dias que antecederam o dilúvio.''{/cps}"
    centered "{cps=*0.8}''Partiu numa longa jornada, cansou-se, exauriu-se em trabalhos e, ao retornar, descansou e gravou na pedra toda a sua história.''{/cps}"
    hide screen folhas


    return
