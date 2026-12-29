/**
 * A place to type or choose, as in tecxmate/design BRAND.md: 48 high with a corner of 12 and 16px text, a grey line all
 * round, and while it is in use a 2px brand purple line. That line is drawn inside the box, so nothing beside the field
 * can cut it off. Every field on the site takes this one.
 */
export const FIELD =
  "h-12 w-full min-w-0 rounded-lg border border-control bg-card px-[15px] text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:shadow-[inset_0_0_0_1px_hsl(var(--primary))] disabled:cursor-not-allowed disabled:opacity-50"
/** The same for several lines of text. */
export const FIELD_AREA = `${FIELD.replace("h-12", "min-h-24")} block resize-y py-[11px]`
