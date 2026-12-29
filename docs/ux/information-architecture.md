# Arquitetura da informação

| Rota                            | Módulo        | Conteúdo                                  | Estado     |
| ------------------------------- | ------------- | ----------------------------------------- | ---------- |
| `/`                             |               | Redireciona para `/overview`              | Disponível |
| `/overview`                     | Visão geral   | Projetos, repositórios, sistema e módulos | Disponível |
| `/catalog`                      | Catálogo      | Projetos, com pesquisa e filtros          | Disponível |
| `/catalog/new`                  | Catálogo      | Cadastro de projeto                       | Disponível |
| `/catalog/[slug]`               | Catálogo      | Detalhes e componentes                    | Disponível |
| `/catalog/[slug]/edit`          | Catálogo      | Edição de projeto                         | Disponível |
| `/repositories`                 | Repositórios  | Importados, com pesquisa e filtros        | Disponível |
| `/repositories/import`          | Repositórios  | Escolha e importação em lote              | Disponível |
| `/repositories/[id]`            | Repositórios  | Detalhes em nove abas (`?tab=`)           | Disponível |
| `/documentation`                | Documentação  | Documentos por projeto                    | Sprint 4   |
| `/environments`                 | Ambientes     | URLs e disponibilidade                    | Sprint 4   |
| `/settings`                     | Configurações | Aparência e integrações                   | Disponível |
| `/settings/integrations`        | Configurações | Serviços externos                         | Disponível |
| `/settings/integrations/github` | Configurações | Conexão e sincronizações do GitHub        | Disponível |

## Navegação

- O menu lateral lista os módulos. Configurações fica separado, no fim.
- A trilha no cabeçalho mostra a posição e sempre permite voltar à visão geral.
- Recolher o menu mantém os ícones, com nome em tooltip e para leitores de tela.
- A primeira parada do teclado é "Pular para o conteúdo".

Os módulos são declarados em [`modules.ts`](../../src/shared/navigation/modules.ts). Para liberar um, altere `available`.

## Preferências

Tema e estado do menu ficam no `localStorage` do navegador, na chave `poke:preferences`. Um script no `<head>` os aplica antes da primeira pintura.
