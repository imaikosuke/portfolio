"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import type { ContactFormValues } from "./schema";
import { contactFormSchema } from "./schema";

type ContactFormResponse = {
  id: string;
  error?: string;
};

async function sendContactForm(
  data: ContactFormValues,
): Promise<ContactFormResponse> {
  const response = await fetch("/api/contact-email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Portfolio Contact <onboarding@imaikosuke.com>",
      to: "imaikosuke2@gmail.com",
      name: data.name,
      email: data.email,
      message: data.message,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to send contact form");
  }

  return response.json() as Promise<ContactFormResponse>;
}

export default function ContactForm() {
  const t = useTranslations("contact");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    message?: string;
    status: "error" | "idle" | "success";
  }>({ status: "idle" });

  const form = useForm<ContactFormValues>({
    defaultValues: {
      email: "",
      message: "",
      name: "",
    },
    resolver: zodResolver(contactFormSchema),
  });

  async function onSubmit(data: ContactFormValues) {
    setIsSubmitting(true);
    setFormStatus({ status: "idle" });

    try {
      const result = await sendContactForm(data);

      if (result.id) {
        setFormStatus({
          message: t("formSubmitSuccess"),
          status: "success",
        });
        form.reset();
      } else {
        setFormStatus({
          message: t("formSubmitError"),
          status: "error",
        });
      }
    } catch {
      setFormStatus({
        message: t("formSubmitError"),
        status: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-medium">
                {t("formName")}
              </FormLabel>
              <FormControl>
                <Input
                  className="transition-all focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                  placeholder={t("formNamePlaceholder")}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-medium">
                {t("formEmail")}
              </FormLabel>
              <FormControl>
                <Input
                  className="transition-all focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                  placeholder={t("formEmailPlaceholder")}
                  type="email"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-medium">
                {t("formMessage")}
              </FormLabel>
              <FormControl>
                <Textarea
                  className="min-h-[150px] resize-none transition-all focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                  placeholder={t("formMessagePlaceholder")}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {formStatus.status !== "idle" && (
          <div
            className={`rounded-lg p-4 transition-all duration-300 ease-in-out ${
              formStatus.status === "success"
                ? "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-300"
                : "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300"
            }`}
          >
            <div className="flex items-center gap-2">
              {formStatus.status === "success" ? (
                <CheckCircle className="h-5 w-5" />
              ) : (
                <AlertCircle className="h-5 w-5" />
              )}
              <p>{formStatus.message}</p>
            </div>
          </div>
        )}

        <Button
          className="w-full hover:cursor-pointer sm:w-auto"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("formSubmitting")}
            </>
          ) : (
            t("formSubmit")
          )}
        </Button>
      </form>
    </Form>
  );
}
