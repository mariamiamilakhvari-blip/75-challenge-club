import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { zodErrorMessage } from '@/shared/hooks/use-zod-errors';

// echoes the key and values so the mapping is visible without loading a catalog
const t = ((key: string, values?: Record<string, number>) => (values ? `${key}:${JSON.stringify(values)}` : key)) as Parameters<
  typeof zodErrorMessage
>[1];

const firstMessage = (schema: z.ZodType, value: unknown) => {
  const result = schema.safeParse(value, { error: (issue) => zodErrorMessage(issue, t) });
  return result.success ? null : result.error.issues[0].message;
};

describe('zodErrorMessage', () => {
  it('words string length errors', () => {
    expect(firstMessage(z.string().min(2), 'a')).toBe('tooShort:{"min":2}');
    expect(firstMessage(z.string().min(1), '')).toBe('required');
    expect(firstMessage(z.string().max(3), 'abcd')).toBe('tooLong:{"max":3}');
  });

  it('words number and array limits', () => {
    expect(firstMessage(z.number().min(13), 5)).toBe('tooSmall:{"min":13}');
    expect(firstMessage(z.number().max(100), 101)).toBe('tooBig:{"max":100}');
    expect(firstMessage(z.array(z.string()).min(1), [])).toBe('tooFew:{"min":1}');
    expect(firstMessage(z.array(z.string()).max(1), ['a', 'b'])).toBe('tooMany:{"max":1}');
  });

  it('words email, missing and wrong-type values', () => {
    expect(firstMessage(z.string().email(), 'nope')).toBe('email');
    expect(firstMessage(z.number(), undefined)).toBe('required');
    expect(firstMessage(z.number(), Number.NaN)).toBe('number');
    expect(firstMessage(z.string().regex(/a/), 'b')).toBe('invalid');
  });
});
