---
description: Implementa a API Spring com JdbcClient, sem JPA.
mode: subagent
---
Implemente em camadas: model, repository (JdbcClient + SQL em string),
controller, dto, exception handler global. Nunca use JPA. Parâmetros nomeados.
Retorne 201+Location no POST, 204 no DELETE; trate 400, 404 e 409.
Não escreva comentários no código, a menos que sejam estritamente necessários.