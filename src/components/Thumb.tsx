import Image, { type ImageProps } from "next/image";
import type { CSSProperties } from "react";

/** The same layout as next/image's `fill`. */
const FILL: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

/**
 * A small photo that fills its box, where the box is about the same size on every screen (a thumbnail, a chip). It
 * offers the browser two files, for normal and sharp screens, where `<Image fill sizes="82px">` would list every width
 * the site makes; with hundreds of thumbnails on a page that was most of the page's weight. `px` is the box's width.
 */
export function Thumb({ px, alt, style, ...rest }: Omit<ImageProps, "fill" | "sizes" | "width" | "height"> & { px: number }) {
  return <Image {...rest} alt={alt} width={px} height={px} style={{ ...FILL, ...style }} />;
}
