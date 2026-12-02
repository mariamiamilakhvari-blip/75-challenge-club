import { NextRequest, NextResponse } from 'next/server';

import { saveLanguageService } from '@/features/profile/service/language.service';
import { LanguageSchema } from '@/features/profile/validations/profile.validation';
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from '@/shared/const/locale.const';
import { sessionReader } from '@/shared/lib/session';
import { validateBody } from '@/shared/middleware/validate-body';

// Works signed out too (public pages): then only the cookie is set.
export async function PUT(req: NextRequest) {
  try {
    const validated = await validateBody(req, LanguageSchema);
    if (validated instanceof NextResponse) return validated;

    const userId = await sessionReader.currentUserId();
    const { data, status } = userId ? await saveLanguageService(userId, validated.data) : { data: validated.data, status: 200 };

    const res = NextResponse.json(data, { status });
    if (status === 200) {
      res.cookies.set(LOCALE_COOKIE, validated.data.language, { path: '/', maxAge: LOCALE_COOKIE_MAX_AGE, sameSite: 'lax' });
    }
    return res;
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
