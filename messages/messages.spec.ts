import {
  isPluralElement,
  isSelectElement,
  isTagElement,
  MessageFormatElement,
  parse,
  TYPE,
} from '@formatjs/icu-messageformat-parser';
import { describe, expect, it } from 'vitest';

import en from './en.json';
import ka from './ka.json';

type Messages = { [key: string]: string | Messages };

const CATALOGS: Record<string, Messages> = { en, ka };

/** Every leaf as "namespace.key.sub" → message. */
function flatten(messages: Messages, prefix = ''): Map<string, string> {
  const result = new Map<string, string>();
  for (const [key, value] of Object.entries(messages)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') result.set(path, value);
    else for (const [nested, text] of flatten(value, path)) result.set(nested, text);
  }
  return result;
}

/** Argument and tag names a message needs, e.g. {count} and <b>. */
function placeholders(elements: MessageFormatElement[], found = new Set<string>()): Set<string> {
  for (const element of elements) {
    if (isTagElement(element)) {
      found.add(`<${element.value}>`);
      placeholders(element.children, found);
      continue;
    }
    if (element.type !== TYPE.literal && element.type !== TYPE.pound) found.add(`{${element.value}}`);
    if (isPluralElement(element) || isSelectElement(element)) {
      for (const option of Object.values(element.options)) placeholders(option.value, found);
    }
  }
  return found;
}

const flat = Object.fromEntries(Object.entries(CATALOGS).map(([locale, messages]) => [locale, flatten(messages)]));

describe('translation catalogs', () => {
  it('have exactly the same keys in every language', () => {
    const [first, ...rest] = Object.keys(flat);
    for (const locale of rest) {
      const missingHere = [...flat[first].keys()].filter((key) => !flat[locale].has(key));
      const missingThere = [...flat[locale].keys()].filter((key) => !flat[first].has(key));
      expect(missingHere, `keys in ${first}.json missing from ${locale}.json`).toEqual([]);
      expect(missingThere, `keys in ${locale}.json missing from ${first}.json`).toEqual([]);
    }
  });

  it('contain no empty messages', () => {
    for (const [locale, messages] of Object.entries(flat)) {
      const empty = [...messages].filter(([, text]) => text.trim() === '').map(([key]) => key);
      expect(empty, `empty messages in ${locale}.json`).toEqual([]);
    }
  });

  it('are valid ICU messages', () => {
    for (const [locale, messages] of Object.entries(flat)) {
      for (const [key, text] of messages) {
        expect(() => parse(text), `${locale}.json → ${key}`).not.toThrow();
      }
    }
  });

  it('use the same placeholders and tags in every language', () => {
    for (const [key, text] of flat.en) {
      const expected = [...placeholders(parse(text))].sort();
      for (const locale of Object.keys(flat).filter((l) => l !== 'en')) {
        const other = flat[locale].get(key);
        if (other === undefined) continue;
        expect([...placeholders(parse(other))].sort(), `${locale}.json → ${key}`).toEqual(expected);
      }
    }
  });
});
