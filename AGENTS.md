# Projeto Lanchonete: API REST

## Stack
Java 21, Spring Boot, Maven, Spring Web, Spring JDBC (JdbcClient),
PostgreSQL 16, Docker, Lombok, Bean Validation.
Pacote base: br.edu.lanchonete

## Regras invioláveis
- PROIBIDO: JPA, Hibernate, Spring Data, @Entity. Só JdbcClient + SQL à mão.
- Nunca concatenar strings em SQL; sempre parâmetros nomeados.
- Não adicionar dependências sem perguntar.
- Código simples, sem comentários, salvo quando estritamente necessário
  (ex.: requisito explícito do plano); se houver comentário, em português.
- Modelo de dados: ver docs/modelo.dbml (fonte da verdade).

## Git
- Branch por fase (feat/fase-N-nome), merge em main com --no-ff.
- Conventional Commits (feat:, fix:, docs:, chore:, refactor:).
- Commits pequenos, um por unidade lógica.
- Rode `git status` antes de commitar; nunca commitar .env, target/, IDE.
- Sem push, sem --force, sem reescrever histórico, sem pedir confirmação.
  (push só quando o usuário pedir)

## Fluxo
Trabalhar por fases. Ao final de cada uma: commit, resumo, e esperar confirmação.
Fases: 0 repo, 1 SQL, 2 Docker, 3 CRUD, 4 relatórios, 5 entrega.