import { readJSON, removeKey, writeJSON } from '../lib/storage';

/**
 * Klassquiz som startas från tavelläget. Quizet körs på sin egen sida
 * (/quiz/vard), och den här flaggan ger en knapp tillbaka till tavlan.
 * Flaggan ligger i sessionStorage och försvinner när fliken stängs.
 */
const FROM_BOARD_KEY = 'quiz-fran-tavla';
export const markFromBoard = () => writeJSON(FROM_BOARD_KEY, true, 'session');
export const cameFromBoard = () => readJSON<boolean>(FROM_BOARD_KEY, false, 'session');
export const clearFromBoard = () => removeKey(FROM_BOARD_KEY, 'session');
