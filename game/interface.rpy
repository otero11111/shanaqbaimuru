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
    add "gui/scene_window.png" pos (40, 101) size (1840, 607)
    add "gui/dialogue_box.png" pos (40, 740) size (1840, 304)
    add Solid("#dddddd") pos (40, 1042) size (1840, 2)
    add "gui/name_box.png" pos (134, 677) size (275, 96)
