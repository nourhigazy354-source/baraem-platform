"use client";
import { useLang } from "@/components/LanguageProvider";
import ReminderBuilder from "@/components/ReminderBuilder";
export default function Page() {
  const { t } = useLang();
  return <main className="wrap"><h1>{t("sec.reminders.t")}</h1><p className="sub">{t("sec.reminders.s")}</p><ReminderBuilder /></main>;
}
