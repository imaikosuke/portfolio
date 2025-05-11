"use client";

import { useEffect, useState } from "react";

interface TypingAnimationProps {
  className?: string;
  cursorClassName?: string;
  deletingSpeed?: number;
  pauseDuration?: number;
  titles: string[];
  typingSpeed?: number;
}

export function TypingAnimation({
  className = "text-xl text-muted-foreground",
  cursorClassName = "animate-blink",
  deletingSpeed = 50,
  pauseDuration = 2000,
  titles,
  typingSpeed = 150,
}: TypingAnimationProps) {
  const typedText = useTypingEffect(
    titles,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
  );

  return (
    <p className={`flex items-center ${className}`}>
      <span className="mr-2">{typedText}</span>
      <span className={cursorClassName}>|</span>
    </p>
  );
}

// タイピングアニメーション用のカスタムフック
function useTypingEffect(
  titles: string[],
  typingSpeed = 150,
  deletingSpeed = 50,
  pauseDuration = 2000,
) {
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (isTyping) {
      // タイピング中
      if (displayText.length < (titles[currentIndex]?.length ?? 0)) {
        timeout = setTimeout(() => {
          setDisplayText(
            titles[currentIndex]?.slice(
              0,
              Math.max(0, displayText.length + 1),
            ) ?? "",
          );
        }, typingSpeed);
      } else {
        // タイピング完了、一時停止
        timeout = setTimeout(() => {
          setIsTyping(false);
        }, pauseDuration);
      }
    } else {
      // 削除中
      if (displayText.length > 0) {
        timeout = setTimeout(() => {
          setDisplayText(
            displayText.slice(0, Math.max(0, displayText.length - 1)),
          );
        }, deletingSpeed);
      } else {
        // 削除完了、次のテキストへ
        setCurrentIndex((prevIndex) => (prevIndex + 1) % titles.length);
        setIsTyping(true);
      }
    }

    return () => clearTimeout(timeout);
  }, [
    displayText,
    currentIndex,
    isTyping,
    titles,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
  ]);

  return displayText;
}
