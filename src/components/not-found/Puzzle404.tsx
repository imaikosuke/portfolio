"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BOARD_SIZE = 3;
const TILE_COUNT = BOARD_SIZE * BOARD_SIZE; // 9
const BLANK = TILE_COUNT - 1; // 8

function isSolved(tiles: number[]) {
  return tiles.every((t, i) => t === i);
}

function indexToRowCol(index: number) {
  return {
    row: Math.floor(index / BOARD_SIZE),
    col: index % BOARD_SIZE,
  };
}

function isAdjacent(a: number, b: number) {
  const ar = indexToRowCol(a);
  const br = indexToRowCol(b);
  const dr = Math.abs(ar.row - br.row);
  const dc = Math.abs(ar.col - br.col);
  return dr + dc === 1;
}

function countInversions(tiles: number[]) {
  const arr = tiles.filter((t) => t !== BLANK);
  let inv = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i]! > arr[j]!) inv++;
    }
  }
  return inv;
}

function shuffleArray<T>(input: T[]) {
  const a = [...input];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function makeSolvableShuffle() {
  // 3x3: solvable iff inversion count is even (blank row does not matter)
  const base = Array.from({ length: TILE_COUNT }, (_, i) => i);
  let tiles = shuffleArray(base);

  // avoid trivially solved state
  if (isSolved(tiles)) {
    tiles = shuffleArray(base);
  }

  const inv = countInversions(tiles);
  if (inv % 2 === 1) {
    // swap any two non-blank tiles to flip parity
    const idxs = tiles
      .map((t, idx) => ({ t, idx }))
      .filter(({ t }) => t !== BLANK)
      .slice(0, 2)
      .map(({ idx }) => idx);
    if (idxs.length === 2) {
      const i = idxs[0];
      const j = idxs[1];
      if (i !== undefined && j !== undefined) {
        [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
      }
    }
  }

  return tiles;
}

export function Puzzle404() {
  const [tiles, setTiles] = React.useState<number[]>(() =>
    makeSolvableShuffle(),
  );

  const solved = React.useMemo(() => isSolved(tiles), [tiles]);
  const blankIndex = React.useMemo(() => tiles.indexOf(BLANK), [tiles]);

  const tryMoveAtIndex = React.useCallback(
    (tileIndex: number) => {
      if (solved) return;
      if (!isAdjacent(tileIndex, blankIndex)) return;
      setTiles((prev) => {
        const next = [...prev];
        [next[tileIndex], next[blankIndex]] = [
          next[blankIndex]!,
          next[tileIndex]!,
        ];
        return next;
      });
    },
    [blankIndex, solved],
  );

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    containerRef.current?.focus();
  }, []);

  const restart = React.useCallback(() => {
    setTiles(makeSolvableShuffle());
    containerRef.current?.focus();
  }, [setTiles]);

  const onKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (solved) return;
      const { row, col } = indexToRowCol(blankIndex);

      // Move the blank in the pressed direction (swap with tile in that direction if exists)
      let targetIndex: number | null = null;
      if (e.key === "ArrowUp" && row > 0) {
        targetIndex = blankIndex - BOARD_SIZE;
      } else if (e.key === "ArrowDown" && row < BOARD_SIZE - 1) {
        targetIndex = blankIndex + BOARD_SIZE;
      } else if (e.key === "ArrowLeft" && col > 0) {
        targetIndex = blankIndex - 1;
      } else if (e.key === "ArrowRight" && col < BOARD_SIZE - 1) {
        targetIndex = blankIndex + 1;
      }

      if (targetIndex == null) return;
      e.preventDefault();
      tryMoveAtIndex(targetIndex);
    },
    [blankIndex, solved, tryMoveAtIndex],
  );

  return (
    <section className="w-full">
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label="404 sliding puzzle"
        className="bg-card focus-visible:ring-ring/50 relative rounded-xl border p-3 shadow-sm outline-none focus-visible:ring-2"
      >
        <div className="sr-only">
          3x3 sliding puzzle made from the 404 image. Use arrow keys to move the
          empty space.
        </div>

        <div className="relative">
          <div className="grid grid-cols-3 gap-2">
            {tiles.map((t, tileIndex) => {
              const isBlank = t === BLANK;
              const solvedRowCol = indexToRowCol(t);
              const bgPos = `${solvedRowCol.col * 50}% ${solvedRowCol.row * 50}%`;

              // base background style for non-blank tiles
              const baseStyle: React.CSSProperties | undefined = isBlank
                ? undefined
                : {
                    backgroundImage: "url('/404.PNG')",
                    backgroundSize: "300% 300%",
                    backgroundPosition: bgPos,
                    backgroundRepeat: "no-repeat",
                  };

              // staggered delay so tiles appear to join together
              const staggerDelay = `${tileIndex * 40}ms`;

              const tileClass = cn(
                "relative aspect-square w-full rounded-lg border transition-opacity transition-transform duration-700 ease-out select-none",
                "focus-visible:ring-ring/50 focus-visible:ring-2 focus-visible:outline-none",
                isBlank
                  ? "bg-muted/40 border-dashed"
                  : "bg-muted hover:brightness-105 disabled:opacity-100",
                !isBlank &&
                  isAdjacent(tileIndex, blankIndex) &&
                  !solved &&
                  "cursor-pointer",
                // base opacity during normal state
                solved ? "opacity-0" : "opacity-100",
              );

              // Stronger join transform: move tiles toward center cell by 110% per tile step
              const colIndex = tileIndex % BOARD_SIZE;
              const rowIndex = Math.floor(tileIndex / BOARD_SIZE);
              const center = (BOARD_SIZE - 1) / 2;
              const deltaX = (center - colIndex) * 110; // percentage per tile
              const deltaY = (center - rowIndex) * 110;

              const joinTransform = `translate(${deltaX}%, ${deltaY}%) scale(0.9)`;

              const mergedStyle: React.CSSProperties | undefined =
                baseStyle == null
                  ? {
                      transitionDelay: staggerDelay,
                      transform: solved ? joinTransform : undefined,
                    }
                  : {
                      ...baseStyle,
                      transitionDelay: staggerDelay,
                      transform: solved ? joinTransform : undefined,
                    };

              return (
                <button
                  key={`${t}-${tileIndex}`}
                  type="button"
                  onClick={() => tryMoveAtIndex(tileIndex)}
                  disabled={
                    isBlank || solved || !isAdjacent(tileIndex, blankIndex)
                  }
                  aria-label={isBlank ? "Empty space" : `Tile ${t + 1}`}
                  className={tileClass}
                  style={mergedStyle}
                >
                  <span className="sr-only">
                    {isBlank ? "Empty" : `Tile ${t + 1}`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* overlay image that fades/scales in when solved to show the joined image */}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 rounded-lg transition-all duration-700",
              solved ? "scale-100 opacity-100" : "scale-95 opacity-0",
            )}
            style={{
              backgroundImage: "url('/404.PNG')",
              backgroundSize: "100% 100%",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "center",
            }}
          />
        </div>

        {solved ? (
          <div className="bg-muted/50 mt-4 flex flex-col items-center gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-center text-lg font-semibold sm:text-left">
              Puzzle Solved!
            </p>
            <div className="flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row sm:justify-end">
              <Button
                size="lg"
                onClick={restart}
                aria-label="Restart puzzle"
                className="w-full sm:w-auto"
              >
                Restart Puzzle
              </Button>
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/" className="w-full text-center">
                  Go to Home
                </Link>
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
