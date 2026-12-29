# ADR 0003: Versões do ferramental abaixo da mais recente

- **Status:** aceito
- **Contexto:** o ambiente tem Node 24.3.0 e o projeto usa Next.js 16.5.
- **Problema:** as versões mais recentes de algumas ferramentas não são compatíveis com esse conjunto.
- **Alternativas consideradas:** atualizar o Node (altera a máquina, fora do escopo da sprint); ignorar os requisitos declarados pelos pacotes.
- **Decisão:** TypeScript 5.9, pois `eslint-config-next` exige versão menor que 6.1; jsdom 29, pois a 30 exige Node 24.15. O ESLint 10 do scaffold foi mantido.
- **Justificativa:** respeita os requisitos declarados sem alterar a máquina.
- **Consequências:** o npm exibe avisos de peer dependency, porque alguns plugins usados por `eslint-config-next` ainda não declaram suporte ao ESLint 10. O lint executa normalmente. Se um plugin falhar, volte ao ESLint 9.
