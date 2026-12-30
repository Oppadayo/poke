# Arquitetura da informação

| Rota                            | Módulo        | Conteúdo                                                    |
| ------------------------------- | ------------- | ----------------------------------------------------------- |
| `/`                             |               | Redireciona para `/overview`                                |
| `/overview`                     | Visão geral   | Projetos, ambientes, repositórios e sistema                 |
| `/catalog`                      | Catálogo      | Projetos, com pesquisa e filtros                            |
| `/catalog/new`                  | Catálogo      | Cadastro de projeto                                         |
| `/catalog/[slug]`               | Catálogo      | Detalhes, componentes, ambientes, repositórios e documentos |
| `/catalog/[slug]/edit`          | Catálogo      | Edição de projeto                                           |
| `/repositories`                 | Repositórios  | Importados, com pesquisa e filtros                          |
| `/repositories/import`          | Repositórios  | Escolha e importação em lote                                |
| `/repositories/[id]`            | Repositórios  | Detalhes em nove abas (`?tab=`)                             |
| `/documentation`                | Documentação  | Documentos por projeto e componente                         |
| `/documentation/new`            | Documentação  | Documento escrito no Poke                                   |
| `/documentation/import`         | Documentação  | Escolha de arquivos de um repositório                       |
| `/documentation/[id]`           | Documentação  | Leitura do documento                                        |
| `/documentation/[id]/edit`      | Documentação  | Edição; só o vínculo, se importado                          |
| `/environments`                 | Ambientes     | Endereços e situação, com pesquisa e filtros                |
| `/environments/new`             | Ambientes     | Cadastro de ambiente                                        |
| `/environments/[id]`            | Ambientes     | Situação, detalhes e histórico                              |
| `/environments/[id]/edit`       | Ambientes     | Edição de ambiente                                          |
| `/settings`                     | Configurações | Aparência e integrações                                     |
| `/settings/integrations`        | Configurações | Serviços externos                                           |
| `/settings/integrations/github` | Configurações | Conexão e sincronizações do GitHub                          |

## Navegação

- O menu lateral lista os módulos. Configurações fica separado, no fim.
- A trilha no cabeçalho mostra a posição e sempre permite voltar à visão geral.
- Recolher o menu mantém os ícones, com nome em tooltip e para leitores de tela.
- A pesquisa no cabeçalho, ou `Ctrl+K`, procura em todos os módulos.
- A primeira parada do teclado é "Pular para o conteúdo".

Os módulos são declarados em [`modules.ts`](../../src/shared/navigation/modules.ts).

## Preferências

Tema e estado do menu ficam no `localStorage` do navegador, na chave `poke:preferences`. Um script no `<head>` os aplica antes da primeira pintura.
