/** Invalid configuration stops the server at startup, not on first use. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { checkEnvironment } =
      await import("@/core/config/check-environment");
    checkEnvironment();
  }
}
