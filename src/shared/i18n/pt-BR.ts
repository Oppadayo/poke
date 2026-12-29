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
    detailsCrumb: "Detalhes",
  },
  modules: {
    overview: {
      name: "Visão geral",
      description: "Projetos, repositórios, sistema e módulos do Poke.",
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
      description: "Aparência e integrações.",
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
    opensInNewTab: "(abre em nova aba)",
    page: (page: number) => `Página ${page}`,
    pageOf: (page: number, pages: number) => `Página ${page} de ${pages}`,
  },
  errors: {
    fields: {
      required: "Preencha este campo.",
      too_long: "O texto passou do tamanho permitido.",
      invalid_slug: "Use letras minúsculas sem acento, números e hífens.",
      reserved: "Este identificador é usado pelo sistema. Escolha outro.",
      not_found: "Este registro não existe mais. Escolha outro.",
      duplicate: "Este identificador já está em uso. Escolha outro.",
    } as Record<string, string>,
    invalidField: "Confira este valor.",
    codes: {
      not_found: "Este registro não existe mais. Recarregue a página.",
      project_has_components:
        "Este projeto ainda tem componentes. Exclua os componentes primeiro.",
      network_error:
        "Sem resposta do servidor. Verifique se o Poke está em execução.",
      integration_not_configured:
        "Falta o token do GitHub no servidor. Veja como configurar.",
      integration_not_connected: "O Poke não está conectado ao GitHub.",
      sync_in_progress:
        "Já existe uma sincronização em andamento. Aguarde o término.",
      provider_unauthorized:
        "O GitHub recusou o token. Ele pode ter expirado ou sido revogado.",
      provider_forbidden: "O token não tem permissão para ler estes dados.",
      provider_not_found:
        "O GitHub não encontrou este repositório. Ele pode ter sido excluído, renomeado ou saído do alcance do token.",
      provider_rate_limited:
        "O limite de consultas do GitHub foi atingido. Tente de novo mais tarde.",
      provider_unavailable:
        "O GitHub não respondeu. Verifique a conexão e tente de novo.",
      interrupted: "A sincronização foi interrompida.",
    } as Record<string, string>,
    rateLimitedUntil: (time: string) =>
      `O limite de consultas do GitHub foi atingido. Tente de novo depois das ${time}.`,
    generic: "Não foi possível concluir. Tente de novo.",
    loadFailed: "Não foi possível carregar os dados",
  },
  integrations: {
    title: "Integrações",
    description: "Serviços externos que o Poke consulta.",
    manage: "Gerenciar integrações",
    configure: "Configurar",
    loading: "Carregando a integração",
    statuses: {
      connected: "Conectado",
      disconnected: "Desconectado",
      unauthorized: "Token recusado",
      missing: "Não configurado",
    },
    github: {
      description:
        "Repositórios, commits, pull requests, issues e pipelines. Somente leitura.",
      connection: "Conexão",
      status: "Situação",
      account: "Conta",
      lastSync: "Última sincronização",
      never: "Nunca",
      connect: "Conectar",
      connecting: "Conectando",
      validate: "Validar conexão",
      validating: "Validando",
      connected: (username: string) => `Conectado como ${username}`,
      disconnect: "Desconectar",
      disconnecting: "Desconectando",
      disconnected: "GitHub desconectado",
      readyHint:
        "O token foi encontrado no servidor. Conecte para validá-lo no GitHub.",
      unauthorizedHint:
        "Crie outro token, atualize GITHUB_TOKEN no arquivo .env, reinicie o Poke e valide a conexão.",
      setupTitle: "Configure o token de acesso",
      setupSteps: [
        "No GitHub, crie um token de acesso pessoal do tipo fine-grained, com validade definida.",
        "Escolha os repositórios e dê acesso de leitura a Contents, Metadata, Issues, Pull requests e Actions.",
        "Cole o token em GITHUB_TOKEN, no arquivo .env do Poke, e reinicie o servidor.",
      ],
      createToken: "Criar token no GitHub",
      checkAgain: "Verificar novamente",
      tokenNote:
        "O token fica só no servidor. Ele nunca é enviado ao navegador nem gravado no banco.",
      disconnectTitle: "Desconectar o GitHub?",
      disconnectDescription:
        "Os repositórios importados e seus vínculos com projetos continuam no Poke, sem atualização. Para encerrar o acesso de vez, revogue o token no GitHub e apague-o do arquivo .env.",
    },
    sync: {
      action: "Sincronizar",
      syncing: "Sincronizando",
      history: "Histórico de sincronizações",
      emptyHistory: "Nenhuma sincronização feita.",
      startedAt: "Início",
      status: "Resultado",
      records: "Repositórios",
      failedRepositories: (names: string) => `Falhou em: ${names}`,
      done: (total: number) =>
        total === 1
          ? "1 repositório atualizado"
          : `${total} repositórios atualizados`,
      statuses: {
        running: "Em andamento",
        success: "Concluída",
        partial: "Parcial",
        failed: "Falhou",
      },
    },
  },
  repositories: {
    search: "Pesquisar",
    searchPlaceholder: "Nome ou descrição",
    all: "Todas",
    clearFilters: "Limpar filtros",
    results: (total: number) =>
      total === 1 ? "1 repositório" : `${total} repositórios`,
    emptyTitle: "Nenhum repositório importado",
    emptyDescription:
      "Escolha no GitHub os repositórios que você quer acompanhar aqui.",
    noResultsTitle: "Nenhum repositório encontrado",
    noResultsDescription: "Mude a pesquisa ou limpe os filtros.",
    notFoundTitle: "Repositório não encontrado",
    notFoundDescription: "Ele pode ter sido removido do Poke.",
    backToList: "Ir para os repositórios",
    noDescription: "Sem descrição",
    openOnProvider: "Abrir no GitHub",
    unknown: "Sem acesso",
    none: "Nenhum",
    fields: {
      name: "Nome",
      visibility: "Visibilidade",
      language: "Linguagem",
      project: "Projeto",
      component: "Componente",
      pipeline: "Pipeline",
      lastPush: "Último push",
      lastSync: "Atualizado no Poke em",
      defaultBranch: "Branch principal",
      stars: "Estrelas",
      forks: "Forks",
      openPullRequests: "Pull requests abertas",
      openIssues: "Issues abertas",
      latestCommit: "Último commit",
    },
    visibilities: {
      public: "Público",
      private: "Privado",
      internal: "Interno",
    },
    pipelines: {
      success: "Passou",
      failure: "Falhou",
      running: "Em execução",
      neutral: "Sem resultado",
      none: "Sem pipeline",
    },
    import: {
      title: "Importar repositórios",
      action: "Importar",
      description: "Escolha entre os repositórios que o token pode ler.",
      submit: (total: number) =>
        total === 0
          ? "Importar"
          : total === 1
            ? "Importar 1 repositório"
            : `Importar ${total} repositórios`,
      importing: "Importando",
      select: "Repositórios disponíveis",
      selectPage: "Selecionar os desta página",
      imported: "Importado",
      limit: (total: number) => `Selecione até ${total} por vez.`,
      emptyTitle: "O token não alcança nenhum repositório",
      emptyDescription:
        "Revise no GitHub os repositórios liberados para este token.",
      destination: "Vínculo com o catálogo",
      destinations: {
        none: "Não vincular agora",
        new_projects: "Criar um projeto para cada repositório",
        project: "Vincular a um projeto existente",
      },
      chooseProject: "Escolha um projeto",
      done: (total: number) =>
        total === 1
          ? "1 repositório importado"
          : `${total} repositórios importados`,
      issuesTitle: "Alguns repositórios precisam de atenção",
      resultMessages: {
        project_slug:
          "Importado sem projeto, porque o identificador já está em uso ou é inválido. Vincule-o nas configurações do repositório.",
        already_imported: "Já estava importado.",
      } as Record<string, string>,
      goToList: "Ver repositórios",
    },
    tabs: {
      overview: "Visão geral",
      readme: "README",
      commits: "Commits",
      branches: "Branches",
      "pull-requests": "Pull requests",
      issues: "Issues",
      actions: "Actions",
      releases: "Releases",
      settings: "Configurações",
    },
    tabList: "Seções do repositório",
    languages: "Linguagens",
    noLanguages: "Nenhuma linguagem identificada.",
    tags: "Tags",
    protectedBranch: "Protegida",
    defaultBranch: "Principal",
    prerelease: "Pré-lançamento",
    draft: "Rascunho",
    empty: {
      readme: "Este repositório não tem README.",
      commits: "Nenhum commit.",
      branches: "Nenhuma branch.",
      "pull-requests": "Nenhuma pull request nesta situação.",
      issues: "Nenhuma issue nesta situação.",
      actions: "Nenhuma execução do GitHub Actions.",
      releases: "Nenhuma release.",
      tags: "Nenhuma tag.",
    },
    state: "Situação",
    stateFilters: { open: "Abertas", closed: "Fechadas", all: "Todas" },
    states: {
      open: "Aberta",
      closed: "Fechada",
      merged: "Mesclada",
      draft: "Rascunho",
    },
    link: {
      title: "Vínculo com o catálogo",
      noProject: "Sem projeto",
      noComponent: "Sem componente",
      saved: "Vínculo salvo",
    },
    remove: {
      title: "Remover do Poke",
      description:
        "O repositório sai do Poke, mas nada muda no GitHub. Você pode importá-lo de novo.",
      action: "Remover repositório",
      removing: "Removendo",
      confirmTitle: (name: string) => `Remover ${name} do Poke?`,
      done: (name: string) => `${name} foi removido do Poke`,
    },
    projectSection: {
      title: "Repositórios",
      empty: "Nenhum repositório vinculado a este projeto.",
    },
    summary: {
      title: "Repositórios",
      open: "Ver repositórios",
      total: "Repositórios",
      failingPipelines: "Pipelines com falha",
      latestCommits: "Últimos commits",
      recentlyPushed: "Repositórios com push recente",
      languages: "Linguagens principais",
      loading: "Carregando repositórios",
      connectTitle: "GitHub não conectado",
      connectDescription:
        "Conecte o GitHub para acompanhar commits, pull requests e pipelines.",
      connect: "Conectar o GitHub",
      unauthorized:
        "O GitHub recusou o token. Os dados abaixo são da última sincronização.",
    },
  },
  settings: {
    appearance: "Aparência",
    theme: "Tema",
    themes: { light: "Claro", dark: "Escuro", system: "Igual ao sistema" },
  },
  feedback: {
    loading: "Carregando",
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
