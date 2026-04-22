import { Bot } from "grammy";

export type Poster = {
  send: (text: string) => Promise<void>;
};

export function newPoster(token: string, channelId: string): Poster {
  const bot = new Bot(token);
  return {
    async send(text: string): Promise<void> {
      await bot.api.sendMessage(channelId, text, {
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
      });
    },
  };
}
