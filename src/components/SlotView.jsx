function isVideo(media) {
  return /\.(mp4|webm|mov)(\?|#|$)/i.test(media);
}

export default function SlotView({ slot, mode }) {
  const media = slot.media || "";
  const video = media && isVideo(media);

  return (
    <div className={`slot slot--${mode}`} data-kind={slot.kind}>
      {slot.kind === "media" && media ? (
        video ? (
          <video
            className="slot__media"
            src={media}
            muted
            loop
            playsInline
            autoPlay={mode === "stage"}
          />
        ) : (
          <img className="slot__media" src={media} alt="" />
        )
      ) : null}

      {slot.kind === "media" && !media ? (
        <span className="slot__placeholder" aria-hidden="true" />
      ) : null}

      <div className="slot__inner">
        {slot.eyebrow ? (
          <p className="slot__eyebrow" data-kid="">
            {slot.eyebrow}
          </p>
        ) : null}
        {slot.title ? (
          <p className="slot__title" data-kid="">
            {slot.title}
          </p>
        ) : null}
        {slot.body ? (
          <p className="slot__body" data-kid="">
            {slot.body}
          </p>
        ) : null}
        {slot.kind === "cta" ? <span className="slot__pill">Start free</span> : null}
      </div>
    </div>
  );
}
