# ADR 0005: Integração com o GitHub

- **Status:** aceito
- **Contexto:** o Poke lê repositórios públicos e privados e não tem autenticação própria. Escuta apenas em `localhost`.
- **Problema:** onde guardar o token, o que gravar no banco e como permitir outros provedores depois.
- **Alternativas consideradas:** token digitado na interface e criptografado no banco (exigiria gerenciar outra chave e enviaria o token pelo navegador); consultar o GitHub em toda visita (gastaria o rate limit e deixaria a visão geral lenta); gravar commits, branches e pull requests (duplicaria dados que mudam a todo momento).
- **Decisão:**
  - O token fica em `GITHUB_TOKEN`, no `.env`. Conectar valida o token e registra a conta.
  - A importação e a sincronização gravam um resumo por repositório: contagens, último commit e situação da pipeline. Listas detalhadas são lidas do GitHub ao abrir cada aba.
  - Os casos de uso dependem do contrato `GitProvider`. O adapter do GitHub é uma implementação dele.
  - Desconectar mantém os repositórios e seus vínculos, sem atualizá-los.
  - O servidor recusa requisições cujo `Host` não seja local.
- **Justificativa:** o token nunca passa pelo navegador nem pelo banco, e a visão geral funciona mesmo sem o GitHub. Verificar o `Host` impede que outro site leia código privado por DNS rebinding.
- **Consequências:** trocar o token exige reiniciar o servidor. Os números da visão geral valem até a última sincronização. Um novo provedor precisa de um adapter, um valor no enum `IntegrationProvider`, uma migration e suas rotas. O acesso por outro endereço exige rever `src/proxy.ts`, junto com autenticação.
