import type React from "react"
import Image, { type ImageProps } from "next/image"

/**
 * An image with an optional dark-theme version: the light one shows in light mode, the dark one in dark mode (the
 * site's theme is a `.dark` class, which an <img> cannot see, so both are in the page and CSS picks one). News covers
 * come in both (Niko, 2026-12-01: "match the theme").
 */
export function ThemedImage({ srcDark, className = "", ...props }: ImageProps & { srcDark?: string }) {
  if (!srcDark) return <Image className={className} {...props} />
  return (
    <>
      <Image className={`${className} dark:hidden`} {...props} />
      <Image className={`${className} hidden dark:block`} {...props} src={srcDark} />
    </>
  )
}

/** The same for a plain <img>, where a component draws one directly. */
export function ThemedImg({
  srcDark,
  className = "",
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement> & { srcDark?: string }) {
  /* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
  if (!srcDark) return <img className={className} {...props} />
  return (
    <>
      <img className={`${className} dark:hidden`} {...props} />
      <img className={`${className} hidden dark:block`} {...props} src={srcDark} />
    </>
  )
  /* eslint-enable @next/next/no-img-element, jsx-a11y/alt-text */
}
