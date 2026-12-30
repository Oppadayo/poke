# Design system

Guia canônico de interface do Poke. Os valores vivem em [`globals.css`](../../src/app/globals.css); ao mudar um token, atualize os dois.

## Direção

- **Estilo:** design suíço. Grade, alinhamento à esquerda, hierarquia por tamanho e posição.
- **Tom:** profissional e técnico. Textos dizem o que aconteceu e o que fazer.
- **Densidade:** média, para leitura rápida de listas e estados.

Seções são separadas por uma linha e espaço, não por cards. Sem gradientes, sombras decorativas ou ícones ornamentais.

## Cores

| Token              | Claro     | Escuro    | Uso                              |
| ------------------ | --------- | --------- | -------------------------------- |
| `background`       | `#F2F6FC` | `#101418` | Fundo da página                  |
| `card`, `popover`  | `#FFFFFF` | `#1E252B` | Superfícies sobrepostas          |
| `foreground`       | `#101418` | `#F2F6FC` | Texto principal                  |
| `muted-foreground` | `#4D5B67` | `#A3AFBA` | Texto de apoio                   |
| `muted`, `accent`  | `#E1E9F1` | `#1E252B` | Hover, item ativo, esqueletos    |
| `primary`          | `#0B6B5A` | `#67DEC5` | Ação principal, foco, item ativo |
| `secondary`        | `#396781` | `#396781` | Ação secundária                  |
| `border`           | `#CBD6E0` | `#303A43` | Linhas divisórias                |
| `input`            | `#71808D` | `#6B7A87` | Contorno de controles            |
| `success`          | `#0B6B5A` | `#67DEC5` | Estado saudável                  |
| `warning`          | `#7A5200` | `#F0C060` | Atenção                          |
| `destructive`      | `#B3261E` | `#FF8F85` | Falha e exclusão                 |

`#67DEC5` tem contraste de 1,51:1 sobre o fundo claro. Por isso o tema claro usa `#0B6B5A`, da mesma família (5,93:1). Todos os pares de texto superam 4,5:1 e os contornos de controles superam 3:1.

Cor nunca é o único sinal: todo estado tem texto e forma.

## Tipografia

Geist para interface e Geist Mono para valores técnicos (versões, slugs, identificadores).

| Papel             | Tamanho | Peso       |
| ----------------- | ------- | ---------- |
| Título da página  | 30 px   | 600        |
| Título de seção   | 14 px   | 600        |
| Corpo e controles | 14 px   | 400 ou 500 |
| Apoio             | 12 px   | 400        |

Linhas de texto corrido têm no máximo 65 caracteres.

## Espaço e forma

- Escala de 4 px. Entre seções, 40 px.
- Raio de 4 px em controles.
- Menu lateral: 240 px aberto, 56 px recolhido. Cabeçalho: 56 px.
- Conteúdo: até 1120 px. Em telas a partir de 1024 px, a seção usa uma coluna de rótulo e uma de conteúdo.
- Abaixo de 768 px, o menu lateral vira uma gaveta. O layout funciona a partir de 320 px.

## Componentes

| Componente          | Uso                                                       |
| ------------------- | --------------------------------------------------------- |
| `AppShell`          | Estrutura das páginas: menu, cabeçalho e conteúdo         |
| `PageHeader`        | Título, descrição e ações; um por página                  |
| `Section`           | Bloco com rótulo e linha superior                         |
| `StatusIndicator`   | Estado com forma, cor e texto                             |
| `EmptyState`        | Ausência de dados, com motivo e próximo passo             |
| `ErrorState`        | Falha, com ação de recuperação                            |
| `InlineError`       | Falha de uma parte da página, com nova tentativa          |
| `Field`             | Rótulo, dica e erro ligados ao controle                   |
| `FormDialog`        | Formulário curto sem sair da página                       |
| `ConfirmDialog`     | Exclusão; explica o motivo quando está bloqueada          |
| `DetailList`        | Pares de rótulo e valor                                   |
| `IndicatorList`     | Números de destaque da visão geral                        |
| `ExternalLink`      | Link para fora do Poke; avisa que abre em nova aba        |
| `RecordLink`        | Nome de um registro que abre sua página                   |
| `FilteredList`      | Lista com pesquisa, filtros, paginação e todos os estados |
| `PagedSection`      | Registros de outro módulo na página do projeto            |
| `SelectionList`     | Escolha de vários itens para importar                     |
| `CatalogLinkFields` | Escolha de projeto e componente                           |
| `ConfirmButton`     | Botão de exclusão com sua confirmação                     |
| `MarkdownText`      | Markdown sem HTML, com diagramas nas cores do tema        |
| `SearchDialog`      | Pesquisa em todos os módulos; fica presa ao topo          |
| `RepositoryTabs`    | Abas; a lista rola na horizontal em telas estreitas       |
| `Pagination`        | Aparece só quando há mais de uma página                   |
| `Skeleton`          | Carregamento, com as dimensões do conteúdo final          |
| `Button`            | `default` para a ação principal; `outline` para as demais |

## Estados

- **Foco:** contorno de 2 px na cor `primary`, com 2 px de afastamento. Nunca remova. Ao fechar um diálogo, o foco volta ao botão que o abriu.
- **Carregando:** esqueleto no local do conteúdo, anunciado a leitores de tela.
- **Vazio:** diz o que falta, por quê e o que fazer agora.
- **Erro:** mensagem sem detalhes internos e um botão para tentar de novo.
- **Validação:** o erro aparece no campo e o foco vai para o primeiro inválido.
- **Sucesso:** toast breve com o nome do registro. Erros nunca ficam só em toast.
- **Integração sem conexão:** explica o motivo e leva à configuração, em vez de só oferecer nova tentativa.

## Movimento

- O menu lateral muda de largura em 160 ms, para mostrar de onde veio o espaço. A gaveta entra pela esquerda em 200 ms.
- Com `prefers-reduced-motion`, as transições são desativadas.
- Troca de tema é imediata.

## Texto

Português brasileiro, frase direta, sem ponto de exclamação. Botões começam por verbo. Textos ficam em [`pt-BR.ts`](../../src/shared/i18n/pt-BR.ts), nunca nos componentes.
