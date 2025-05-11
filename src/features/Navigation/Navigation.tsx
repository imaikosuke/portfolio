// src/features/Navigation/Navigation.tsx
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NavigationList } from "@/features/Navigation/NavigationList";
import { Menu } from "lucide-react";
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
              <Button aria-label={t("menu")} size="icon" variant="outline">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent className="w-64 p-0" side="right">
              <div className="flex h-full flex-col">
                <div className="flex flex-1 items-center justify-center pt-8 text-center">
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
        <div className="bg-card fixed top-1/2 left-6 -translate-y-1/2 flex-col rounded-xl border p-4 shadow-lg">
          <NavigationList />
        </div>
      )}
    </>
  );
}
