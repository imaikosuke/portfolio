import Section from "@/components/common/Section";
import ContactForm from "@/features/Contact/ContactForm";
import { routing } from "@/i18n/routing";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("contact");

  return (
    <main className="container mx-auto px-4 py-16 md:py-24">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-center text-4xl font-bold md:text-5xl">
          {t("title")}
        </h1>
        <Section>
          <div className="mx-auto max-w-2xl">
            <p className="mb-12 text-center text-lg text-zinc-600 dark:text-zinc-400">
              {t("description")}
            </p>

            <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
              <ContactForm />
            </div>
          </div>
        </Section>
      </div>
    </main>
  );
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
