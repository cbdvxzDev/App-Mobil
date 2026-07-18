import { getLocales } from 'expo-localization';
import es from './es.json';
import en from './en.json';
import pt from './pt.json';
import de from './de.json';

// Definición de idiomas soportados
export type SupportedLanguage = 'es' | 'en' | 'pt' | 'de';

// Tipado dinámico basado en el archivo español (base)
type DeepKeys<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? DeepKeys<T[K], `${Prefix}${K}.`>
    : `${Prefix}${K}`;
}[keyof T & string];

type TranslationKey = DeepKeys<typeof es>;

// Diccionario de traducciones
const translations: Record<SupportedLanguage, any> = { es, en, pt, de };

// Función para detectar el idioma del dispositivo o usar el fallback
const getInitialLanguage = (): SupportedLanguage => {
  try {
    const locale = getLocales()[0]?.languageCode;
    // Si el idioma del sistema está en nuestra lista, lo usamos; si no, español.
    if (locale && ['es', 'en', 'pt', 'de'].includes(locale)) {
      return locale as SupportedLanguage;
    }
    return 'es';
  } catch {
    return 'es';
  }
};

let currentLang: SupportedLanguage = getInitialLanguage();

/**
 * Función t: Traduce una clave al idioma actual.
 * @param key Clave de traducción (ej: 'home.greeting_morning')
 * @param vars Variables para reemplazar en el texto (ej: {{days}})
 */
export function t(key: TranslationKey, vars?: Record<string, string | number>): string {
  const keys = key.split('.');
  
  // Intentar obtener el valor en el idioma actual
  let value: any = translations[currentLang];
  for (const k of keys) {
    value = value?.[k];
  }

  // Fallback: Si no existe en el idioma actual, buscar en español
  if (value === undefined) {
    value = translations['es'];
    for (const k of keys) {
      value = value?.[k];
    }
  }

  // Si después del fallback sigue sin existir, mostrar la clave
  let result = String(value ?? key);

  // Reemplazo de variables {{variable}}
  if (vars) {
    for (const [varKey, varVal] of Object.entries(vars)) {
      result = result.replace(new RegExp(`{{${varKey}}}`, 'g'), String(varVal));
    }
  }

  return result;
}

/**
 * Cambia el idioma de la aplicación en tiempo de ejecución.
 */
export function setLanguage(lang: SupportedLanguage) {
  currentLang = lang;
}

/**
 * Obtiene el código del idioma que se está usando actualmente.
 */
export function getCurrentLanguage(): SupportedLanguage {
  return currentLang;
}