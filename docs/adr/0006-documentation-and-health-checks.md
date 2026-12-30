# ADR 0006: Documentação e verificação de ambientes

- **Status:** aceito
- **Contexto:** o Poke passa a mostrar texto escrito por terceiros e a acessar endereços digitados pela pessoa usuária, a partir de uma máquina que enxerga a rede local.
- **Problema:** exibir Markdown sem executar o que vem nele e verificar URLs sem virar uma porta de entrada para serviços internos (SSRF).
- **Alternativas consideradas:** ler os documentos do GitHub a cada visita (sem pesquisa no texto e dependente do rate limit); executar MDX (rodaria código do repositório); validar só o texto da URL (um nome pode resolver para a rede local, ou mudar entre a validação e a conexão); verificar em intervalos (exigiria um processo sempre ativo).
- **Decisão:**
  - O texto dos documentos importados fica no banco e só muda pela atualização a partir do repositório. Documentos escritos no Poke são editáveis.
  - HTML dentro do Markdown é descartado e links com esquemas inseguros são removidos. MDX não é aceito. Diagramas usam Mermaid com `securityLevel: "strict"`.
  - A verificação valida os endereços IP no momento da conexão e recusa tudo que não for público, exceto os hosts de `HEALTH_CHECK_ALLOWED_HOSTS`. Usa GET, espera até 5 segundos, não segue redirecionamentos e não lê o corpo.
  - As verificações são manuais. A interface mostra a data da última.
- **Justificativa:** o texto local permite pesquisar e continua disponível sem o GitHub. Validar no momento da conexão impede que o DNS responda um endereço na validação e outro no acesso.
- **Consequências:** um documento importado pode estar desatualizado, por isso a data da leitura aparece. Respostas 2xx e 3xx contam como disponíveis, inclusive um redirecionamento para a tela de login. Para verificar um serviço local é preciso autorizar o host e reiniciar o Poke.
