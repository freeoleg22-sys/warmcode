import ZAI, { type ZAIConfig } from "z-ai-web-dev-sdk";

/**
 * Данные подключения к ИИ-провайдеру вынесены в .env:
 *   ZAI_BASE_URL — адрес API;
 *   ZAI_API_KEY  — ключ доступа;
 *   ZAI_CHAT_ID / ZAI_USER_ID / ZAI_TOKEN — опциональные заголовки.
 *
 * Если ZAI_BASE_URL и ZAI_API_KEY не заданы, SDK использует свой
 * стандартный конфиг (.z-ai-config) — так проект работает «из коробки».
 */
export function getAiConnection(): ZAIConfig | null {
  const baseUrl = process.env.ZAI_BASE_URL?.trim();
  const apiKey = process.env.ZAI_API_KEY?.trim();

  if (!baseUrl || !apiKey) return null;

  const config: ZAIConfig = { baseUrl, apiKey };

  const chatId = process.env.ZAI_CHAT_ID?.trim();
  const userId = process.env.ZAI_USER_ID?.trim();
  const token = process.env.ZAI_TOKEN?.trim();
  if (chatId) config.chatId = chatId;
  if (userId) config.userId = userId;
  if (token) config.token = token;

  return config;
}

/**
 * Создаёт клиент ИИ: из переменных .env, если данные подключения
 * заданы, иначе через стандартный конфиг SDK.
 */
export async function createAiClient(): Promise<ZAI> {
  const connection = getAiConnection();

  if (connection) {
    // Конструктор SDK типизирован как private, но принимает конфиг —
    // приводим тип, чтобы передать подключение из .env.
    const ConfigurableZAI = ZAI as unknown as new (config: ZAIConfig) => ZAI;
    return new ConfigurableZAI(connection);
  }

  return ZAI.create();
}

function readNumber(value: string | undefined): number | null {
  if (value === undefined || value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Настройки ИИ-консультанта из .env (см. .env.example). */
export function getConsultantOptions() {
  const temperature = readNumber(process.env.AI_CONSULTANT_TEMPERATURE);
  const historyLimit = readNumber(process.env.AI_CONSULTANT_HISTORY_LIMIT);

  return {
    /* Пусто в .env — берём модель по умолчанию у провайдера */
    model: process.env.AI_CONSULTANT_MODEL?.trim() || undefined,
    temperature:
      temperature === null || temperature < 0 || temperature > 1 ? 0.4 : temperature,
    historyLimit:
      historyLimit === null || historyLimit < 1 ? 8 : Math.floor(historyLimit),
  };
}
