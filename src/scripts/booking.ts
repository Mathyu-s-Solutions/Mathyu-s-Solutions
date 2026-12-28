/**
 * Calendly's calendar inside our own page. Its script comes from another site, so it is
 * fetched only when someone is about to book: the contact section gets close, or a
 * "book a meeting" button is touched. The box keeps a plain link to Calendly
 * (Booking.astro) for when the calendar can't load.
 */
const WIDGET = 'https://assets.calendly.com/assets/external/widget.js';

type Calendly = {
  initInlineWidget(options: {
    url: string;
    parentElement: HTMLElement;
    prefill?: { customAnswers?: { a1?: string } };
    utm?: Record<string, string>;
  }): void;
};

let widget: Promise<Calendly> | undefined;

export function loadWidget(): Promise<Calendly> {
  widget ??= new Promise<Calendly>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = WIDGET;
    s.async = true;
    s.onload = () => {
      const api = (window as unknown as { Calendly?: Calendly }).Calendly;
      if (api) resolve(api);
      else reject(new Error('Calendly did not start'));
    };
    s.onerror = () => {
      s.remove();
      widget = undefined; // the next try asks for it again
      reject(new Error('Calendly could not load'));
    };
    document.head.appendChild(s);
  });
  return widget;
}

/**
 * Shows the calendar in `box`. `source` tells Mathyu which button brought the booking (Calendly
 * keeps it as utm_campaign) and `note` starts the answer to Calendly's first question.
 */
export async function showCalendar(box: HTMLElement, source: string, note = ''): Promise<void> {
  // Reopening from the same button keeps the date already picked.
  const key = `${source}|${note}`;
  if (box.dataset.shown === key) return;
  box.dataset.shown = key;
  try {
    const calendly = await loadWidget();
    if (box.dataset.shown !== key) return;
    const url = new URL(box.dataset.url ?? '');
    // On a phone the meeting details push the days off the screen.
    if (box.clientWidth < 650) url.searchParams.set('hide_event_type_details', '1');
    box.replaceChildren();
    calendly.initInlineWidget({
      url: url.href,
      parentElement: box,
      prefill: note ? { customAnswers: { a1: note } } : {},
      utm: { utmSource: 'web', utmMedium: 'cta', utmCampaign: source, utmContent: document.documentElement.lang },
    });
  } catch (_) {
    delete box.dataset.shown;
    box.classList.add('failed');
  }
}
