import recent from "./recent-stories.json";
import instagram from "./archive.json";
import { Camera } from "lucide-react";
import { Cat, adoptedPhotos, photos } from "./content";
export type Memory = {
  image: string | number;
  alt?: string;
  posted?: string;
  post?: string;
  happyStory?: string;
};
// These are months of publication. The family handover dates aren't known.
const sources: Record<number, [string, string]> = {
  1: ["2026-12", "DgpkTJ1GBa1"],
  14: ["2026-12", "Dgm23RvmMbJ"],
  2: ["2026-12", "DghrmZomFmP"],
  3: ["2026-11", "DgKjNC_mDDt"],
  4: ["2026-11", "Df9rdjaEq5R"],
  8: ["2026-11", "DfpMLaImHdh"],
  9: ["2026-10", "De_ubGHGJ0h"],
};
export function memories(profiles: Cat[]): Memory[] {
  const archive = adoptedPhotos.map((image) => {
    const [posted, slug] = sources[image] || [];
    return {
      image,
      happyStory: (recent as Record<string, string>)[image],
      posted,
      post: slug
        ? "https://www.instagram.com/catadoptdelhi/p/" + slug + "/"
        : undefined,
    };
  });
  return [
    ...profiles.filter((c) => c.status === "adopted"),
    ...archive,
    ...(instagram as [string, string, string, string, string?][]).map(
      ([image, posted, post, alt, happyStory]) => ({
        image,
        posted,
        post,
        alt,
        happyStory,
      }),
    ),
  ].sort((a, b) => (b.posted || "").localeCompare(a.posted || ""));
}
function monthLabel(month?: string) {
  if (!month) return "More happy tails";
  return new Date(month + "-01T12:00:00Z").toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}
export function Source({ entry }: { entry: Memory }) {
  return entry.post ? (
    <a
      className="sourceLink"
      href={entry.post}
      target="_blank"
      rel="noreferrer"
    >
      <Camera size={17} />
      View Instagram post
    </a>
  ) : null;
}
export function Timeline({
  entries,
  show,
  photo,
}: {
  entries: Memory[];
  show: (i: number) => void;
  photo: (id: number | string, alt?: string) => React.ReactNode;
}) {
  const months = [...new Set(entries.map((item) => item.posted || ""))];
  return (
    <div className="timeline">
      {months.map((month) => (
        <section className="era" key={month}>
          <h3>{monthLabel(month)}</h3>
          <div className="monthGrid">
            {entries.map(
              (item, i) =>
                (item.posted || "") === month && (
                  <article key={item.image}>
                    <button
                      className="frame"
                      onClick={() => show(i)}
                      aria-label={
                        "Enlarge " +
                        (item.alt ||
                          photos[Number(item.image)] ||
                          "adopted cat photo " + (i + 1))
                      }
                    >
                      {photo(item.image, item.alt)}
                    </button>
                    {item.happyStory && <p>{item.happyStory}</p>}
                    <Source entry={item} />
                  </article>
                ),
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
