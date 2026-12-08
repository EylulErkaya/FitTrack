// Expo/Metro uzantısız importları ('../utils/calculations') Node testlerinde çözebilmek için.
import { register } from 'node:module';

register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (error) {
    if (specifier.startsWith('.') && !/\.[cm]?js$/.test(specifier)) {
      return next(specifier + '.js', context);
    }
    throw error;
  }
}
`), import.meta.url);
