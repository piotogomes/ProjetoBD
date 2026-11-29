# Projeto BD

# 🌻 Mapa Girassol

Sistema web desenvolvido em **Python** e **Flask** para centralizar, relacionar e acompanhar o desenvolvimento socioemocional, pedagógico e a educação financeira das crianças matriculadas no **Projeto Girassol**.

---

## 📋 Sobre o Projeto

O **Projeto Girassol** é uma instituição onde profissionais e voluntários acompanham o desenvolvimento integral de crianças por meio de aulas e atividades recreativas. 

O **Mapa Girassol** permite que coordenadores, professores e arte-recreadores registrem informações diárias — desde aspectos de saúde e alfabetização até participação, avaliações mútuas e o saldo de **Moedas Girassol** (moeda interna utilizada para ensinar educação financeira aos alunos). A partir desses registros, o sistema oferece consultas analíticas para apoiar a tomada de decisão pedagógica e administrativa.

---

## 🚀 Funcionalidades Principais

O sistema atende aos seguintes requisitos funcionais de consulta e acompanhamento:

* **RF01 – Evolução dos Alunos:** Acompanhamento individual ou em grupo do desenvolvimento socioemocional e pedagógico em períodos específicos, filtrando por métricas de evolução, participação e saldo de moedas (ex.: *listar alunos que evoluíram socialmente nos últimos Y meses e possuem mais de X moedas*).
* **RF02 – Desempenho de Funcionários:** Avaliação de professores e arte-recreadores com base nas notas atribuídas pelos alunos, pela coordenação e na evolução das turmas sob sua responsabilidade.
* **RF03 – Análise de Atividades e Aulas:** Monitoramento do impacto das aulas e atividades recreativas em aspectos específicos, cruzando resultados com os profissionais responsáveis (ex.: *identificar atividades com menor desempenho em determinado aspecto em um período*).
* **RF04 – Educação Financeira (Moedas Girassol):** Rastreamento do ganho e gasto das Moedas Girassol, relacionando o comportamento financeiro dos alunos com as atividades que participam e seus indicadores de desenvolvimento.

---

## 🗂️ Estrutura de Dados (Minimundo)

O banco de dados modela as seguintes entidades e regras de negócio:

* **Alunos:** Nome, CPF, idade, escolaridade, interesses, cuidados especiais (saúde/alergias), endereço e saldo de **Girassóis** (moedas).
* **Responsáveis:** Nome, CPF, endereço e telefones. *(Relacionamento obrigatório: todo aluno possui um ou mais responsáveis, e não há responsável sem aluno vinculado).*
* **Funcionários:** Nome, CPF, endereço, telefones e disponibilidade. Especializam-se em três perfis distintos:
  * **Professores:** Ministram aulas de acordo com suas habilitações e avaliam os alunos ao final de cada aula.
  * **Arte-Recreadores:** Conduzem atividades recreativas conforme suas especialidades, definem a distribuição de Girassóis aos participantes e recebem notas dos alunos ao final das atividades.
  * **Coordenadores:** Papel exclusivo (não atuam como professores ou recreadores). Avaliam o desempenho de professores e recreadores e comunicam eventos positivos ou negativos aos responsáveis.
* **Aulas e Atividades:** Possuem nome, localização e período (horários). Atividades também registra





## Para rodar local
1. Clone o repositório
2. No diretório do projeto: 

```sh
python3 -m venv venv
source ./venv/bin/activate
```
3. Verifique se apareceu (venv) na linha de comando, se sim:
```sh
python3 -m pip install -r ./backend/requirements.txt
python3 ./backend/main.py
```
4. Entre no seu localhost:8000 no browser e pronto. 

(quando quiser sair do venv usa `deactivate` e pra entrar dnv `source ./app/bin/activate`)

## Para conectar com o BD

1. No PgAdmin, se ainda não criou o server: 
> Crie um server novo com o nome ProjetoBD e hostname localhost (usuario: postgres e senha definida quando instalou)
2. Clica com o direito no server e criar Database, coloque o nome de ProjetoBD tbm.
3. Clica com o direito no novo database criado e CREATE Script.
4. Copia tudo do script que ta nesse repositório e da execute script (F5).
