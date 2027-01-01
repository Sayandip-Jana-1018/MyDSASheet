/** The glass engine can draw metal coins. This site has none, so the metal is always "none". */
export function finishMetal(_id: string | null | undefined): { low: number[]; high: number[]; amount: number } {
  return { low: [0, 0, 0], high: [0, 0, 0], amount: 0 };
}
