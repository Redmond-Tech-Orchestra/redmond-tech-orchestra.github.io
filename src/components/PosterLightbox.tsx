import { useState } from "react";
import Lightbox from "./Lightbox";

type Props = {
  src: string;
  title: string;
};

/** Concert poster thumbnail that opens a full-size lightbox. Hydrated as an island. */
export default function PosterLightbox({ src, title }: Props) {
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
        <img src={src} alt={alt} loading="lazy" itemProp="image" />
      </button>
      {open && <Lightbox src={src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  );
}
