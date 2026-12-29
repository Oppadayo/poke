# Requisitos

## Funcionais do MVP

| Requisito                                                                       | Sprint |
| ------------------------------------------------------------------------------- | ------ |
| Navegar entre módulos em desktop e dispositivos móveis, com tema claro e escuro | 1      |
| Cadastrar, editar, excluir, pesquisar e filtrar projetos e componentes          | 2      |
| Importar e sincronizar repositórios do GitHub, somente leitura                  | 3      |
| Consultar documentação Markdown por projeto e componente                        | 4      |
| Registrar ambientes e verificar sua disponibilidade                             | 4      |
| Fazer backup e executar com Docker                                              | 5      |

## Não funcionais

- Acessibilidade: WCAG 2.2 AA como objetivo.
- Segurança: credenciais apenas no servidor; acesso restrito ao localhost até haver autenticação.
- Idioma: português brasileiro, com estrutura preparada para internacionalização (Sprint 1).
- Portabilidade: a troca de SQLite por PostgreSQL não deve afetar domínio nem aplicação.
