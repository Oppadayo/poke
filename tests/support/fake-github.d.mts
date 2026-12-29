interface FakeRepository {
  id: number;
  name: string;
  [field: string]: unknown;
}

export function createFakeGitHub(): {
  state: { requests: string[]; repositories: FakeRepository[] };
  reset(): void;
  listen(port?: number): Promise<string>;
  close(): Promise<void>;
};
