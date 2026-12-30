# ADR 0007: Entrega com Docker e backup

- **Status:** aceito
- **Contexto:** o Poke guarda tudo em um arquivo SQLite, não tem autenticação e será usado também fora do ambiente de desenvolvimento.
- **Problema:** empacotar a aplicação sem expô-la à rede, sem levar credenciais ou ferramentas de desenvolvimento, e copiar o banco com segurança.
- **Alternativas consideradas:** uma única imagem com a CLI do Prisma (leva ferramentas que a aplicação não usa); aplicar migrations na inicialização da aplicação (mesmo problema); copiar o arquivo do banco (pode ficar inconsistente com o Poke em uso); baixar o backup por um endpoint (exporia todos os dados sem autenticação); CSP com nonce (impediria a parte estática das páginas).
- **Decisão:**
  - O `Dockerfile` gera duas imagens. `tools` aplica migrations e faz backups; `app` tem só o servidor `standalone`.
  - O Compose publica a porta apenas em `127.0.0.1` e guarda o banco em um volume. O contêiner roda sem root e sem capabilities.
  - Backup e restauração são comandos que usam a API de backup do SQLite, embutida no Node. A cópia é verificada, e a restauração salva antes os dados atuais.
  - As respostas enviam uma Content Security Policy, que permite scripts inline.
- **Justificativa:** a API de backup copia um estado consistente mesmo com o Poke em uso, sem dependência nova. Separar as imagens mantém a CLI do Prisma fora do contêiner que recebe requisições.
- **Consequências:** o módulo `node:sqlite` ainda é experimental no Node 24 e exibe um aviso; os testes de backup cobrem uma mudança dele. Backups são manuais e não são apagados automaticamente. A CSP não barra scripts inline; essa proteção continua no tratamento do Markdown. Imagens sem HTTPS aparecem só como texto.
