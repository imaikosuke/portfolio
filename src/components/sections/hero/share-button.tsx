"use client";

import { useState } from "react";
import { LineIcon, XIcon } from "@/components/social-icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Check, Copy, Share2 } from "lucide-react";

export function ShareButton() {
  const [copied, setCopied] = useState(false);
  const siteUrl = "https://imaikosuke.com";
  const shareText = "Portfolio by @imaikosuke_ ";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  const shareLinks = {
    x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(siteUrl)}&text=${encodeURIComponent(shareText)}`,
    line: `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(siteUrl)}`,
  };

  return (
    <Tooltip open={copied || undefined}>
      <DropdownMenu>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground rounded-full"
            >
              {copied ? (
                <Check className="size-5" />
              ) : (
                <Share2 className="size-5" />
              )}
              <span className="sr-only">Share</span>
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <DropdownMenuContent align="start" side="top" sideOffset={8}>
          <DropdownMenuItem onClick={handleCopy} className="cursor-pointer">
            <Copy className="size-4" />
            <span>Copy URL</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild className="cursor-pointer">
            <a href={shareLinks.x} target="_blank" rel="noreferrer">
              <XIcon className="size-4" />
              <span>Share on X</span>
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer">
            <a href={shareLinks.line} target="_blank" rel="noreferrer">
              <LineIcon className="size-4" />
              <span>Share on LINE</span>
            </a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <TooltipContent side="top" sideOffset={8}>
        {copied ? "Copied!" : "Share"}
      </TooltipContent>
    </Tooltip>
  );
}
