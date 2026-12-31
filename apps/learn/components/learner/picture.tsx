/** What a child shows as their picture: a TerraLearn character, or their own photo. */
export type LearnerPicture = { kind: "character"; character: string } | { kind: "photo"; src: string };

export const characterSrc = (character: string) => `/mascots/${character}.webp`;

/** The small round picture in the header. */
export function Avatar({ picture }: { picture: LearnerPicture }) {
  return (
    <span className="lav" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {picture.kind === "photo" ? <img src={picture.src} alt="" /> : <img className="char" src={characterSrc(picture.character)} alt="" />}
    </span>
  );
}
