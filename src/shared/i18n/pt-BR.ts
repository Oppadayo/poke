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
    notifications: "Notificações",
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
        "Cadastre o primeiro projeto para acompanhar seus componentes aqui.",
      loading: "Carregando projetos",
      total: "Projetos",
      components: "Componentes",
      recent: "Atualizados recentemente",
      openCatalog: "Ver catálogo",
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
  catalog: {
    newProject: "Novo projeto",
    createProject: "Cadastrar projeto",
    editProject: "Editar projeto",
    editCrumb: "Editar",
    search: "Pesquisar",
    searchPlaceholder: "Nome, descrição ou identificador",
    allStatuses: "Todas",
    clearFilters: "Limpar filtros",
    loading: "Carregando",
    emptyTitle: "Nenhum projeto cadastrado",
    emptyDescription:
      "Um projeto reúne os componentes de um mesmo produto: aplicações, APIs e serviços.",
    noResultsTitle: "Nenhum projeto encontrado",
    noResultsDescription: "Mude a pesquisa ou limpe os filtros.",
    results: (total: number) =>
      total === 1 ? "1 projeto" : `${total} projetos`,
    componentCount: (total: number) =>
      total === 1 ? "1 componente" : `${total} componentes`,
    details: "Detalhes",
    components: "Componentes",
    addComponent: "Adicionar componente",
    editComponent: "Editar componente",
    noComponentsTitle: "Nenhum componente cadastrado",
    noComponentsDescription:
      "Adicione as aplicações, APIs e serviços que formam este projeto.",
    noDescription: "Sem descrição",
    notFoundTitle: "Projeto não encontrado",
    notFoundDescription:
      "Ele pode ter sido excluído ou mudado de identificador.",
    backToCatalog: "Ir para o catálogo",
    fields: {
      name: "Nome",
      slug: "Identificador",
      description: "Descrição",
      status: "Situação",
      type: "Tipo",
      lifecycle: "Ciclo de vida",
      components: "Componentes",
      createdAt: "Criado em",
      updatedAt: "Atualizado em",
    },
    slugHint: (preview: string) =>
      preview
        ? `Usado no endereço. Em branco, será "${preview}".`
        : "Usado no endereço. Em branco, é gerado a partir do nome.",
    componentSlugHint: (preview: string) =>
      preview
        ? `Único neste projeto. Em branco, será "${preview}".`
        : "Único neste projeto. Em branco, é gerado a partir do nome.",
    statuses: { active: "Ativo", paused: "Pausado", archived: "Arquivado" },
    types: {
      web: "Aplicação web",
      api: "API",
      mobile: "Aplicativo móvel",
      service: "Serviço",
      library: "Biblioteca",
    },
    lifecycles: {
      experimental: "Experimental",
      production: "Produção",
      deprecated: "Descontinuado",
    },
    deleteProject: {
      title: (name: string) => `Excluir ${name}?`,
      description: "O projeto será removido do Poke. Não é possível desfazer.",
      blocked:
        "Este projeto ainda tem componentes. Exclua os componentes antes de excluir o projeto.",
      confirm: "Excluir projeto",
    },
    deleteComponent: {
      title: (name: string) => `Excluir ${name}?`,
      description:
        "O componente será removido do Poke. Não é possível desfazer.",
      confirm: "Excluir componente",
    },
    toasts: {
      created: (name: string) => `${name} foi cadastrado`,
      updated: (name: string) => `${name} foi atualizado`,
      deleted: (name: string) => `${name} foi excluído`,
    },
  },
  actions: {
    save: "Salvar",
    saving: "Salvando",
    cancel: "Cancelar",
    close: "Fechar",
    edit: "Editar",
    delete: "Excluir",
    deleting: "Excluindo",
    editItem: (name: string) => `Editar ${name}`,
    deleteItem: (name: string) => `Excluir ${name}`,
    previous: "Anterior",
    next: "Próxima",
    pagination: "Paginação",
    pageOf: (page: number, pages: number) => `Página ${page} de ${pages}`,
  },
  errors: {
    fields: {
      required: "Preencha este campo.",
      too_long: "O texto passou do tamanho permitido.",
      invalid_slug: "Use letras minúsculas sem acento, números e hífens.",
      reserved: "Este identificador é usado pelo sistema. Escolha outro.",
      duplicate: "Este identificador já está em uso. Escolha outro.",
    } as Record<string, string>,
    invalidField: "Confira este valor.",
    codes: {
      not_found: "Este registro não existe mais. Recarregue a página.",
      project_has_components:
        "Este projeto ainda tem componentes. Exclua os componentes primeiro.",
      network_error:
        "Sem resposta do servidor. Verifique se o Poke está em execução.",
    } as Record<string, string>,
    generic: "Não foi possível concluir. Tente de novo.",
    loadFailed: "Não foi possível carregar os dados",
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
