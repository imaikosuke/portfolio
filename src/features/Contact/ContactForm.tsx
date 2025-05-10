"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle, Loader2, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { contactFormSchema, type ContactFormValues } from "./schema";
import { sendContactForm } from "./actions";

export default function ContactForm() {
	const t = useTranslations("contact");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [formStatus, setFormStatus] = useState<{
		status: "idle" | "success" | "error";
		message?: string;
	}>({ status: "idle" });

	const form = useForm<ContactFormValues>({
		resolver: zodResolver(contactFormSchema),
		defaultValues: {
			name: "",
			email: "",
			message: "",
		},
	});

	async function onSubmit(data: ContactFormValues) {
		setIsSubmitting(true);
		setFormStatus({ status: "idle" });

		try {
			const result = await sendContactForm(data);

			if (result.success) {
				setFormStatus({
					status: "success",
					message: t("formSubmitSuccess"),
				});
				form.reset();
			} else {
				setFormStatus({
					status: "error",
					message: result.error || t("formSubmitError"),
				});
			}
		} catch {
			setFormStatus({
				status: "error",
				message: t("formSubmitError"),
			});
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
				<FormField
					control={form.control}
					name="name"
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t("formName")}</FormLabel>
							<FormControl>
								<Input placeholder={t("formNamePlaceholder")} {...field} />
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
							<FormLabel>{t("formEmail")}</FormLabel>
							<FormControl>
								<Input type="email" placeholder={t("formEmailPlaceholder")} {...field} />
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
							<FormLabel>{t("formMessage")}</FormLabel>
							<FormControl>
								<Textarea
									placeholder={t("formMessagePlaceholder")}
									className="min-h-[150px]"
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				{formStatus.status !== "idle" && (
					<div
						className={`p-4 rounded-md ${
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

				<Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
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
