import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, X, Zap } from 'lucide-react';
import { events } from '../data/portfolioConfig';
import { Icon, SectionHeading, hasImage } from '../components/SharedUI';

function EventGallery({ event, initial, close }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(initial);
  const [failed, setFailed] = useState({});
  const photo = event.photos[index];
  const shift = step => setIndex(i => (i + step + event.photos.length) % event.photos.length);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = old;
      opener?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="gallery-dialog"
      aria-labelledby="gallery-title"
      onCancel={close}
      onClick={e => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={e => {
        if (e.key === 'ArrowRight') shift(1);
        if (e.key === 'ArrowLeft') shift(-1);
      }}
    >
      <div className="gallery-content">
        <div className="gallery-top">
          <div>
            <h2 id="gallery-title">{event.title}</h2>
            <p>{event.subtitle}</p>
          </div>
          <button className="icon-button" type="button" aria-label="Close gallery" onClick={close}>
            <X />
          </button>
        </div>
        {failed[photo.src] ? (
          <p className="gallery-error" role="status">
            This photo could not load. Try another photo using the controls below.
          </p>
        ) : (
          <img
            key={photo.src}
            src={photo.src}
            alt={`${event.title} — photo ${index + 1}`}
            decoding="async"
            onError={() => setFailed(current => ({ ...current, [photo.src]: true }))}
          />
        )}
        <div className="gallery-controls">
          <button className="button secondary" type="button" onClick={() => shift(-1)} aria-label="Previous">←</button>
          <span aria-live="polite">{index + 1} / {event.photos.length}</span>
          <button className="button secondary" type="button" onClick={() => shift(1)} aria-label="Next">→</button>
        </div>
        <p>{event.detail}</p>
      </div>
    </dialog>
  );
}

function EventPhotos({ event }) {
  const [missing, setMissing] = useState([]);
  // Keep gallery indices stable if a thumbnail fails while the dialog is open.
  const [gallery, setGallery] = useState(null);
  const available = event.photos.filter(({ src }) => hasImage(src) && !missing.includes(src));
  return (
    <>
      <div className={`event-photos ${!available.length ? 'no-photos' : ''}`}>
        {available.slice(0, 2).map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            className="event-photo-button"
            style={{
              '--photo-image': `url("${photo.src}")`,
              '--photo-position': photo.objectPosition,
              '--mobile-position': photo.mobileObjectPosition,
            }}
            onClick={() => setGallery({ photos: available, initial: i })}
            aria-label={`Open ${event.title} photo ${i + 1}`}
          >
            <img
              src={photo.src}
              alt={`${event.title} event photo ${i + 1}`}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
              onError={() => setMissing(c => [...c, photo.src])}
            />
            <span>{i === 1 && available.length > 2 ? `+${available.length - 2} more ↗` : 'View photo ↗'}</span>
          </button>
        ))}
        {!available.length && (
          <div className="event-placeholder">
            <Icon name={event.icon} />
            <span>{event.detail}</span>
          </div>
        )}
      </div>
      {gallery && (
        <EventGallery
          event={{ ...event, photos: gallery.photos }}
          initial={gallery.initial}
          close={() => setGallery(null)}
        />
      )}
    </>
  );
}

export default function HackathonsPage() {
  return (
    <section className="page-content" id="hackathons">
      <div className="shell">
        <div className="event-banner">
          <span className="event-banner-icon"><Zap size={23} /></span>
          <p>Good ideas get better <strong>when we build together.</strong></p>
          <a href="#event-cards" className="text-link">Beyond the desk <ArrowDown size={16} /></a>
        </div>
        <SectionHeading
          as="h1"
          eyebrow="HACKATHONS & COMMUNITY"
          title={<>Outside the <span className="serif">editor.</span></>}
        >
          <p className="section-description">
            Late-night builds. Shared ideas.<br />A community that keeps me going.
          </p>
        </SectionHeading>
        <div className="events-grid" id="event-cards">
          {events.map(event => (
            <article className="event-card" key={event.id} data-event={event.id} data-cursor="event">
              <span className="card-light" aria-hidden="true" />
              <div className="event-heading">
                <span className={`event-icon ${event.logo ? `event-icon-logo is-${event.logoTheme || 'dark'}` : ''}`}>
                  {event.logo && hasImage(event.logo) ? (
                    <img
                      src={event.logo}
                      alt={`${event.title} logo`}
                      width="40"
                      height="40"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <Icon name={event.icon} size={23} />
                  )}
                </span>
                <div>
                  <h2>{event.title}</h2>
                  <p>{event.subtitle}</p>
                </div>
                <span className="event-badge">{event.badge}</span>
              </div>
              <EventPhotos event={event} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
