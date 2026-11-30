## Interface nova: moldura da cena, caixa de diálogo e caixa de nome.
## No script:  show screen interface   (mostra)
##              hide screen interface   (esconde)
##
## O leitor web desenha essa interface sozinho (os fundos ficam dentro da moldura).
## Esta tela é a versão para o Ren'Py: desenha as três imagens na posição do layout
## (1920x1080). Ela ainda não coloca os fundos dentro da moldura nem muda a fonte
## da fala no Ren'Py. Isso exige mexer no screens.rpy.

screen interface():
    zorder -1
    add "gui/scene_window.png" pos (226, 137) size (1469, 607)
    add "gui/dialogue_box.png" pos (226, 776) size (1469, 304)
    add "gui/name_box.png" pos (300, 713) size (275, 96)
