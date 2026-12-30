interface FakeRepository {
  id: number;
  name: string;
  [field: string]: unknown;
}

export function createFakeGitHub(): {
  state: {
    requests: string[];
    repositories: FakeRepository[];
    files: Record<string, string>;
  };
  reset(): void;
  listen(port?: number): Promise<string>;
  close(): Promise<void>;
};
