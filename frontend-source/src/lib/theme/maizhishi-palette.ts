import type { ColorTokens } from './tokens'

export const maizhishiDefaultPrimary = (dark: boolean) => (dark ? '191 66% 68%' : '195 65% 32%')

/** Entry preview: apply the two palettes without replacing Dashboard layout or controls. */
export function maizhishiPalette(
  base: ColorTokens,
  dark: boolean,
  customAccent: boolean
): ColorTokens {
  const foreground = dark ? '200 30% 93%' : '201 43% 20%'
  return {
    ...base,
    background: dark ? '214 46% 12%' : '192 28% 94%',
    foreground,
    card: dark ? '211 40% 17%' : '190 29% 98%',
    'card-foreground': foreground,
    popover: dark ? '213 39% 21%' : '190 25% 99%',
    'popover-foreground': foreground,
    primary: customAccent ? base.primary : maizhishiDefaultPrimary(dark),
    'primary-foreground': customAccent
      ? base['primary-foreground']
      : dark
        ? '214 46% 12%'
        : '190 30% 98%',
    'primary-gradient': 'none',
    secondary: dark ? '211 35% 25%' : '192 30% 88%',
    'secondary-foreground': foreground,
    muted: dark ? '211 34% 23%' : '192 25% 89%',
    'muted-foreground': dark ? '197 24% 72%' : '200 22% 36%',
    accent: customAccent ? base.accent : dark ? '209 35% 27%' : '189 33% 87%',
    'accent-foreground': customAccent ? base['accent-foreground'] : foreground,
    border: dark ? '42 30% 44%' : '42 30% 68%',
    input: dark ? '211 28% 34%' : '192 23% 76%',
    ring: customAccent ? base.ring : maizhishiDefaultPrimary(dark),
  }
}
