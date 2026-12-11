# Women in Power — member pages

Static pages for the [Women in Power](https://www.linkedin.com/company/women-in-power-platform)
community, a program of the **Women's Innovation Network (WIN)**.

Published with GitHub Pages from `main` at
**https://womensinnovationnetwork.github.io/wip/**

## Pages

| Path | Live URL | What it is |
|---|---|---|
| `index.html` | [`/`](https://womensinnovationnetwork.github.io/wip/) | Women in Power overview — who we are, what we do |
| `mentoring/` | [`/mentoring/`](https://womensinnovationnetwork.github.io/wip/mentoring/) | What mentoring is, five cohorts of track record, the AMPLIFY tracks |
| `mentoring/2026-fall/` | [`/mentoring/2026-fall/`](https://womensinnovationnetwork.github.io/wip/mentoring/2026-fall/) | AMPLIFY, the Fall 2026 cohort, now closed: graduation presentations, the cohort in numbers, the awards, how it worked, every Power Hour with its speaker and recording, the journeys |
| `mentoring/2026-fall/graduation/` | [`/mentoring/2026-fall/graduation/`](https://womensinnovationnetwork.github.io/wip/mentoring/2026-fall/graduation/) | Redirect stub to `/mentoring/2026-fall/#graduation`, where the graduation now lives |
| `mentoring/mentorship-prompts/` | [`/mentoring/mentorship-prompts/`](https://womensinnovationnetwork.github.io/wip/mentoring/mentorship-prompts/) | Mentor-Ask Prompt Pack (originally EPPC 2026) |
| `skilling/` | [`/skilling/`](https://womensinnovationnetwork.github.io/wip/skilling/) | The Skilling Series — what it is, the fall plan, the December advent calendar, the session archive |
| `skilling/speaker-guide/` | [`/skilling/speaker-guide/`](https://womensinnovationnetwork.github.io/wip/skilling/speaker-guide/) | For people speaking in the series: the six steps, the day itself, a first-talk package |
| `networking/` | [`/networking/`](https://womensinnovationnetwork.github.io/wip/networking/) | Introducing yourself, the question to ask next, ten things that work at a conference |
| `networking/ppcc-2026/` | [`/networking/ppcc-2026/`](https://womensinnovationnetwork.github.io/wip/networking/ppcc-2026/) | The PPCC 2026 archive: what happened, the highlights reel, the Hype Squad |
| `networking/ppcc-2026/photos/` | [`/networking/ppcc-2026/photos/`](https://womensinnovationnetwork.github.io/wip/networking/ppcc-2026/photos/) | Every PPCC 2026 photo, 400 of them, and 14 videos: filter, view, download, link |
| `networking/eppc-2026/` | [`/networking/eppc-2026/`](https://womensinnovationnetwork.github.io/wip/networking/eppc-2026/) | The EPPC 2026 archive: our Copenhagen session, the highlights reel, the Prompt Pack talk |
| `networking/eppc-2026/photos/` | [`/networking/eppc-2026/photos/`](https://womensinnovationnetwork.github.io/wip/networking/eppc-2026/photos/) | Every EPPC 2026 photo, 78 of them |
| `ppcc-2026/` | redirect | The old campaign address, kept alive for the QR codes. See below |
| `about/` | [`/about/`](https://womensinnovationnetwork.github.io/wip/about/) | Leadership, and the community roll |
| `style-guide/` | [`/style-guide/`](https://womensinnovationnetwork.github.io/wip/style-guide/) | Living style guide. **Maintainers only; not linked from member pages.** |

## Information architecture

Three pillars at the top level. Everything else lives inside one of them.

```
/                              Women in Power — overview
├── /mentoring/                pillar 1
│     ├── 2026-fall/
│     └── mentorship-prompts/
├── /skilling/                 pillar 2
│     └── speaker-guide/
├── /networking/               pillar 3
│     ├── ppcc-2026/           an event archive
│     │     └── photos/        its full gallery
│     └── eppc-2026/           another, same shape
│           └── photos/
└── /about/                    site-level, not a pillar
```

Two levels of navigation carry this:

- **Primary (masthead)** — the three pillars, then About: Mentoring, Skilling,
  Networking, About us. All three pillars have pages as of 6 Oct 2026, so there
  are no `.nav-soon` placeholders left anywhere on the site. About moved to the
  end when the last one went live: it is the only item that is not a pillar, and
  with nothing greyed out behind it there was nothing for it to sit in front of.
- **Secondary (`.subnav`)** — appears on pages *inside* a pillar and lists
  that pillar's pages, labelled with the pillar name.

The cohort page, the Prompt Pack and the speaker guide sit inside a pillar, so
they belong in a sub-nav, not the masthead. Four items is the ceiling up there:
three pillars and About.

Pillars without pages render as `.nav-soon` spans, not links — a nav item that
404s is worse than one that admits it is not ready. They sit *after* the real
links and stay visually quiet: a placeholder must never outrank a page someone
can actually open.

### Adding a fourth pillar

All three exist now: Mentoring (29 Aug 2026), Skilling (28 Sep), Networking
(6 Oct). If a fourth is ever justified — and the bar should be high, because
four top-level items is where a nav starts to need thinking about — this is
the recipe both of the others went through.

1. Create `<pillar>/index.html` from `networking/index.html` or
   `skilling/index.html`. Both are one level deep and carry the full furniture:
   masthead, jump bar, footer.
2. Add it to **every** page's masthead, after the existing pillars and before
   About us. Add `.nav-soon` first only if the page will not land the same day;
   a nav item that 404s is worse than one that admits it is not ready.
3. Add a `.subnav` once the pillar has a second page, labelled with the pillar
   name. Skilling is the worked example.
4. Add a line to every footer nav, add a pillar card to the overview page, and
   update the table above.

Section 02 of the style guide has the same rules with examples.

## How this is built

Plain HTML and one shared stylesheet. No build step, no dependencies — edit a
file, commit, and GitHub Pages publishes it.

```
├── assets/
│   ├── css/wip.css        ← design tokens + components. Single source of truth.
│   ├── js/wip.js          ← theme, back-to-top, journey explorer, roster
│   ├── data/people.json   ← the community roll. Names live ONLY here.
│   └── img/               ← logos, people, event photos, QR codes
│       └── qr/            ← codes for the site URL. No page uses them: they
│                            are for slides, print and conference handouts.
├── style-guide/           ← documents and previews everything in wip.css
├── index.html             ← Women in Power overview (site root)
├── mentoring/
│   ├── 2026-fall/
│   ├── 2026-cohort2/      ← meta-refresh stub only; the cohort page moved
│   └── mentorship-prompts/
└── skilling/
    └── speaker-guide/
```

### Light and dark

Every page ships in both, following the reader's device by default with a
toggle in the masthead to override. Colours are defined once on bare `:root`
and only *redefined* for dark — in a `prefers-color-scheme` block and again
under `[data-theme="dark"]` so the toggle wins either way. Never give a color
its only definition inside a media query. Section 05 of the style guide has
the full rule and the list of which tokens are themed.

Use `--heading` for headings (not `--win-navy`) and `--accent` for eyebrows and
markers, or they will vanish in dark mode.

### The journey explorer

The interactive walkthrough reads its content from the plain
`<ol class="timeline">` lists already in the markup, so there is one copy of the
words. With JavaScript off — and on paper — those lists simply render in full.
To add a journey, add a `.je-journey` block; no JavaScript changes.

It is used on two pages now: the cohort page, with four journeys behind a pair
of segmented controls, and the speaker guide, with a single six-step sequence
and no controls at all. For one journey, leave `.je-controls` out and set
`data-tier` and `data-role` on the `.journey-explorer` to match the one
`.je-journey`; they are only a lookup key and can name anything. Two more
things bit us the first time round: a step renders the **first** `.tl-body` it
finds, so a step with two paragraphs needs `.tl-body` to be a `<div>` wrapping
them; and the "show everything" button takes its wording from
`data-label-closed` / `data-label-open`, falling back to the cohort page's
"Show all four journeys as a list", which is wrong anywhere else.

### Making a change

1. **Color, type, spacing, radius** live as CSS custom properties in `:root`
   at the top of `assets/css/wip.css`. Change the token, not the page.
   If you're about to type a hex value into a page, add a token instead.
2. **Page-specific CSS** stays in that page's `<style>` block. Promote it into
   `wip.css` only when a second page needs it.
3. **New component?** Add it to the style guide in the same pull request, or
   the next person will reinvent it.
4. Bump the version and add a change-log row in `style-guide/index.html`.

### Checking a change locally

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/mentoring/2026-fall/`.

Before merging, check: 320px width, 200% browser zoom, keyboard tab order,
**both light and dark**, and print preview (people print the cohort calendar).

## Audiences

`index.html`, `mentoring/**`, `skilling/**` and `networking/**` are **member-facing** — mentors and mentees. `style-guide/`
is **maintainers only**: it is `noindex`ed and must stay unlinked from every
member page. Don't add it to a member masthead or footer.

It is still served by Pages, so treat it as publicly reachable by anyone with
the URL — it holds design and voice guidance, nothing sensitive.

## What never goes on member pages

Committee staffing, participant counts, coverage gaps, unconfirmed decisions
and anything said in a leadership channel stay off them.

## Testimonials

The "In their words" block on `mentoring/index.html` is **commented out and
empty on purpose**. Attributed quotes must be real and used with the speaker's
permission — never write filler to fill the space. Cohort feedback forms and
the LinkedIn testimonial posts are the source. Uncomment the block once you
have three you can attribute, and ask each speaker before publishing her name.

## People, and consent

`/about/` has two very different lists.

**Leadership** is hand-written in `about/index.html` — roughly 15 people is the
ceiling before a grid of cards becomes a wall; group them by area past that.
Photos are drop-in: `data-photo="first-last.jpg"` on the avatar plus a file in
`assets/img/people/`. `wip.js` preloads and only inserts the image once it has
loaded, so a missing photo falls back to initials rather than a broken image.
See `assets/img/people/README.md`.

**The community roll** is data — `assets/data/people.json`, rendered with search
and role filters, tested at 1,000 names. Never write those names into HTML.

Two rules that are not negotiable:

1. **Nobody is listed without agreeing to it.** Being named and having your
   photo published are separate permissions. Ask for both. The final feedback
   form is the natural place.
2. **Never take a photo from LinkedIn or conference photography.** The
   photographer holds the copyright, and LinkedIn's terms prohibit it. Use the
   image the person gives you.

Leadership roles on the page came from the Feb 2026 planning assignments, which
the source document notes have **not** been re-confirmed for FY27. Validate
before treating the page as authoritative.

## The Skilling pages

`skilling/` is the member-facing cut of two internal documents: the Skilling
Committee's 2026 progress-and-plan dashboard and the speaker guide. The long
comment at the top of `skilling/index.html` lists what was deliberately left
off, and why. The short version:

- **No attendance numbers.** A page that advertises how few people came to a
  session is an argument against attending it.
- **No bench list.** Nobody should learn from a web page that they were the
  backup.
- **No open decisions**, no unscheduled-talk counts, no speaker contact details.
- **No speaker names for a session that has not been announced.** The series
  promises a speaker that her name goes out only once she has confirmed, and the
  page has to keep that promise. Themes are the committee's own framing, so they
  are safe; the line-up is not.
- **No per-speaker "first-time speaker" flag.** The aggregate share is a good
  number to publish. Labelling a named woman as inexperienced next to her own
  talk is not.

Two parts of that page are **dated** and will go stale: the fall plan under
"What's on" and the December advent calendar. Replace them with the next season
rather than leaving them up. The session list under "This season" is the public
archive — add a row once a session has run, and only for sessions that were
publicly announced.

The speaker guide has no contact email: the source document has a placeholder
where one should be. Every "contact us" on the page points at LinkedIn instead.
When there is an address to publish, put it in the FAQ only, not in six places.

## PPCC 2026: the archive

PPCC 2026 ran 27–29 October. On 9 Dec 2026 its campaign page moved from
`ppcc-2026/` to `networking/ppcc-2026/` and became an archive: what happened
each day, a highlights reel, the Hype Squad, and a gallery of every photo at
`networking/ppcc-2026/photos/`. Networking gained a sub-menu with it.

**`ppcc-2026/index.html` is a redirect and must stay.** The old address is on
QR codes, slides and flyers that cannot be recalled. `ppcc-2026/wheres-moon/`
is a redirect too: Danielle's live tracker was retired, not archived, because
it only made sense during the week.

Retired with the move: the countdown, the "add it to your schedule" prompts, the
WhatsApp sign-up and its QR code, Where's Moon? and its strip on the page, the
booking links, and the announcement bar on every member page. The highlights
reel never moves on its own; carousels that auto-advance are the kind that
annoy people.

### The photos

400 photos in six groups (numbered to 402: 184 and 185 were taken down): the luncheon photo wall, the luncheon, the panel,
the roundtable, around PPCC and the keynotes, and 14 videos in `photos/v/`. They were built by `tools/make-event-gallery.py`
from a plan file kept **outside** this repo, because it holds local paths.

- **Sources.** Akash Maru Photography (the photo wall and the luncheon room;
  publishing and attendee downloads cleared by Sravani on 9 Dec 2026, and
  credited on the page and inside every file), the panel photographer's set
  (cleared, no credit asked for), and photos shared by attendees in WhatsApp. Photos 246 to 402 and the
  videos (11 Dec 2026) came from an album of attendees' phone photos.
- **Left out.** One attendee's personal "POV" video reel: her content, with its
  own soundtrack. Screenshots and downloaded images whose owner is unknown, and
  recordings of the main keynote, which is the conference's own content.
  Ambient videos have their sound removed; videos of people speaking keep it.
- **Sizes.** A 600 px thumbnail and a 2048 px copy for viewing and download,
  about 92 MB for the first 245. The originals (up to 33 MB each) do not belong here.
- **Metadata.** Stripped from every file, except the photographer's credit.
- **Numbers are permanent.** "Photo 47" is in takedown emails and shared links.
  Never renumber. To take a photo down, delete `t/NNN.jpg` and `f/NNN.jpg`,
  delete its row in `photos.json`, rebuild the grid with
  `python tools/make-event-gallery.py --grid-only PLAN.json`, and leave the
  gap. Takedown requests go to the address on the page.
- **Adding photos later.** Append groups to the end of the plan, reusing an
  existing group's id to add to it. New photos number on from the last one,
  so every existing number, file and link stays exactly as it was.

### How every event archive works

PPCC and EPPC are built from the same parts, and the next event should be too.
None of it is page-specific any more: it lives in `wip.css` (section 11) and
`wip.js` (sections 6 and 7).

- **The archive page**, `networking/<event>/`: `.hero`, the day-by-day
  `.prog-day` and `.slot` recap (not `.day`, which the Skilling page uses for
  something else), the dark `.allies` band, and a `.reel` of highlights.
- **The highlights reel** plays on its own, crossfading, with a slow push-in.
  It stops off screen, in a hidden tab, under the pointer and while it holds
  focus, and with "reduce motion" set it waits for the reader to press play.
  The pause button is not optional: anything that moves by itself for more
  than five seconds must have one (WCAG 2.2.2). Each slide names its own
  thumbnail in `data-bg`, which becomes the blurred backdrop, so a portrait
  is never cropped to fit. A video slide plays muted and hands on when it ends.
  Each slide shows for `data-interval` milliseconds (4000 by default) with a
  0.6-second crossfade. The Fall 2026 page reuses it for the graduation
  presentations, beside a switch to see all ten as cards.
  Without JavaScript the reel is a strip that scrolls sideways.
- **The gallery page**, `networking/<event>/photos/`: a `.gallery` element
  with `data-event`, `data-slug` and `data-takedown`, the filter chips, and the
  grid that `tools/make-event-gallery.py` writes between the GRID markers. The
  viewer is built by `wip.js`; there is no dialog markup in the page.
- **The Networking sub-menu** lists every event. Past about four it will stop
  fitting: at that point give the events one index page (`networking/events/`)
  and point the sub-menu at that instead of at each event.

**Credits are one line, at the foot of the gallery page**, and nowhere else on
the site (Sravani, 9 Dec 2026: "reduce it to minimum"). The credit also stays
inside every downloaded file, where it costs nothing.

### EPPC 2026

78 photos of our Copenhagen session: 77 by Matteo Cogliati and one of the
"Make the ask, with AI" talk that introduced the Prompt Pack, added to the
folder on 9 Dec 2026. Grouped as "The room" (first, so people can find their
table) and "On stage". The speakers are named from the session slide, without
their employers. **The dates are not on the page**: the photos carry none and
the conference's site now shows only 2027. Add them when someone confirms them.

### The next event

The same structure takes the next one with no new design: a folder under
`networking/`, a plan file, one run of the script, an archive page copied from
`networking/eppc-2026/` (the simpler of the two), a line in every Networking
page's sub-menu, and a card in the Networking page's "Where we've been".
