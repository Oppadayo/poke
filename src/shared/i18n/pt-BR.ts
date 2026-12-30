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
    detailsCrumb: "Detalhes",
  },
  modules: {
    overview: {
      name: "Visão geral",
      description:
        "Projetos, ambientes, repositórios, sistema e módulos do Poke.",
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
      description: "READMEs, guias e documentos técnicos de cada projeto.",
    },
    environments: {
      name: "Ambientes",
      description: "Endereços e disponibilidade de cada componente publicado.",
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
  },
  catalog: {
    project: "Projeto",
    component: "Componente",
    link: {
      noProject: "Sem projeto",
      noComponent: "Sem componente",
      chooseProject: "Escolha um projeto",
      chooseComponent: "Escolha um componente",
      projectWithoutComponents: "Este projeto ainda não tem componentes.",
    },
    newProject: "Novo projeto",
    createProject: "Cadastrar projeto",
    editProject: "Editar projeto",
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
    selectPage: "Selecionar os desta página",
    opensInNewTab: "(abre em nova aba)",
    page: (page: number) => `Página ${page}`,
    pageOf: (page: number, pages: number) => `Página ${page} de ${pages}`,
  },
  errors: {
    fields: {
      required: "Preencha este campo.",
      invalid_url:
        "Use um endereço completo, com http:// ou https:// e sem usuário ou senha.",
      duplicate_name:
        "Este componente já tem um ambiente com este nome. Escolha outro.",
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
      project_has_documentation:
        "Este projeto ainda tem documentos. Exclua-os ou mova-os para outro projeto primeiro.",
      component_has_environments:
        "Este componente ainda tem ambientes. Exclua os ambientes primeiro.",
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
  documentation: {
    create: "Novo documento",
    save: "Criar documento",
    edit: "Editar documento",
    editLink: "Editar vínculo",
    diagram: "Diagrama",
    diagramSource: "Ver o código do diagrama",
    search: "Pesquisar",
    searchPlaceholder: "Título ou texto",
    project: "Projeto",
    allProjects: "Todos",
    clearFilters: "Limpar filtros",
    results: (total: number) =>
      total === 1 ? "1 documento" : `${total} documentos`,
    emptyTitle: "Nenhum documento",
    emptyDescription:
      "Importe arquivos Markdown dos repositórios ou escreva um documento aqui.",
    noResultsTitle: "Nenhum documento encontrado",
    noResultsDescription: "Mude a pesquisa ou limpe os filtros.",
    notFoundTitle: "Documento não encontrado",
    notFoundDescription: "Ele pode ter sido excluído do Poke.",
    backToList: "Ir para a documentação",
    fields: {
      title: "Título",
      content: "Texto em Markdown",
      link: "Vínculo",
      source: "Origem",
      updatedAt: "Atualizado em",
      importedAt: "Lido do repositório em",
    },
    wholeProject: "Projeto inteiro",
    writtenHere: "Escrito no Poke",
    projectSection: {
      title: "Documentação",
      empty: "Nenhum documento neste projeto.",
    },
    preview: "Prévia",
    showPreview: "Ver prévia",
    hidePreview: "Ocultar prévia",
    emptyPreview: "Nada para mostrar ainda.",
    importedHint:
      "O texto vem do repositório. Aqui você muda só o projeto e o componente.",
    openSource: "Abrir o original",
    refresh: "Atualizar do repositório",
    refreshing: "Atualizando",
    refreshAll: "Atualizar importados",
    refreshed: (title: string) => `${title} foi atualizado`,
    refreshedAll: (total: number) =>
      total === 1
        ? "1 documento atualizado"
        : `${total} documentos atualizados`,
    refreshFailed: (names: string) => `Não foi possível atualizar: ${names}`,
    saved: (title: string) => `${title} foi salvo`,
    deleted: (title: string) => `${title} foi excluído`,
    deleteTitle: (title: string) => `Excluir ${title}?`,
    deleteWritten: "O texto será apagado do Poke. Não é possível desfazer.",
    deleteImported:
      "O documento sai do Poke, mas o arquivo continua no repositório.",
    deleteConfirm: "Excluir documento",
    import: {
      title: "Importar documentos",
      action: "Importar",
      description: "Escolha os arquivos Markdown de um repositório.",
      repository: "Repositório",
      chooseRepository: "Escolha um repositório",
      noRepositoriesTitle: "Nenhum repositório importado",
      noRepositoriesDescription:
        "Importe um repositório do GitHub para escolher seus documentos.",
      files: "Arquivos",
      filter: "Filtrar por caminho",
      noFiles: "Este repositório não tem arquivos Markdown de até 500 KB.",
      noMatches: "Nenhum arquivo com este caminho.",
      truncated:
        "O repositório é muito grande e o GitHub enviou só parte da lista.",
      destination: "Vínculo com o catálogo",
      submit: (total: number) =>
        total === 0
          ? "Importar"
          : total === 1
            ? "Importar 1 documento"
            : `Importar ${total} documentos`,
      done: (total: number) =>
        total === 1
          ? "1 documento importado"
          : `${total} documentos importados`,
      issuesTitle: "Alguns arquivos não foram importados",
      alreadyImported: "Já estava importado.",
      goToList: "Ver documentação",
    },
  },
  environments: {
    create: "Novo ambiente",
    save: "Cadastrar ambiente",
    edit: "Editar ambiente",
    title: "Ambientes",
    search: "Pesquisar",
    searchPlaceholder: "Nome, endereço, projeto ou hospedagem",
    all: "Todos",
    allStatuses: "Todas",
    clearFilters: "Limpar filtros",
    results: (total: number) =>
      total === 1 ? "1 ambiente" : `${total} ambientes`,
    emptyTitle: "Nenhum ambiente cadastrado",
    emptyDescription:
      "Registre onde cada componente está publicado para acompanhar se ele responde.",
    noResultsTitle: "Nenhum ambiente encontrado",
    noResultsDescription: "Mude a pesquisa ou limpe os filtros.",
    notFoundTitle: "Ambiente não encontrado",
    notFoundDescription: "Ele pode ter sido excluído.",
    backToList: "Ir para os ambientes",
    projectSection: {
      title: "Ambientes",
      empty: "Nenhum ambiente nos componentes deste projeto.",
    },
    fields: {
      name: "Nome",
      kind: "Tipo",
      url: "Endereço",
      healthUrl: "Endereço de verificação",
      hosting: "Hospedagem",
      description: "Descrição",
      status: "Situação",
      lastCheck: "Última verificação",
      component: "Componente",
    },
    healthUrlHint:
      "Opcional. Use quando houver uma rota própria, como /health. Em branco, o endereço acima é verificado.",
    hostingHint: "Opcional. Por exemplo, Azure ou servidor próprio.",
    kinds: {
      development: "Desenvolvimento",
      staging: "Homologação",
      production: "Produção",
    },
    statuses: {
      unchecked: "Não verificado",
      up: "Respondendo",
      down: "Com falha",
      blocked: "Bloqueado",
    },
    never: "Nunca",
    none: "Não informada",
    sameAddress: "O mesmo endereço",
    check: "Verificar agora",
    checking: "Verificando",
    checkAll: "Verificar todos",
    checkedAll: "Verificação concluída",
    history: "Histórico",
    emptyHistory: "Nenhuma verificação feita.",
    checkedAt: "Verificado em",
    result: "Resultado",
    detail: "Detalhe",
    responded: (status: number, latency: number) =>
      `HTTP ${status} em ${latency} ms`,
    errors: {
      blocked_address:
        "O endereço é local ou reservado, então nada foi consultado. Para permitir, adicione o host a HEALTH_CHECK_ALLOWED_HOSTS, no .env, e reinicie o Poke.",
      timeout: "Sem resposta em 5 segundos.",
      dns_error: "O nome do endereço não foi encontrado.",
      connection_refused: "O servidor recusou a conexão.",
      tls_error: "O certificado HTTPS não é válido.",
      connection_error: "Não foi possível conectar.",
    } as Record<string, string>,
    saved: (name: string) => `${name} foi salvo`,
    deleted: (name: string) => `${name} foi excluído`,
    deleteTitle: (name: string) => `Excluir ${name}?`,
    deleteDescription:
      "O ambiente e o histórico de verificações saem do Poke. O serviço publicado não muda.",
    deleteConfirm: "Excluir ambiente",
    summary: {
      open: "Ver ambientes",
      total: "Ambientes",
      down: "Ambientes com falha",
    },
  },
  search: {
    title: "Pesquisar no Poke",
    open: "Pesquisar",
    label: "O que você procura?",
    hint: "Digite pelo menos 2 letras.",
    loading: "Pesquisando",
    empty: (q: string) => `Nada encontrado para "${q}".`,
    total: (total: number) =>
      total === 1 ? "1 resultado" : `${total} resultados`,
    groups: {
      projects: "Projetos",
      components: "Componentes",
      repositories: "Repositórios",
      documentation: "Documentação",
      environments: "Ambientes",
    },
  },
  settings: {
    appearance: "Aparência",
    theme: "Tema",
    themes: { light: "Claro", dark: "Escuro", system: "Igual ao sistema" },
  },
  feedback: {
    loading: "Carregando",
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
