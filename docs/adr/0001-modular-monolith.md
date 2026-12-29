# ADR 0001: Monólito modular

- **Status:** aceito
- **Contexto:** o Poke terá vários módulos e será mantido por uma pessoa, em ambiente local.
- **Problema:** organizar o código para crescer sem o custo operacional de vários serviços.
- **Alternativas consideradas:** organização por tipo técnico (simples, mas espalha cada funcionalidade); microsserviços (isolamento forte, com custo de rede, deploy e observabilidade).
- **Decisão:** um único deploy Next.js, dividido em módulos verticais com camadas de domínio, aplicação, infraestrutura e apresentação.
- **Justificativa:** mantém cada funcionalidade coesa e o domínio testável sem framework.
- **Consequências:** as fronteiras dependem de disciplina e revisão. Camadas só são criadas quando têm conteúdo.
