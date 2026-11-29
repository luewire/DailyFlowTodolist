export const IS_DEMO_MODE =
  process.env.NEXT_PUBLIC_USE_MOCK === 'true' ||
  !process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
