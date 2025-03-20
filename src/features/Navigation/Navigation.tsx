// src/features/Navigation/Navigation.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { useState } from "react";
import { NavigationList } from "@/features/Navigation/NavigationList";

export function Navigation() {
	const [open, setOpen] = useState(false);

	return (
		<div className="flex">
			{/* デスクトップ用サイドナビゲーション - 左側 */}
			<div className="hidden md:flex fixed left-6 top-1/2 -translate-y-1/2 flex-col bg-card rounded-xl shadow-lg p-4 border">
				<NavigationList />
			</div>

			{/* モバイル用トップナビゲーション */}
			<nav className="md:hidden fixed top-0 w-full z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
				<div className="container flex h-16 items-center justify-between">
					<Link href="/" className="font-bold text-xl">
						imaikosuke
					</Link>

					<div className="flex items-center gap-4">
						<Sheet open={open} onOpenChange={setOpen}>
							<SheetTrigger asChild>
								<Button size="icon" variant="outline">
									<Menu className="h-5 w-5" />
								</Button>
							</SheetTrigger>
							<SheetContent side="right">
								<div className="flex flex-col gap-2 mt-8">
									<NavigationList onItemClick={() => setOpen(false)} />
								</div>
							</SheetContent>
						</Sheet>
					</div>
				</div>
			</nav>
		</div>
	);
}
