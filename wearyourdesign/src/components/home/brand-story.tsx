import { ASSETS } from "@/config/assets";
import { Reveal } from "@/components/shared/reveal";
import { Container } from "@/components/ui/container";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";

export function BrandStory() {
  return (
    <section
      id="brand-story"
      aria-labelledby="brand-story-heading"
      className="border-y border-border bg-soft/40 py-16 sm:py-24"
    >
      <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <div className="relative">
            <ImagePlaceholder
              src={ASSETS.branding.atelierStory}
              label="The WYD Atelier"
              caption="Jaipur · Est. 2025"
              tone="from-[#d9c6a8] to-[#8f744c]"
              aspect="aspect-[4/5]"
              className="rounded-md"
            />
            <p className="mt-4 text-center text-xs uppercase tracking-[0.18em] text-warm-grey">
              Where fashion meets the maker&apos;s eye
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.12} className="lg:col-span-7">
          <p className="wyd-eyebrow">Our story</p>
          <h2
            id="brand-story-heading"
            className="mt-4 font-serif text-3xl font-medium leading-[1.12] tracking-tight text-espresso sm:text-4xl lg:text-5xl"
          >
            Fashion should be worn,{" "}
            <span className="italic text-sand">not just bought.</span>
          </h2>
          <div className="mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-warm-grey sm:text-lg">
            <p>
              WearYourDesign began with a simple frustration: the best clothes
              are the ones that feel like yours. So we built a house where
              editorial design, responsible making and everyday creativity share
              the same wardrobe.
            </p>
            <p>
              Every WYD piece starts on a sketchpad — ours or yours. Our
              community designs feed back into the collection, and our made-to-order
              studio turns one-off ideas into garments you can actually wear.
            </p>
            <p className="font-serif text-xl italic text-espresso">
              Your style is the brief. We handle the rest.
            </p>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
