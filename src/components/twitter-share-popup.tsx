"use client";

import { useEffect, useState } from "react";
import { XIcon } from "@/components/social-icon/x-icon";
import { isTwitterInAppBrowser } from "@/lib/utils";
import { Bookmark, ChevronDown, Heart, Repeat2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

// アニメーションバリアント定義
const containerVariants = {
  hidden: {
    opacity: 0,
    scale: 0.5,
    y: 32,
    transition: {
      duration: 0.5,
      ease: [0.36, 0, 0.66, -0.56] as [number, number, number, number],
    },
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.34, 1.56, 0.64, 1] as [number, number, number, number],
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const iconVariants = {
  hidden: {
    opacity: 0,
    scale: 0,
    rotate: 0,
  },
  visible: (rotate: number) => ({
    opacity: 1,
    scale: 1,
    rotate,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 20,
    },
  }),
};

const arrowVariants = {
  hidden: {
    opacity: 0,
    y: -10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.8,
      duration: 0.3,
      repeat: Infinity,
      repeatType: "reverse" as const,
      repeatDelay: 0.5,
    },
  },
};

export function TwitterSharePopup() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // X(Twitter)アプリ内のブラウザではない場合は表示しない
    if (!isTwitterInAppBrowser()) {
      return;
    }

    // スクロール位置を監視
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = window.innerHeight;

      // ページの95%以上スクロールされたら表示
      const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

      setIsVisible(scrollPercentage >= 0.95);
    };

    window.addEventListener("scroll", handleScroll);

    // 初回レンダリング時にもチェック（すでに下までスクロールされている場合）
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <div className="fixed inset-x-0 bottom-0 z-60 flex items-end justify-center pb-16 lg:hidden">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="bg-card border-border relative flex flex-col items-center gap-1 rounded-3xl border px-6 py-5 shadow-2xl"
          >
            {/* メインコンテンツ */}
            <div className="flex items-center gap-5">
              {/* テキスト */}
              <span className="text-card-foreground flex items-center gap-2 text-xl font-semibold">
                Share on <XIcon className="text-card-foreground h-6 w-6" />
              </span>

              {/* アイコン */}
              <div className="flex items-center gap-3">
                {/* リポストアイコン（緑）*/}
                <motion.div
                  variants={iconVariants}
                  custom={15}
                  className="group flex items-center justify-center"
                >
                  <Repeat2 className="h-9 w-9 text-green-500 dark:text-green-400" />
                </motion.div>

                {/* いいねアイコン（ピンク）*/}
                <motion.div
                  variants={iconVariants}
                  custom={-12}
                  className="group flex items-center justify-center"
                >
                  <Heart className="h-9 w-9 fill-pink-500 text-pink-500 dark:fill-pink-400 dark:text-pink-400" />
                </motion.div>

                {/* ブックマークアイコン（青） */}
                <motion.div
                  variants={iconVariants}
                  custom={8}
                  className="group flex items-center justify-center"
                >
                  <Bookmark className="h-9 w-9 text-blue-400 dark:text-blue-300" />
                </motion.div>
              </div>
            </div>

            {/* 下向き矢印 */}
            <motion.div
              variants={arrowVariants}
              className="relative -mt-0.5 flex items-center justify-center"
            >
              <ChevronDown className="text-muted-foreground h-4 w-4" />
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
