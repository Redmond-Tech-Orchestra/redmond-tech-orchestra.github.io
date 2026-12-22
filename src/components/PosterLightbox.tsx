import { useState } from "react";
import Lightbox from "./Lightbox";
import ResponsiveImg from "./ResponsiveImg";
import type { ResponsiveImage } from "../lib/responsiveImage";

type Props = {
  /** Card-sized responsive thumbnail. */
  thumb: ResponsiveImage;
  /** Full-resolution poster, only requested when the lightbox opens. */
  full: string;
  title: string;
};

/** Concert poster thumbnail that opens a full-size lightbox. Hydrated as an island. */
export default function PosterLightbox({ thumb, full, title }: Props) {
  const [open, setOpen] = useState(false);
  const alt = title + " poster";
  return (
    <>
      <button
        type="button"
        className="poster"
        onClick={() => setOpen(true)}
        aria-label={"View " + title + " poster full size"}
      >
        <ResponsiveImg image={thumb} alt={alt} itemProp="image" />
      </button>
      {open && <Lightbox src={full} alt={alt} onClose={() => setOpen(false)} />}
    </>
  );
}
