"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Flame, Mail, MapPin, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { MapChooser } from "./MapChooser";
import { SectionHeading } from "./SectionHeading";

const SERVICE_OPTIONS = [
  "Лендинг «Старт» + MAX",
  "Сайт + MAX + мини-CRM «Бизнес»",
  "Мини-приложение MAX",
  "Мини-CRM и личный кабинет",
  "ИИ чат-бот",
  "SEO и аналитика",
  "Доработка существующего сайта",
  "Поддержка «Забота»",
  "Другое",
];

const CONTACTS = [
  {
    icon: Phone,
    label: "Телефон / Telegram",
    value: "+7 996 708-28-57",
    href: "tel:+79967082857",
  },
  {
    icon: Mail,
    label: "Почта для заявок",
    value: "ole.g.ko.22@yandex.ru",
    href: "mailto:ole.g.ko.22@yandex.ru",
  },
  {
    icon: MapPin,
    label: "Офис · открыть на карте",
    value: "Барнаул, ул. Партизанская, 70, ТОЦ, офис O2",
    map: true,
  },
];

/* Куда отправляется заявка: PHP-обработчик на хостинге (общая база).
   Если он недоступен — заявка уходит запасным способом через почтовую программу. */
const REQUEST_ENDPOINT = process.env.NEXT_PUBLIC_REQUEST_ENDPOINT?.trim() || "/request.php";

