[English](README.md) | [🇧🇷 Português (Brasil)](README.pt-BR.md)

![Natália · BR → Shanghai](signal.svg)

# Pomodoro · Programas de estudo em Python

Teste uma mudança de estado com um relógio simulado.

Iniciante · Python 3.10+ para o exercício.

**[Faça o exercício e confira a solução comentada](exercise.pt-BR.md)**

O cronômetro funciona localmente em português brasileiro, inglês americano, francês e chinês simplificado. Escolha o idioma na interface. Quando há armazenamento disponível, a sessão fica no dispositivo.

## Escolha uma versão

No GitHub, use **Download raw file** se o arquivo não baixar automaticamente.

- Windows, macOS e Linux · Extraia o [ZIP offline](downloads/Pomodoro-Desktop.zip) ou a [edição em chinês](downloads/Pomodoro-Windows-ZH.zip) e abra `Pomodoro.html`.
- Python · Extraia o [pacote](downloads/Pomodoro-Python.zip) e execute `run_pomodoro.py` com Python 3.10+ e Tkinter.
- Android 8+ · [APK assinado](downloads/Pomodoro-Android.apk).
- [iPhone e iPad](ios/Pomodoro.xcodeproj) · [Miniprograma do WeChat](wechat/).

## Como estudar

Defina uma meta pequena, como resolver três problemas. Faça quatro blocos de 25 minutos. As três primeiras pausas duram cinco minutos e a última dura quinze. A transição é automática. Pausar congela a contagem. Reiniciar restaura a duração da etapa sem mudar o número de ciclos nem o estado de pausa. Após a pausa longa, consulte o relatório e decida se continua.

Ao reabrir o aplicativo, o relógio calcula a etapa atual. Mantenha a tela visível para ouvir ou sentir os alertas, pois o celular pode suspender o aplicativo em segundo plano.

## De onde veio a técnica?

[Francesco Cirillo](https://www.pomodorotechnique.com/what-is-the-pomodoro-technique/) começou com um relógio de cozinha em forma de tomate nos anos 1980. A técnica também trata de planejamento e interrupções. Aqui implementamos a contagem e o relatório.

A meta-análise de 2022 encontrou benefícios modestos para disposição e fadiga, com desempenho geral inconclusivo. [Biwer e colegas](https://doi.org/10.1111/bjep.12593) observaram benefícios de humor e eficiência em 2023. Em 2025, 94 estudantes tiveram produtividade, conclusão de tarefas e fluxo semelhantes com diferentes ritmos. O estudo de 2026 incluiu atividades guiadas pelo professor. Evite atribuir os resultados apenas ao cronômetro.

Para trabalhar a memória, tente resolver um problema sem consultar as notas em outro dia e depois confira. Veja [Cepeda e colegas](https://escholarship.org/uc/item/3rr6q10c) e as leituras abaixo.

| Idioma | Artigos e pesquisas |
| --- | --- |
| English | [Self-regulated, Pomodoro, and Flowtime breaks (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12292963/) · [Guided Pomodoro in University STEM (2026)](https://www.tandfonline.com/doi/full/10.1080/0020739X.2026.2719550) · [Microbreaks meta-analysis (2022)](https://doi.org/10.1371/journal.pone.0272460) |
| Português (Brasil) | [Estratégias de aprendizado que funcionam: prática de estudo espaçado](https://periodicos.saude.sp.gov.br/bis/article/view/39874) · [Uma intervenção nos hábitos de estudo de estudantes universitários ingressantes (2025)](https://www.periodicos.ufrn.br/educacaoemquestao/article/view/41470) |
| Français (France) | [Conception et évaluation d’un système interactif soutenant les effets test et d’espacement (2025)](https://publications.ut-capitole.fr/id/eprint/51238/) · [Pourquoi apprend-on mieux quand les répétitions sont espacées ?](https://lead.ube.fr/wp-content/uploads/2023/09/000342-pourquoi-apprend-on-mieux-quand-les-repetitions-sont-espacees-une-evaluation-des-reponses-contemporaines.pdf) |
| 简体中文 | [间隔学习研究综述（2024）](https://doi.org/10.12677/ASS.2024.133217) · [间隔重复学习规划研究（2025）](https://journal.ecust.edu.cn/cn/article/pdf/preview/10.14135/j.cnki.1006-3080.20240617001.pdf) · [工间微休息的双刃剑效应及其调节机制（2026，工作场景）](https://opaj.napstic.cn/periodicalArticle/0120260101971947) |

### Vídeos

- Socratica, em inglês. [How to Use the Pomodoro Technique](https://www.youtube.com/watch?v=TxdLBxNMbtw)
- Socratica, em inglês. [How to Study for a Test](https://www.youtube.com/watch?v=Q4uwEx9kGMY)
- Topbook no Bilibili, em chinês simplificado. [6 分钟重新认识番茄工作法](https://www.bilibili.com/video/BV1eT4y157M8/)


## Desenvolvimento

### Python

Abra `desktop` no PyCharm ou execute na raiz do repositório.

```sh
python3 desktop/run_pomodoro.py
```

Teste com `python3 -m tkinter`. No Debian/Ubuntu, instale `python3-tk` se necessário. Para instalar como pacote, use `python3 -m pip install ./desktop` e inicie com `study-pomodoro` ou `python3 -m pomodoro`. Compare [regras de tempo](desktop/pomodoro/timer.py), [janela e estado](desktop/pomodoro/ui.py), [traduções](desktop/pomodoro/strings.json) e [lógica web](web/core.js).

### Navegador

```sh
python3 web/package.py build/web --lang pt-BR
```

Abra `build/web/Pomodoro.html`. Mantenha os dois HTML juntos para consultar o guia offline. Também é possível usar en-US, fr-FR ou zh-CN.

### Android

Em macOS ou Linux, ajuste os caminhos do JDK, da plataforma 34 do Android SDK e do Build-Tools 34. O script usa Python 3 e cria uma chave de desenvolvimento se necessário. Guarde-a em sigilo para assinar atualizações. Uma chave diferente muda a identidade de assinatura em relação ao APK distribuído.

```sh
export JAVA_HOME=/path/to/jdk
bash android/build.sh \
  /path/to/android-sdk/build-tools/34.0.0 \
  /path/to/android-sdk/platforms/android-34/android.jar \
  "$PWD/Pomodoro-Android.apk"
```

### iPhone e iPad

No Xcode para Mac, abra `ios/Pomodoro.xcodeproj`, escolha Pomodoro e um simulador com iOS 16.4+. Em dispositivo físico, defina equipe de assinatura e identificador próprio. Após editar a interface, execute `python3 web/package.py ios/Assets`.

### WeChat

Importe `wechat` no [WeChat Developer Tools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) com AppID de teste para visualizar localmente ou próprio para vincular à conta. Após mudar regras ou traduções, rode `python3 wechat/sync.py`.

### Testes na raiz

```sh
PYTHONPATH=desktop python3 -m unittest discover -s tests
node --test tests/timer.test.js
```

## Como contribuir

Abra um pull request com as duas versões, a fonte original e um caso de teste. Retire dados pessoais dos exemplos.

[A seguir · ai-foundations](https://github.com/NataliaDeLimaBatista/ai-foundations/blob/main/README.pt-BR.md)
