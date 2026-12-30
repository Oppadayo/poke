/** Lowercase without accents, so searches in Portuguese match either way. */
export function foldText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
