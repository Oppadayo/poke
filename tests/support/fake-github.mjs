// Controlled GitHub API for tests. It is never used by the application.
import { createServer } from "node:http";

const DATE = "2026-12-01T12:00:00Z";
const VALID_TOKEN = "test-token";

const repository = (id, name, extra = {}) => ({
  id,
  name,
  full_name: `octo/${name}`,
  description: `Description of ${name}`,
  html_url: `https://github.com/octo/${name}`,
  default_branch: "main",
  language: "TypeScript",
  private: false,
  visibility: "public",
  stargazers_count: 3,
  forks_count: 1,
  open_issues_count: 3,
  pushed_at: DATE,
  ...extra,
});

const run = (id, workflow, conclusion, status = "completed") => ({
  id,
  workflow_id: workflow,
  name: `Workflow ${workflow}`,
  path: ".github/workflows/ci.yml",
  display_title: `Run ${id}`,
  head_branch: "main",
  status,
  conclusion,
  html_url: `https://github.com/octo/web/actions/runs/${id}`,
  created_at: DATE,
});

const item = (number, title, extra = {}) => ({
  number,
  title,
  user: { login: "octo" },
  html_url: `https://github.com/octo/web/issues/${number}`,
  state: "open",
  created_at: DATE,
  ...extra,
});

const README = `# Web client

Portal **web** client.

| Command | Use |
| ------- | --- |
| dev     | Run |

[Guide](docs/guide.md) ![Screenshot](docs/shot.png)

<script>window.hacked = true</script>

[Unsafe](javascript:alert(1))
`;

const GUIDE = `# Guia de publicação

A configuração da fila fica no servidor.

\`\`\`mermaid
flowchart LR
  A[Web] --> B[API]
\`\`\`
`;

