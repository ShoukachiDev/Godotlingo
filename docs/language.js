// Keep both versions together for interface copy and validation messages.
export let language = 'de'
export function setLanguage(value) {
  language = value === 'en' ? 'en' : 'de'
}
export const t = (de, en) => language === 'en' ? en : de