export function ContactSection() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [service, setService] = useState(SERVICE_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  const sendViaMail = () => {
    const subject = `Заявка с сайта: ${service}`;
    const body = [
      `Имя: ${name.trim()}`,
      `Контакт: ${contact.trim()}`,
      `Услуга: ${service}`,
      message.trim() ? `Сообщение: ${message.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    window.location.href = `mailto:ole.g.ko.22@yandex.ru?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    toast({
      title: "Заявка подготовлена",
      description: "Открываем вашу почтовую программу — письмо уже заполнено.",
    });
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !contact.trim()) {
      toast({
        title: "Заполните обязательные поля",
        description: "Укажите имя и контакт для связи.",
        variant: "destructive",
      });
      return;
    }

    if (!consent) {
      toast({
        title: "Нужно согласие на обработку данных",
        description: "Отметьте согласие с политикой конфиденциальности — без него мы не сможем ответить на заявку.",
        variant: "destructive",
      });
      return;
    }

    if (sending) return;
    setSending(true);

    try {
      const res = await fetch(REQUEST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          service,
          message: message.trim(),
          company: "", /* скрытое поле-ловушка — всегда пустое */
        }),
      });
      const data: unknown = await res.json();
      const id =
        typeof data === "object" && data !== null && "ok" in data && (data as { ok: unknown }).ok === true
          ? Number((data as { id?: unknown }).id ?? 0)
          : 0;

      if (!res.ok || !(id > 0)) throw new Error("request endpoint unavailable");

      toast({
        title: `Заявка №${id} принята`,
        description: "Ответим в течение часа в рабочее время. Смета — за 48 часов.",
      });
      setName("");
      setContact("");
      setMessage("");
      setConsent(false);
    } catch {
      sendViaMail();
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contacts" className="relative overflow-hidden bg-surface py-20 lg:py-28">
      <div className="pointer-events-none absolute -bottom-32 left-1/2 h-[420px] w-[680px] -translate-x-1/2 animate-sun-glow rounded-full bg-orange-500/12 blur-[140px]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Заявка"
          title="Расскажите о своём деле —"
          accent="остальное сделаем мы"
          sub="Бесплатный расчёт за 48 часов. Работаем по договору, по всей России."
        />

        <div className="grid w-full gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Контакты */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col gap-4"
          >
            {CONTACTS.map((c) => {
              const Icon = c.icon;
              const inner = (
                <>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand/20">
                    <Icon className="size-5" />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-xs uppercase tracking-wider text-faint">
                      {c.label}
                    </span>
                    <span className="text-sm font-semibold text-foreground transition-colors group-hover:text-brand">
                      {c.value}
                    </span>
                  </span>
                </>
              );

              if (c.map) {
                return (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setMapOpen(true)}
                    className="group flex w-full items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 card-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {inner}
                    <span
                      aria-hidden="true"
                      className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </button>
                );
              }

              return c.href ? (
                <a
                  key={c.label}
                  href={c.href}
                  className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 card-shadow"
                >
                  {inner}
                </a>
              ) : (
                <div
                  key={c.label}
                  className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 card-shadow"
                >
                  {inner}
                </div>
              );
            })}

            <MapChooser open={mapOpen} onOpenChange={setMapOpen} />

            <div className="mt-2 rounded-2xl border border-brand/25 bg-gradient-to-br from-brand-soft to-transparent p-5">
              <div className="flex items-center gap-2.5">
                <Flame className="size-5 shrink-0 animate-pulse-heart text-brand" />
                <p className="text-sm font-semibold text-foreground">
                  Отвечаем в течение часа в рабочее время
                </p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Работаем по договору, безналичный расчёт, гарантия 6 месяцев на все работы.
              </p>
            </div>
          </motion.div>

          {/* Форма заявки */}
          <motion.form
            onSubmit={onSubmit}
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 card-shadow sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name" className="text-sm font-medium text-foreground">
                  Ваше имя <span className="text-brand">*</span>
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Как к вам обращаться?"
                  required
                  className="h-11 border-border bg-surface text-foreground placeholder:text-faint focus-visible:border-brand/50 focus-visible:ring-brand/20"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="contact" className="text-sm font-medium text-foreground">
                  Телефон или почта <span className="text-brand">*</span>
                </Label>
                <Input
                  id="contact"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="+7 ___ ___-__-__"
                  required
                  className="h-11 border-border bg-surface text-foreground placeholder:text-faint focus-visible:border-brand/50 focus-visible:ring-brand/20"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="service" className="text-sm font-medium text-foreground">
                Что нужно сделать?
              </Label>
              <Select value={service} onValueChange={setService}>
                <SelectTrigger
                  id="service"
                  className="h-11 border-border bg-surface text-foreground focus-visible:border-brand/50 focus-visible:ring-brand/20 [&>span]:text-foreground"
                >
                  <SelectValue placeholder="Выберите услугу" />
                </SelectTrigger>
                <SelectContent className="border-border bg-popover text-foreground">
                  {SERVICE_OPTIONS.map((s) => (
                    <SelectItem
                      key={s}
                      value={s}
                      className="focus:bg-brand-soft focus:text-brand"
                    >
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="message" className="text-sm font-medium text-foreground">
                Пара слов о проекте
              </Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Например: нужна онлайн-запись для стоматологии и бот, который отвечает ночью"
                rows={4}
                className="resize-none border-border bg-surface text-foreground placeholder:text-faint focus-visible:border-brand/50 focus-visible:ring-brand/20"
              />
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                id="consent"
                checked={consent}
                onCheckedChange={(v) => setConsent(v === true)}
                className="mt-0.5 border-border data-[state=checked]:border-brand data-[state=checked]:bg-brand data-[state=checked]:text-[#1a130c]"
              />
              <Label
                htmlFor="consent"
                className="text-xs font-normal leading-relaxed text-muted-foreground"
              >
                Соглашаюсь с{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-brand underline-offset-2 hover:underline"
                >
                  политикой конфиденциальности
                </Link>{" "}
                и даю согласие на обработку персональных данных <span className="text-brand">*</span>
              </Label>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={sending}
              className="h-12 w-full bg-gradient-to-r from-orange-500 to-amber-400 text-base font-bold text-[#1a130c] shadow-xl shadow-orange-500/25 transition-transform hover:scale-[1.01] hover:from-orange-400 hover:to-amber-300 disabled:opacity-60"
            >
              <Send className="size-4.5" />
              {sending ? "Отправляем…" : "Отправить заявку"}
            </Button>

            <p className="text-center text-xs leading-relaxed text-faint">
              Заявка сохраняется в базе студии. Персональные данные обрабатываются
              согласно политике конфиденциальности.
            </p>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
