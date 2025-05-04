// src/features/Navigation/Navigation.tsx
"use client";

import { useState, useEffect } from "react";
import { Menu } from "lucide-react";
import { NavigationList } from "@/features/Navigation/NavigationList";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function Navigation() {
	const t = useTranslations("navigation");
	const [isMobile, setIsMobile] = useState(false);

	// Check if we're on the client-side and detect screen size
	useEffect(() => {
		const checkScreenSize = () => {
			setIsMobile(window.innerWidth < 1024); // lg breakpoint
		};

		// Check on initial load
		checkScreenSize();

		// Set up event listener for resize
		window.addEventListener("resize", checkScreenSize);

		// Clean up
		return () => window.removeEventListener("resize", checkScreenSize);
	}, []);

	return (
		<>
			{/* Mobile Navigation with Sheet */}
			{isMobile && (
				<div className="fixed top-4 right-4 z-50">
					<Sheet key="right">
						<SheetTrigger asChild>
							<Button variant="outline" size="icon" aria-label={t("menu")}>
								<Menu className="h-5 w-5" />
							</Button>
						</SheetTrigger>
						<SheetContent side="right" className="w-64 p-0">
							<div className="flex flex-col h-full">
								<div className="flex-1 flex items-center text-center justify-center pt-8">
									<div className="w-full">
										<SheetTitle className="py-4 text-lg font-semibold">
											{t("menu")}
										</SheetTitle>
										<NavigationList />
									</div>
								</div>
							</div>
						</SheetContent>
					</Sheet>
				</div>
			)}

			{/* Desktop Navigation (same as before) */}
			{!isMobile && (
				<div className="fixed left-6 top-1/2 -translate-y-1/2 flex-col bg-card rounded-xl shadow-lg p-4 border">
					<NavigationList />
				</div>
			)}
		</>
	);
}
