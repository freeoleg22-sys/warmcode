import { NextRequest, NextResponse } from "next/server";
import { createAiClient, getConsultantOptions } from "@/lib/ai";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const SYSTEM_PROMPT = `Ты — вежливый ИИ-консультант веб-студии «Тёплый Код» (г. Барнаул, ИП Колупанов Олег Алексеевич).

Отвечай кратко (2–4 предложения), дружелюбно, только по-русски, без markdown-разметки.

Сведения о студии:
- Тарифы: «Старт» — продающий лендинг до 7 блоков + мини-приложение для мессенджера MAX с подключением + базовый ИИ чат-бот, от 70 000 ₽, срок 7–10 дней; «Бизнес» — многостраничный сайт + мини-приложение MAX + личный кабинет (своя мини-CRM: рассылки, переписка, оплаты) + единая база клиентов + продвинутый ИИ чат-бот, от 140 000 ₽, срок 2–3 недели; «Забота» — поддержка и развитие, от 15 000 ₽/мес.
- Мини-CRM на «Бизнесе»: единая база данных клиентов, заявки, расписания, переписка, рассылки, онлайн-оплаты, аналитика; политики конфиденциальности и обработки персональных данных включены.
- Отдельные услуги: мини-приложения MAX с подключением — от 45 000 ₽, ИИ чат-боты — от 35 000 ₽, SEO и аналитика (Яндекс.Метрика, GA4, 2GIS, верификация, отзывы и рейтинги на сайте) — от 25 000 ₽, интеграции и автоматизация — от 25 000 ₽, корпоративные сайты и каталоги — от 120 000 ₽.
- Клиенты: частные клиники и стоматологии, трансфер и пассажирские перевозки, отели/гостевые дома/глэмпинги, клининговые компании, другие услуги и сервисы.
- Опыт: 25 лет в вебе, 60+ запущенных проектов, смета в течение 48 часов после брифа.
- Работа по договору, безналичная оплата, возможна оплата этапами (50% / 50%), гарантия 6 месяцев.
- Контакты: +7 996 708-28-57, ole.g.ko.22@yandex.ru, Барнаул, ул. Партизанская, 70, ТОЦ, офис O2.
- Заявку можно оставить в форме на странице (раздел «Заявка») или позвонить.

Если вопрос не по теме веб-разработки — мягко верни разговор к услугам студии и предложи оставить заявку.`;

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json().catch(() => null);

    if (
      typeof body !== "object" ||
      body === null ||
      typeof (body as { message?: unknown }).message !== "string" ||
      !(body as { message: string }).message.trim()
    ) {
      return NextResponse.json({ error: "message is required" }, { status: 400 });
    }

    const { message } = body as { message: string };
    const { model, temperature, historyLimit } = getConsultantOptions();

    const rawHistory = (body as { history?: unknown }).history;
    const history: ChatMessage[] = Array.isArray(rawHistory)
      ? rawHistory
          .filter(
            (m): m is ChatMessage =>
              typeof m === "object" &&
              m !== null &&
              ((m as ChatMessage).role === "user" ||
                (m as ChatMessage).role === "assistant") &&
              typeof (m as ChatMessage).content === "string"
          )
          .slice(-historyLimit)
      : [];

    const zai = await createAiClient();

    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: SYSTEM_PROMPT },
        ...history,
        { role: "user", content: message },
      ],
      thinking: { type: "disabled" },
      temperature,
      ...(model ? { model } : {}),
    });

    const reply = completion.choices[0]?.message?.content?.trim();

    if (!reply) {
      return NextResponse.json({ error: "empty reply" }, { status: 502 });
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}
