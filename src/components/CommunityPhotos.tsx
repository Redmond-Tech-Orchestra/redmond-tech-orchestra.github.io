import { useMemo } from "react";
import AutoScroll from "embla-carousel-auto-scroll";
import useEmblaCarousel from "embla-carousel-react";

type Photo = { src: string; alt: string };

/** Auto-scrolling community photo carousel. Hydrated as an island. */
export default function CommunityPhotos({ photos }: { photos: Photo[] }) {
  const carouselPhotos = photos.length < 10 ? [...photos, ...photos] : photos;
  const autoScroll = useMemo(
    () =>
      AutoScroll({
        playOnInit:
          typeof window === "undefined" ||
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        speed: 0.4,
        startDelay: 1000,
        stopOnFocusIn: false,
        stopOnInteraction: false,
        stopOnMouseEnter: false,
      }),
    [],
  );
  const [communityPhotosRef] = useEmblaCarousel(
    { align: "start", dragFree: true, loop: true },
    [autoScroll],
  );

  return (
    <div
      className="community-photos"
      ref={communityPhotosRef}
      role="region"
      aria-label="Community photos"
    >
      <div className="community-photos__track">
        {carouselPhotos.map((photo, i) => {
          const photoIndex = i % photos.length;
          const isDuplicate = i >= photos.length;

          return (
            <div
              key={`${photo.src}-${i}`}
              className="community-photo-slide"
              role={isDuplicate ? undefined : "group"}
              aria-label={isDuplicate ? undefined : `Photo ${photoIndex + 1} of ${photos.length}`}
              aria-hidden={isDuplicate || undefined}
            >
              <img
                className="community-photo"
                src={photo.src}
                alt={isDuplicate ? "" : photo.alt}
                loading="lazy"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
