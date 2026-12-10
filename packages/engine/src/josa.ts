/** 한글 조사: 마지막 글자 받침 유무로 고른다 */
const hasBatchim = (word: string): boolean => {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  return c >= 0 && c < 11172 && c % 28 !== 0;
};
/** 받침 있으면 '은', 없으면 '는' */
export const eunNeun = (w: string) => (hasBatchim(w) ? "은" : "는");
/** 받침 있으면 '을', 없으면 '를' */
export const eulReul = (w: string) => (hasBatchim(w) ? "을" : "를");
