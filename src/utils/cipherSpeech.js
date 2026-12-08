import { CIPHER_SYMBOLS } from '../engines/cipherEngine';

export function cipherTextForSpeech(text) {
  return CIPHER_SYMBOLS.reduce(
    (spoken, symbol, index) => spoken.split(symbol).join(`şifre sembolü ${index + 1}`),
    String(text || '')
  )
    .replace(/=/g, ' eşittir ')
    .replace(/→/g, ' olur; ');
}
