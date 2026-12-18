[English](README.md) | [🇧🇷 Português (Brasil)](README.pt-BR.md)

![Natália · BR → Shanghai](signal.svg)

# Python Study Programs

Test a state transition with a simulated clock.

Beginner · Python 3.10+ for the exercise.

**[Try the exercise and check the worked answer](exercise.md)**


A Pomodoro timer for studying in US English, Brazilian Portuguese, French (France), and Simplified Chinese. Pick a language in the app. The timer runs locally, and saves your current session on the device when storage is available.

## Get the timer

| Platform | Download or open |
| --- | --- |
| Windows, macOS, Linux | [Offline desktop ZIP](downloads/Pomodoro-Desktop.zip). Extract it and open `Pomodoro.html` in your browser. |
| Windows, macOS, Linux, Chinese by default | [Chinese desktop ZIP](downloads/Pomodoro-Windows-ZH.zip). Extract it and open `Pomodoro.html`. The included guide is in Simplified Chinese by default. |
| Python and PyCharm | [Python source package](downloads/Pomodoro-Python.zip). Extract it and run `run_pomodoro.py` with Python 3.10 or newer and Tkinter. |
| Android 8.0 or newer | [Signed APK](downloads/Pomodoro-Android.apk) or [build from source](#android-build). |
| iPhone and iPad | [iOS Xcode project](ios/Pomodoro.xcodeproj) and [build instructions](#iphone-and-ipad). |
| WeChat | [Mini Program source](wechat/) and [preview instructions](#wechat-mini-program). |

On GitHub, open the linked download and use **Download raw file** if the download does not start. The mobile projects are distributed through this repository. The APK installs directly on Android, the iOS project runs through Xcode, and the Mini Program opens in WeChat Developer Tools.

## How to use it

1. Pick a small goal, such as solving three practice problems or writing an outline from memory.
2. Start a 25-minute focus block. Take a 5-minute break after each of the first three focus blocks and a 15-minute break after the fourth. The timer changes stages automatically.
3. Use **Pause** to stop the countdown temporarily. **Restart** restores the full time for the current focus block or break and keeps your cycle count. A running timer keeps running from the full duration. A paused timer stays paused.
4. After the long break, check your report and choose whether to start another cycle or end the session.

The timer catches up to the current stage when reopened. Keep it visible for sound or vibration at stage changes. Mobile operating systems can suspend timers and suppress alerts while an app is in the background or the screen is locked.

## Where the Pomodoro Technique came from

Francesco Cirillo began developing the Pomodoro Technique as a university student in the 1980s. He practiced focusing with a tomato-shaped kitchen timer. The Italian word for tomato, *pomodoro*, gave the method its name. Cirillo went on to add ways to plan tasks, handle interruptions, and review how time was spent. This project implements the timer and cycle report. [Cirillo’s official history](https://www.pomodorotechnique.com/what-is-the-pomodoro-technique/)

## Why study with breaks?

Short breaks give you time to recover from a demanding task. A 2022 meta-analysis found small improvements in vigor and fatigue after microbreaks and inconclusive effects on overall performance. Try starting with a regular rhythm and pay attention to how you feel and what you finish. [Albulescu et al., PLOS ONE (2022)](https://doi.org/10.1371/journal.pone.0272460)

Research on timed study breaks is mixed. A 2023 study found some benefits for mood and efficiency with scheduled breaks. A 2025 study of 94 university students found similar overall productivity, task completion, and flow across Pomodoro, Flowtime, and self-directed breaks. A 2026 classroom study reported better outcomes with guided activities between instructional segments. That format included instructor-led activities, so its results apply to a different way of using breaks. [Biwer et al. (2023)](https://doi.org/10.1111/bjep.12593) · [Smits et al. (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12292963/) · [Guided Pomodoro in University STEM (2026)](https://www.tandfonline.com/doi/full/10.1080/0020739X.2026.2719550)

For remembering material, schedule a second visit to the same topic on another day. Close your notes and try to recall what you learned or solve a practice problem before checking the answer. Research on distributed practice supports spacing reviews over time. Use short breaks within today’s session to manage fatigue, then plan later reviews for long-term recall. [Cepeda et al., Psychological Bulletin (2006)](https://escholarship.org/uc/item/3rr6q10c) · [Ollivier Denis, Université Toulouse Capitole (2025)](https://publications.ut-capitole.fr/id/eprint/51238/)

### Read in your language

| Language | Articles and research |
| --- | --- |
| English | [Self-regulated, Pomodoro, and Flowtime breaks (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12292963/) · [Guided Pomodoro in University STEM (2026)](https://www.tandfonline.com/doi/full/10.1080/0020739X.2026.2719550) · [Microbreaks meta-analysis (2022)](https://doi.org/10.1371/journal.pone.0272460) |
| Português (Brasil) | [Estratégias de aprendizado que funcionam: prática de estudo espaçado](https://periodicos.saude.sp.gov.br/bis/article/view/39874) · [Uma intervenção nos hábitos de estudo de estudantes universitários ingressantes (2025)](https://www.periodicos.ufrn.br/educacaoemquestao/article/view/41470) |
| Français (France) | [Conception et évaluation d’un système interactif soutenant les effets test et d’espacement (2025)](https://publications.ut-capitole.fr/id/eprint/51238/) · [Pourquoi apprend-on mieux quand les répétitions sont espacées ?](https://lead.ube.fr/wp-content/uploads/2023/09/000342-pourquoi-apprend-on-mieux-quand-les-repetitions-sont-espacees-une-evaluation-des-reponses-contemporaines.pdf) |
| 简体中文 | [间隔学习研究综述（2024）](https://doi.org/10.12677/ASS.2024.133217) · [间隔重复学习规划研究（2025）](https://journal.ecust.edu.cn/cn/article/pdf/preview/10.14135/j.cnki.1006-3080.20240617001.pdf) · [工间微休息的双刃剑效应及其调节机制（2026，工作场景）](https://opaj.napstic.cn/periodicalArticle/0120260101971947) |

### Watch

- Socratica, English. [How to Use the Pomodoro Technique](https://www.youtube.com/watch?v=TxdLBxNMbtw)
- Socratica, English. [How to Study for a Test](https://www.youtube.com/watch?v=Q4uwEx9kGMY)
- Topbook on Bilibili, Simplified Chinese. [6 分钟重新认识番茄工作法](https://www.bilibili.com/video/BV1eT4y157M8/)

## Run or build from source

### Python desktop app

Open `desktop` as a project in PyCharm, select a Python 3.10+ interpreter, and run `run_pomodoro.py`. From the repository root, the equivalent command is:

```sh
python3 desktop/run_pomodoro.py
```

If your Linux Python distribution ships Tkinter separately, install its Tk package (for example, `python3-tk` on Debian/Ubuntu). You can check the interpreter with `python3 -m tkinter`. For a package install, run `python3 -m pip install ./desktop`, then launch `study-pomodoro` or `python3 -m pomodoro`.

The commented Python code in [timer.py](desktop/pomodoro/timer.py) handles elapsed time and stage changes. [ui.py](desktop/pomodoro/ui.py) handles the window and local state. The translation file is [strings.json](desktop/pomodoro/strings.json).

### Browser version

```sh
python3 web/package.py build/web --lang en-US
```

Open `build/web/Pomodoro.html`. Use `pt-BR`, `fr-FR`, or `zh-CN` to set a different first-launch language. Both generated HTML files are self-contained, and belong in the same folder so the guide link works offline.

### Android build

Use a JDK, Python 3, Android SDK Platform 34 and Build-Tools 34, and the command-line tools included in the build script. Run on a Mac or Linux shell with the SDK and JDK paths adjusted for your installation.

```sh
export JAVA_HOME=/path/to/jdk
bash android/build.sh \
  /path/to/android-sdk/build-tools/34.0.0 \
  /path/to/android-sdk/platforms/android-34/android.jar \
  "$PWD/Pomodoro-Android.apk"
```

The build creates a local development signing key if needed. Keep that key private and reuse it for updates to apps signed with it. A self-built APK uses your signing key, so Android treats it as a different signer from the APK in this repository.

### iPhone and iPad

Open `ios/Pomodoro.xcodeproj` in Xcode on a Mac, select the **Pomodoro** target and an iPhone or iPad simulator, then run. For a physical device, set a signing team and your own bundle identifier. The project targets iOS 16.4 or later. The built-in web assets are included. After editing the shared web UI, regenerate them with `python3 web/package.py ios/Assets`.

### WeChat Mini Program

Install [WeChat Developer Tools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html). Import the `wechat` directory as a Mini Program and choose the test AppID option for a local preview. Use your own Mini Program AppID for account-linked previews. After editing shared timer rules or translations, run `python3 wechat/sync.py` before opening the project again.

### Tests

From the repository root:

```sh
PYTHONPATH=desktop python3 -m unittest discover -s tests
node --test tests/timer.test.js
```


## Contribute

Open a pull request with both languages, the original source and a test case. Remove personal data from examples.

[Next · ai-foundations](https://github.com/NataliaDeLimaBatista/ai-foundations/blob/main/README.md)
