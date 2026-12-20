# `@workspace/langs`

Single source for shared locale identifiers, language names, locale-aware paths, and translation JSON used by the public Web, Docs, and Trust apps.

## Layout

- `src/index.ts`: `Locale`, `LOCALES`, `LANGUAGE_OPTIONS`, locale validation, and URL helpers.
- `src/web/{en,vi,zh,ja}.json`: portal dictionaries.
- `src/docs/{en,vi,zh,ja}.json`: Docs UI and page dictionaries.
- `src/trust/{en,vi,zh,ja}.json`: Trust Center dictionaries.
- Each app namespace has a `messages.ts` loader and inferred message type.

Apps own their route rendering and business logic. Put reusable strings and locale data here so a route does not grow its own translation maps. Keep all four JSON files in a namespace structurally aligned.

## Usage

```ts
import { getLocale, withLocale, type Locale } from "@workspace/langs";
import { getWebMessages } from "@workspace/langs/web";

const locale: Locale = getLocale(rawLocale);
const messages = await getWebMessages(locale);
const href = withLocale("/products", locale);
```

Use `getLocale` at the app boundary and keep that locale type through the page. Content without an article translation should state which source language is shown.
