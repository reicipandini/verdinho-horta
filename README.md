# 🌿 Verdinho — Gestão de Horta & Orçamento 3D

> Um sistema web completo em **PHP e MySQL** para controle financeiro, gestão de materiais e planejamento visual de hortas em **3D** (utilizando Three.js), contando com controle de acesso por níveis (*Editor* e *Visualizador*)! 🚜✨

---

## 🛠️ Tecnologias Utilizadas

![PHP](https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

* **Back-end:** PHP com autenticação segura (`password_hash`) e banco de dados relacional MySQL/MariaDB.
* **Front-end & 3D:** HTML5, CSS3, JavaScript moderno e **Three.js** para renderização interativa da horta em 3D.
* **Relatórios:** Biblioteca **jsPDF** integrada para exportar o orçamento e a planta da horta em PDF.

---

## 💻 O que é `localhost`? *(E o Banco de Dados)*

Como este projeto utiliza servidor e banco de dados relacional, ele foi projetado para rodar em ambiente local (**`localhost`**):

* **O que é o `localhost`?** É o endereço local da sua própria máquina. Ferramentas como o **Laragon** simulam um servidor Apache e um banco de dados MySQL no computador para testar sistemas completos antes de publicá-los na internet.
* **Banco de Dados:** Todos os usuários, materiais cadastrados e medidas da horta ficam salvos de forma isolada no banco local (`hortaorcamento`).

---

## 🚀 Instalação e Configuração no Laragon

1. Extraia a pasta `verdinho` dentro do diretório `C:\laragon\www\`.
2. Inicie o **Apache** e o **MySQL** no painel do Laragon.
3. Acesse `http://localhost/phpmyadmin` no seu navegador.
4. Importe o arquivo `database.sql` para criar o banco `hortaorcamento` e as tabelas (`usuarios`, `itens` e `horta_config`).
   * *Nota:* Se você já possuía uma versão anterior do banco, execute apenas o arquivo `migracao.sql`.
5. Confira as credenciais de acesso ao banco no arquivo `api/db.php` (padrão: usuário `root` sem senha).
6. Abra o sistema no navegador pelo endereço: `http://localhost/verdinho/`
7. Crie a sua conta pela tela inicial e comece a gerenciar!

---

## 🌟 Principais Recursos

* **Autenticação & Níveis de Acesso:**
  * **Editor:** Cadastra, edita e exclui itens do orçamento, além de configurar dimensões e estufas da horta.
  * **Visualizador:** Apenas consulta os dados de um editor vinculado (permissão validada diretamente no servidor).
* **CRUD Completo de Orçamento:** Gerenciamento de insumos, ferramentas e materiais com cálculo automático de total orçado, valor já comprado e saldo pendente.
* **Horta Interativa em 3D:** Canteiros paralelos, caminho central, estufas ativáveis por canteiro e portão interativo (abre e fecha ao clicar no botão ou diretamente no objeto 3D).
* **Modo Dia e Noite:** Alternância visual de iluminação no cenário 3D.
* **Exportação em PDF:** Botão direto no painel para gerar um relatório completo com custos, status de compra e resumo financeiro.

---

## 📂 Estrutura de Pastas(ZIP)

```text
verdinho/
├── api/
│   ├── auth.php
│   ├── db.php
│   ├── horta.php
│   ├── items.php
│   └── logout.php
├── css/style.css
├── js/app.js
├── js/horta3d.js
├── js/relatorio.js
├── database.sql
├── migracao.sql
├── index.php
└── README.md
