/**
 * Server settings. Environment variables (or a .env file next to package.json) override these defaults.
 *
 * WARNING: the MySQL credentials below are committed with the code. Keep the GitHub repository PRIVATE,
 * and keep Hostinger "Remote MySQL" access disabled so the database only accepts connections from the server.
 * ADMIN_PASSWORD is intentionally NOT stored here; set it in the server environment or its .env file.
 */
const env = (key: string) => process.env[key] || undefined;

export const getDbConfig = () => ({
  url: env("DATABASE_URL"),
  host: env("DB_HOST") ?? "localhost",
  port: Number(env("DB_PORT") ?? 3306),
  database: env("DB_NAME") ?? "u791407004_DatabseCandle",
  user: env("DB_USER") ?? "u791407004_WorkshopCandle",
  password: env("DB_PASSWORD") ?? "WorkshopDatabse@123",
  /** SQLite file used when no MySQL user is configured (local development). */
  sqlitePath: env("DB_PATH") ?? "backend/candlejar.db",
});

/** MySQL is used when a MySQL user (or DATABASE_URL) is configured. Set DB_DRIVER=sqlite to use the local SQLite file instead. */
export const isMySqlConfigured = () => {
  if (env("DB_DRIVER") === "sqlite") return false;
  const config = getDbConfig();
  return Boolean(config.url || config.user);
};