/** Tests may add, change or remove entries of `repositories` and `files`. */
export function createFakeGitHub() {
  const state = { requests: [] };
  const reset = () => {
    state.requests.length = 0;
    state.files = {
      "README.md": README,
      "docs/guide.md": GUIDE,
    };
    state.repositories = [
      repository(1, "web"),
      repository(2, "api", {
        private: true,
        visibility: "private",
        language: "Go",
      }),
      repository(3, "empty", { language: null, open_issues_count: 0 }),
      repository(4, "restricted"),
    ];
  };
  reset();

  function reply(response, status, body, headers = {}) {
    response.writeHead(status, {
      "Content-Type": "application/json",
      ...headers,
    });
    response.end(JSON.stringify(body));
  }

  function replyList(response, url, items) {
    const page = Number(url.searchParams.get("page") ?? 1);
    const size = Number(url.searchParams.get("per_page") ?? 30);
    const pages = Math.ceil(items.length / size);
    const link = (number, rel) => {
      const target = new URL(url);
      target.searchParams.set("page", number);
      return `<${target}>; rel="${rel}"`;
    };
    const headers =
      page < pages
        ? { Link: `${link(page + 1, "next")}, ${link(pages, "last")}` }
        : {};
    reply(response, 200, items.slice((page - 1) * size, page * size), headers);
  }

  function handleRepository(response, url, name, resource) {
    const data = state.repositories.find((entry) => entry.name === name);
    if (!data) return reply(response, 404, { message: "Not Found" });
    if (name === "restricted" && /^(pulls|actions)/.test(resource)) {
      return reply(response, 403, { message: "Resource not accessible" });
    }
    const isEmpty = name === "empty";
    const file = resource.match(/^contents\/(.+)$/)?.[1];
    if (file) {
      const path = decodeURIComponent(file);
      const content = state.files[path];
      if (content === undefined) {
        return reply(response, 404, { message: "Not Found" });
      }
      const raw = `https://raw.githubusercontent.com/octo/${name}/main/${path}`;
      return reply(response, 200, {
        type: "file",
        path,
        size: content.length,
        content: Buffer.from(content).toString("base64"),
        html_url: `https://github.com/octo/${name}/blob/main/${path}`,
        download_url: data.private ? `${raw}?token=temporary` : raw,
      });
    }
    const list = (items) => replyList(response, url, isEmpty ? [] : items);

    switch (resource) {
      case "":
        return reply(response, 200, data);
      case "pulls": {
        const refs = { head: { ref: "feature" }, base: { ref: "main" } };
        const pulls = [
          item(10, "Add login", refs),
          item(11, "Draft search", { ...refs, draft: true }),
          item(12, "Old change", {
            ...refs,
            state: "closed",
            merged_at: DATE,
          }),
        ];
        const wanted = url.searchParams.get("state");
        return list(
          pulls.filter(({ state }) => wanted === "all" || state === wanted),
        );
      }
      case "commits":
        if (isEmpty) return reply(response, 409, { message: "Empty" });
        return list(
          Array.from({ length: 45 }, (_, index) => ({
            sha: `${index}`.padStart(40, "a"),
            html_url: `https://github.com/octo/${name}/commit/${index}`,
            author: index % 2 ? null : { login: "octo" },
            commit: {
              message: `Commit ${index} of ${name}\n\nDetails`,
              author: { name: "Octo Cat" },
              committer: { date: DATE },
            },
          })),
        );
      case "branches":
        return list([
          { name: "main", commit: { sha: "a".repeat(40) }, protected: true },
          {
            name: "feature",
            commit: { sha: "b".repeat(40) },
            protected: false,
          },
        ]);
      case "tags":
        return list([{ name: "v1.0.0", commit: { sha: "c".repeat(40) } }]);
      case "releases":
        return list([
          {
            id: 30,
            name: "First release",
            tag_name: "v1.0.0",
            html_url: `https://github.com/octo/${name}/releases/tag/v1.0.0`,
            prerelease: false,
            draft: false,
            published_at: DATE,
          },
        ]);
      case "actions/runs":
        return reply(response, 200, {
          workflow_runs:
            name === "web"
              ? [
                  run(42, 1, "success"),
                  run(41, 2, "failure"),
                  run(40, 1, "failure"),
                ]
              : [],
        });
      case "git/trees/HEAD":
        if (isEmpty) return reply(response, 409, { message: "Empty" });
        return reply(response, 200, {
          truncated: false,
          tree: [
            { type: "tree", path: "docs" },
            { type: "blob", path: "src/index.ts", size: 10 },
            { type: "blob", path: "node_modules/a/README.md", size: 10 },
            { type: "blob", path: "docs/huge.md", size: 900_000 },
            ...Object.entries(state.files).map(([path, content]) => ({
              type: "blob",
              path,
              size: content.length,
            })),
          ],
        });
      case "languages":
        return reply(
          response,
          200,
          isEmpty ? {} : { TypeScript: 750, CSS: 250 },
        );
      case "readme": {
        if (isEmpty) return reply(response, 404, { message: "Not Found" });
        const raw = `https://raw.githubusercontent.com/octo/${name}/main/README.md`;
        return reply(response, 200, {
          content: Buffer.from(README).toString("base64"),
          html_url: `https://github.com/octo/${name}/blob/main/README.md`,
          download_url: data.private ? `${raw}?token=temporary` : raw,
        });
      }
      default:
        return reply(response, 404, { message: "Not Found" });
    }
  }

  const server = createServer((request, response) => {
    const url = new URL(request.url, `http://${request.headers.host}`);
    state.requests.push(`${request.method} ${url.pathname}`);
    const token = request.headers.authorization?.split(" ")[1];
    if (token === "limited-token") {
      return reply(
        response,
        403,
        { message: "API rate limit exceeded" },
        { "X-RateLimit-Remaining": "0", "X-RateLimit-Reset": "1900000000" },
      );
    }
    if (token !== VALID_TOKEN) {
      return reply(response, 401, { message: "Bad credentials" });
    }
    if (request.method !== "GET") return reply(response, 405, {});
    if (url.pathname === "/user") {
      return reply(response, 200, { login: "octo", avatar_url: null });
    }
    if (url.pathname === "/user/repos") {
      return replyList(response, url, state.repositories);
    }
    if (url.pathname === "/search/issues") {
      const query = url.searchParams.get("q");
      if (query.includes("octo/restricted")) {
        return reply(response, 422, { message: "Validation Failed" });
      }
      const isMatch = /repo:octo\/(web|api) is:issue state:open/.test(query);
      return reply(response, 200, {
        items: isMatch ? [item(20, "Broken button")] : [],
      });
    }
    const [, name, resource = ""] =
      url.pathname.match(/^\/repos\/octo\/([^/]+)\/?(.*)$/) ?? [];
    return handleRepository(response, url, name, resource);
  });

  return {
    state,
    reset,
    /** Returns the base URL. */
    listen: (port = 0) =>
      new Promise((resolve) =>
        server.listen(port, "127.0.0.1", () =>
          resolve(`http://127.0.0.1:${server.address().port}`),
        ),
      ),
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
