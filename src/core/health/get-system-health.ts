export interface SystemHealth {
  status: "ok" | "error";
  checks: { database: "up" | "down" };
}

interface Dependencies {
  pingDatabase: () => Promise<void>;
  onError?: (error: unknown) => void;
}

export async function getSystemHealth({
  pingDatabase,
  onError,
}: Dependencies): Promise<SystemHealth> {
  try {
    await pingDatabase();
    return { status: "ok", checks: { database: "up" } };
  } catch (error) {
    onError?.(error);
    return { status: "error", checks: { database: "down" } };
  }
}
