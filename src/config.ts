import { z } from "zod";

const ConfigSchema = z.object({
  TG_BOT_TOKEN: z.string().default(""),
  TG_CHANNEL_ID: z.string().default(""),
  SCHEDULE: z.string().default("0 */3 * * *"),
  PORT: z.coerce.number().int().positive().default(8080),
});

export type Config = z.infer<typeof ConfigSchema>;

export function loadConfig(): Config {
  const parsed = ConfigSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error("Ошибка конфигурации:");
    for (const issue of parsed.error.issues) {
      console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exit(1);
  }
  return parsed.data;
}
