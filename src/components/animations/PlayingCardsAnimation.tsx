"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

type CardSuit = "spades" | "hearts" | "diamonds" | "clubs";
type CardValue = "A" | "K" | "Q" | "J";

interface Card {
  suit: CardSuit;
  value: CardValue;
}

const PlayingCardsFanAnimation = () => {
  const containerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const rect = (
        containerRef.current as HTMLElement
      ).getBoundingClientRect();
      const scrollThreshold = window.innerHeight * 0.7;

      setIsOpen(rect.top < scrollThreshold);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // 初期状態のチェック

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // カードの配置と回転の設定
  const cardVariants = {
    closed: (i: number) => ({
      rotateZ: 0,
      x: 0,
      transition: {
        duration: 0.7,
        ease: "easeInOut",
        delay: i * 0.08,
      },
    }),
    open: (i: number) => ({
      rotateZ: i === 0 ? -25 : i === 1 ? -15 : i === 2 ? 5 : 15,
      x: i === 0 ? -40 : i === 1 ? -15 : i === 2 ? 15 : 40,
      transition: {
        duration: 0.7,
        ease: "easeOut",
        delay: i * 0.08,
      },
    }),
  };

  // カードの種類
  const cardTypes: Card[] = [
    { suit: "spades", value: "A" },
    { suit: "hearts", value: "K" },
    { suit: "diamonds", value: "Q" },
    { suit: "clubs", value: "J" },
  ];

  // スーツの記号をUnicode文字で表現
  const suitSymbols: Record<CardSuit, string> = {
    spades: "♠",
    hearts: "♥",
    diamonds: "♦",
    clubs: "♣",
  };

  // スーツの色
  const suitColors: Record<CardSuit, string> = {
    spades: "text-black",
    hearts: "text-red-500",
    diamonds: "text-red-500",
    clubs: "text-black",
  };

  return (
    <div ref={containerRef} className="relative mx-auto h-36 w-28">
      {cardTypes.map((card, i) => (
        <motion.div
          key={i}
          className="absolute top-0 left-0 flex h-36 w-28 flex-col items-center justify-between rounded-lg border border-gray-200 bg-white shadow-xl"
          style={{
            transformOrigin: "bottom center",
            zIndex: i,
            padding: "0.5rem",
          }}
          custom={i}
          variants={cardVariants}
          animate={isOpen ? "open" : "closed"}
        >
          {/* カードの左上 */}
          <div className={`self-start ${suitColors[card.suit]} mt-1`}>
            <div className="text-base leading-none font-bold">{card.value}</div>
            <div className="text-lg leading-none">{suitSymbols[card.suit]}</div>
          </div>

          {/* カードの中央 */}
          <div className={`text-3xl ${suitColors[card.suit]} my-auto`}>
            {suitSymbols[card.suit]}
          </div>

          {/* カードの右下 */}
          <div className={`rotate-180 self-end ${suitColors[card.suit]} mb-1`}>
            <div className="text-base leading-none font-bold">{card.value}</div>
            <div className="text-lg leading-none">{suitSymbols[card.suit]}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default PlayingCardsFanAnimation;
