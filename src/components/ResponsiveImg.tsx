import type { ImgHTMLAttributes } from "react";
import type { ResponsiveImage } from "../lib/responsiveImage";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "sizes"> & {
  image: ResponsiveImage;
  alt: string;
};

/** `<img>` with build-generated srcset/sizes and intrinsic dimensions. Lazy by default. */
export default function ResponsiveImg({ image, alt, loading = "lazy", decoding = "async", ...rest }: Props) {
  return (
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={image.sizes}
      width={image.width}
      height={image.height}
      alt={alt}
      loading={loading}
      decoding={decoding}
      {...rest}
    />
  );
}
