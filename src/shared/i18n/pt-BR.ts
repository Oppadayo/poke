export const ptBR = {
  app: {
    name: "Poke",
    description: "Portal pessoal de desenvolvimento",
  },
  shell: {
    skipToContent: "Pular para o conteúdo",
    mainNavigation: "Principal",
    breadcrumb: "Trilha",
    menu: "Menu",
    openMenu: "Abrir menu",
    closeMenu: "Fechar menu",
    collapseMenu: "Recolher menu",
    expandMenu: "Expandir menu",
    toggleTheme: "Alternar tema",
    planned: "Em breve",
    available: "Disponível",
  },
  modules: {
    overview: {
      name: "Visão geral",
      description: "Projetos, sistema e módulos do Poke.",
    },
    catalog: {
      name: "Catálogo",
      description: "Projetos e seus componentes: aplicações, APIs e serviços.",
    },
    repositories: {
      name: "Repositórios",
      description: "Commits, branches e pull requests vindos do GitHub.",
    },
    documentation: {
      name: "Documentação",
      description: "READMEs e documentos técnicos de cada projeto.",
    },
    environments: {
      name: "Ambientes",
      description: "Endereços e disponibilidade de cada ambiente.",
    },
    settings: {
      name: "Configurações",
      description: "Preferências salvas neste navegador.",
    },
  },
  overview: {
    projects: {
      title: "Projetos",
      emptyTitle: "Nenhum projeto cadastrado",
      emptyDescription:
        "O cadastro será feito no catálogo, que ainda está em desenvolvimento. Enquanto isso, você pode escolher o tema da interface.",
      openSettings: "Escolher tema",
    },
    system: {
      title: "Sistema",
      database: "Banco de dados",
      up: "Conectado",
      down: "Sem conexão",
      downHint:
        "Confira o valor de DATABASE_URL no arquivo .env e se a pasta indicada existe.",
      version: "Versão",
      refresh: "Verificar novamente",
      refreshing: "Verificando",
      loading: "Verificando o banco de dados",
    },
    modules: {
      title: "Módulos",
      module: "Módulo",
      purpose: "Conteúdo",
      status: "Situação",
    },
  },
  settings: {
    appearance: "Aparência",
    theme: "Tema",
    themes: { light: "Claro", dark: "Escuro", system: "Igual ao sistema" },
  },
  feedback: {
    plannedTitle: "Este módulo ainda não está disponível",
    backToOverview: "Ir para a visão geral",
    errorTitle: "Não foi possível carregar esta página",
    errorDescription:
      "Tente de novo. Se o erro continuar, consulte o log do servidor.",
    retry: "Tentar de novo",
    notFoundTitle: "Página não encontrada",
    notFoundDescription: "O endereço não existe ou foi alterado.",
  },
};

export type Messages = typeof ptBR;
