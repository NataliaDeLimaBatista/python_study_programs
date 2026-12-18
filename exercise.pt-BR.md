[English](exercise.md) | [🇧🇷 Português (Brasil)](exercise.pt-BR.md)

# Como testar 25 minutos em um segundo?

O cronômetro recebe o horário como argumento. Isso permite avançar o tempo no teste sem abrir uma janela nem esperar o intervalo passar.

Na raiz do projeto, com Python 3.10 ou superior, entre em `desktop` e abra o interpretador com `python3`. Experimente prever o resultado antes de executar.

```python
from pomodoro.timer import Timer, STAGES

timer = Timer()
timer.toggle(0)
timer.advance(26 * 60)
print(STAGES[timer.step], timer.time_left(26 * 60))
```

A saída é `('short', 5) 240`. O primeiro foco terminou no minuto 25. Ao consultar o relógio um minuto depois, já passou um minuto da pausa de cinco minutos. Restam 240 segundos.

**Desafio** — No mesmo exemplo, avance até o minuto 31. Qual etapa está ativa?

```python
timer.advance(31 * 60)
assert STAGES[timer.step] == ("focus", 25)
assert timer.time_left(31 * 60) == 24 * 60
```

A pausa terminou no minuto 30. O método soma a duração da próxima etapa ao prazo anterior. Se reiniciasse a contagem a partir de cada consulta, uma atualização atrasada prolongaria a sessão.

[Leia o código](desktop/pomodoro/timer.py) · [Veja os testes](tests/test_timer.py) · [Baixe o aplicativo](README.pt-BR.md)


[Início](README.pt-BR.md)
