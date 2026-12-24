import type { ReactNode } from "react";
import TiltPhoto from "@/components/ui/TiltPhoto";

/** A cake photo filling one side of the screen, the page's content open on the other (same shape as a product page). */
export default function PhotoPage({ src, alt = "", children }: { src: string; alt?: string; children: ReactNode }) {
  return (
    // negative margin cancels the navbar offset, so the photo starts at the top of the screen
    <section className="-mt-[72px] grid md:-mt-[76px] md:grid-cols-[1.1fr_1fr]">
      <div>
        <div className="relative h-[38svh] overflow-hidden md:sticky md:top-0 md:h-screen">
          <TiltPhoto flat priority src={src} alt={alt} sizes="(max-width: 768px) 100vw, 53vw" className="h-full" />
        </div>
      </div>
      <div className="flex flex-col justify-center px-5 pb-12 pt-8 md:min-h-screen md:px-10 md:pb-14 md:pt-28 lg:px-16 xl:pr-24">
        <div className="w-full max-w-xl">{children}</div>
      </div>
    </section>
  );
}
