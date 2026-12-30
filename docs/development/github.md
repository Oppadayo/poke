# Conectar o GitHub

A integração só lê dados. Use um token com o menor acesso possível.

1. No GitHub, abra [Fine-grained personal access tokens](https://github.com/settings/personal-access-tokens/new) e crie um token com validade.
2. Escolha os repositórios que o Poke pode ver.
3. Em _Repository permissions_, dê acesso **Read-only** a:

   | Permissão     | Usada em                                               |
   | ------------- | ------------------------------------------------------ |
   | Metadata      | Lista de repositórios (obrigatória)                    |
   | Contents      | README, documentos, commits, branches, releases e tags |
   | Pull requests | Pull requests                                          |
   | Issues        | Issues                                                 |
   | Actions       | Execuções e situação da pipeline                       |

4. Cole o token em `GITHUB_TOKEN`, no `.env`, e reinicie o Poke.
5. Em **Configurações > Integrações > GitHub**, escolha **Conectar**. Depois, importe em **Repositórios > Importar**.

Um token fine-grained vale para uma conta ou organização. Organizações podem exigir aprovação do token.

## Se algo falhar

- **Token recusado:** expirou ou foi revogado. Crie outro, atualize o `.env`, reinicie e escolha **Validar conexão**.
- **Sem permissão em uma aba:** falta a permissão correspondente da tabela. O restante continua funcionando. Sem acesso a pull requests, a contagem de issues inclui as pull requests abertas, porque o GitHub as soma.
- **Limite de consultas:** a mensagem informa o horário em que o acesso volta. Cada repositório sincronizado usa quatro consultas.
- **Repositório não encontrado:** foi excluído ou saiu do alcance do token. Ele continua no Poke até você removê-lo.

Desconectar não revoga o token. Para encerrar o acesso, revogue-o no GitHub e apague-o do `.env`.
