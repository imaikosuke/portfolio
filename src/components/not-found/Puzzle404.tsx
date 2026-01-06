"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BOARD_SIZE = 3;
const TILE_COUNT = BOARD_SIZE * BOARD_SIZE; // 9
const BLANK_TILE = TILE_COUNT - 1; // 8
const IMAGE_SRC = "/404.png";
const STAGGER_MS = 40;

/**
 * Returns true when all tiles are in their goal positions.
 */
function isSolved(tiles: number[]) {
  return tiles.every((t, i) => t === i);
}

function indexToRowCol(index: number) {
  return {
    row: Math.floor(index / BOARD_SIZE),
    col: index % BOARD_SIZE,
  };
}

/**
 * Returns true if index `a` is orthogonally adjacent to index `b`.
 */
function isAdjacent(a: number, b: number) {
  const ar = indexToRowCol(a);
  const br = indexToRowCol(b);
  const dr = Math.abs(ar.row - br.row);
  const dc = Math.abs(ar.col - br.col);
  return dr + dc === 1;
}

/**
 * Counts inversions ignoring the blank tile.
 * For a 3x3 puzzle, solvable permutations have an even inversion count.
 */
function countInversions(tiles: number[]) {
  const arr = tiles.filter((t) => t !== BLANK_TILE);
  // functional count without mutation
  return arr.reduce((acc, val, idx) => {
    const laterCount = arr.slice(idx + 1).filter((x) => val > x).length;
    return acc + laterCount;
  }, 0);
}

function shuffleArray<T>(input: T[]) {
  // Stable, allocation-based shuffle without using mutable loop variables.
  return [...input]
    .map((v) => ({ v, r: Math.random() }))
    .sort((a, b) => a.r - b.r)
    .map(({ v }) => v);
}

/**
 * Generate an initial base tile array [0..TILE_COUNT-1].
 */
function generateBaseTiles() {
  return Array.from({ length: TILE_COUNT }, (_, i) => i);
}

function ensureNotSolved(tiles: number[]) {
  if (isSolved(tiles)) return shuffleArray(generateBaseTiles());
  return tiles;
}

function fixParityIfNeeded(tiles: number[]) {
  const inv = countInversions(tiles);
  if (inv % 2 === 0) return tiles;
  // find first two non-blank indices immutably (no 'let')
  const nonBlankIndices = tiles.reduce<number[]>((acc, t, idx) => {
    if (t !== BLANK_TILE && acc.length < 2) acc.push(idx);
    return acc;
  }, []);
  if (nonBlankIndices.length === 2) {
    const [i, j] = nonBlankIndices as [number, number];
    const swapped = [...tiles];
    swapped[i] = tiles[j]!;
    swapped[j] = tiles[i]!;
    return swapped;
  }
  return tiles;
}

function makeSolvableShuffle() {
  // 3x3: solvable iff inversion count is even (blank row does not matter)
  const base = generateBaseTiles();
  const shuffled = shuffleArray(base);
  const notSolved = ensureNotSolved(shuffled);
  const finalTiles = fixParityIfNeeded(notSolved);
  return finalTiles;
}

/** Small presentational component for each tile button. Kept in-file for simplicity. */
function TileButton({
  value,
  tileIndex,
  blankIndex,
  tryMoveAtIndex,
  solved,
}: {
  value: number;
  tileIndex: number;
  blankIndex: number;
  tryMoveAtIndex: (i: number) => void;
  solved: boolean;
}) {
  const isBlank = value === BLANK_TILE;
  const solvedRowCol = indexToRowCol(value);
  const bgPos = `${solvedRowCol.col * 50}% ${solvedRowCol.row * 50}%`;

  const baseStyle: React.CSSProperties | undefined = React.useMemo(
    () =>
      isBlank
        ? undefined
        : {
            backgroundImage: `url('${IMAGE_SRC}')`,
            backgroundSize: "300% 300%",
            backgroundPosition: bgPos,
            backgroundRepeat: "no-repeat",
          },
    [isBlank, bgPos],
  );

  const staggerDelay = `${tileIndex * STAGGER_MS}ms`;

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
    solved ? "opacity-0" : "opacity-100",
  );

  const colIndex = tileIndex % BOARD_SIZE;
  const rowIndex = Math.floor(tileIndex / BOARD_SIZE);
  const center = (BOARD_SIZE - 1) / 2;
  const deltaX = (center - colIndex) * 110;
  const deltaY = (center - rowIndex) * 110;
  const joinTransform = `translate(${deltaX}%, ${deltaY}%) scale(0.9)`;

  const mergedStyle: React.CSSProperties | undefined = React.useMemo(() => {
    if (baseStyle == null) {
      return {
        transitionDelay: staggerDelay,
        transform: solved ? joinTransform : undefined,
      };
    }
    return {
      ...baseStyle,
      transitionDelay: staggerDelay,
      transform: solved ? joinTransform : undefined,
    };
  }, [baseStyle, staggerDelay, solved, joinTransform]);

  return (
    <button
      type="button"
      onClick={() => tryMoveAtIndex(tileIndex)}
      disabled={isBlank || solved || !isAdjacent(tileIndex, blankIndex)}
      aria-label={isBlank ? "Empty space" : `Tile ${value + 1}`}
      className={tileClass}
      style={mergedStyle}
    >
      <span className="sr-only">{isBlank ? "Empty" : `Tile ${value + 1}`}</span>
    </button>
  );
}

export function Puzzle404() {
  const [tiles, setTiles] = React.useState<number[]>(() =>
    makeSolvableShuffle(),
  );

  const solved = React.useMemo(() => isSolved(tiles), [tiles]);
  const blankIndex = React.useMemo(() => tiles.indexOf(BLANK_TILE), [tiles]);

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
      const targetIndex: number | null = (() => {
        if (e.key === "ArrowUp" && row > 0) return blankIndex - BOARD_SIZE;
        if (e.key === "ArrowDown" && row < BOARD_SIZE - 1)
          return blankIndex + BOARD_SIZE;
        if (e.key === "ArrowLeft" && col > 0) return blankIndex - 1;
        if (e.key === "ArrowRight" && col < BOARD_SIZE - 1)
          return blankIndex + 1;
        return null;
      })();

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
            {tiles.map((t, tileIndex) => (
              <TileButton
                key={`${t}-${tileIndex}`}
                value={t}
                tileIndex={tileIndex}
                blankIndex={blankIndex}
                tryMoveAtIndex={tryMoveAtIndex}
                solved={solved}
              />
            ))}
          </div>

          {/* overlay image that fades/scales in when solved to show the joined image */}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 rounded-lg transition-all duration-700",
              solved ? "scale-100 opacity-100" : "scale-95 opacity-0",
            )}
            style={{
              backgroundImage: `url('${IMAGE_SRC}')`,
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
                className="w-full cursor-pointer sm:w-auto"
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
