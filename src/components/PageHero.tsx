import type { ReactNode } from "react";
import type { ResponsiveImage } from "../lib/responsiveImage";

type Props = {
  title: string;
  subtitle?: ReactNode;
  /** Build-generated background image (see src/lib/images.ts). */
  image?: ResponsiveImage;
};

export default function PageHero({ title, subtitle, image }: Props) {
  return (
    <section className={"page-hero" + (image ? " page-hero--image" : "")}>
      {image && (
        <img
          className="page-hero__bg"
          {...image}
          alt=""
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      )}
      <div className="container">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  );
}
