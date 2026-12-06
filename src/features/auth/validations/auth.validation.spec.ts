import { describe, expect, it } from 'vitest';

import { SignUpSchema } from '@/features/auth/validations/auth.validation';

const valid = {
  fullName: 'Nino',
  email: 'nino@example.com',
  password: 'password1',
  age: 18,
  city: 'Tbilisi',
  interests: ['Yoga'],
  timezone: 'Asia/Tbilisi',
  acceptTerms: true,
};

describe('SignUpSchema', () => {
  it('accepts an adult who ticked the Terms/Privacy box', () => {
    expect(SignUpSchema.safeParse(valid).success).toBe(true);
  });

  it('is 18+ only', () => {
    expect(SignUpSchema.safeParse({ ...valid, age: 17 }).success).toBe(false);
  });

  it('requires the Terms/Privacy checkbox', () => {
    expect(SignUpSchema.safeParse({ ...valid, acceptTerms: false }).success).toBe(false);
    const withoutBox: Partial<typeof valid> = { ...valid };
    delete withoutBox.acceptTerms;
    expect(SignUpSchema.safeParse(withoutBox).success).toBe(false);
  });
});
