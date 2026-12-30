/** Shared timing, in seconds. Keep in step with src/styles/tokens.css. */
export const time = { react: 0.2, ui: 0.6, reveal: 1.25 } as const;
export const ease = { settle: 'expo.out', move: 'power2.inOut' } as const;
/** The layout for phones and tablets: one column. Everything below 1024 px, also a phone held sideways. The styles use the same rule. */
export const phone = '(max-width: 63.99rem)';
