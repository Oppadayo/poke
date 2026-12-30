# Sprint 5: Qualidade, segurança e entrega

Implementada em 2026-12-30.

**Objetivo:** consolidar e disponibilizar o MVP.

## Entregas

- **Revisão:** arquitetura, duplicações, dependências, erros, logs, endpoints e credenciais.
- **Backup:** criação e restauração do banco por comando.
- **Docker:** imagem, Compose e banco persistente.
- **Verificação:** E2E, acessibilidade, UX/UI e build de produção.
- **Versão:** changelog e documentação da `v0.1.0`.

## Problemas corrigidos na revisão

| Problema                                                                              | Correção                                                   |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Um título muito longo em um arquivo importado travava o servidor                      | O título é cortado antes da limpeza                        |
| Links como `/javascript:` viravam endereços com esse esquema                          | O esquema é validado depois de montar o endereço           |
| A verificação de um serviço que troca de protocolo nunca terminava                    | O fechamento da conexão encerra a verificação              |
| Outro site podia acionar a API e gastar o limite do GitHub, sem ler a resposta        | Requisições de outros sites para `/api` recebem 403        |
| Markdown com aninhamento extremo ocupava o servidor por segundos ou quebrava a página | O texto original é exibido, sem processar                  |
| As páginas podiam ser abertas dentro de outro site                                    | Cabeçalhos de segurança, com Content Security Policy       |
| Um nome de projeto longo estourava a visão geral em telas estreitas                   | O nome quebra linha                                        |
| Abrir um item logo depois de digitar na pesquisa podia não funcionar                  | A pesquisa é gravada antes da navegação                    |
| Quatro alertas altos do `npm audit`, vindos da CLI do Prisma                          | `overrides` para versões corrigidas de `effect` e `mysql2` |

## Critérios de aceite

A especificação não define critérios para esta sprint. Foram usados:

- Os 16 passos da sprint concluídos.
- Backup criado e restaurado.
- Dados preservados ao recriar o contêiner.
- Nenhuma credencial na imagem.
- Todas as verificações passando.
