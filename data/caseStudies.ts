/**
 * Case study content. Placeholder copy in [brackets]; Austin writes the real copy next.
 * Every string lives here, so the copy can change without touching the pages.
 */
import { PROJECTS, type Project } from "./projects";
import type { ComparePair } from "@/components/case/CompareSlider";

export type Visual =
  | { kind: "phone"; screen: string | null; alt: string; placeholder?: string; android?: boolean } // one phone, /screens/*.jpg; null = a placeholder screen labelled `placeholder`
  | { kind: "glass"; view: "phone" | "anatomy"; alt: string }          // live glass, drawn with the app's own recipes (data/glass.ts): the hero phone, or the drag-and-toggle anatomy
  | { kind: "pair"; front: string; back: string; alt: string; video?: string } // tilted pair, as on the walk; video plays on the front phone (front is its poster)
  | { kind: "phones"; screens: (string | null)[]; alt: string; bare?: boolean } // a row; null = placeholder slot; bare = the images already include a phone, so no frame
  | { kind: "image"; src: string | null; alt: string; label?: string; shortLabel?: string } // photo / diagram; null = slot. "\n" breaks a label; shortLabel is the phone's
  | { kind: "render"; src: string; alt: string }                     // a phone render that already includes its device: shown as is, no frame
  | { kind: "video"; src: string; poster: string; alt: string; notch?: boolean } // muted looping clip inside a phone frame; poster is the still; notch = the footage has its own iPhone X notch, so no Dynamic Island
  | { kind: "script"; alt: string; title: string; subtitle: string; items: { n: string; text: string; note?: string }[] } // a document set as live text, e.g. interview questions: gold mono title, mono subtitle, numbered items; an item with a note is the one to look at
  | { kind: "sketch"; name: string; alt: string }                     // /sketches/sk-<name>.png + scan-<name>.jpg
  | { kind: "desktop"; src: string; alt: string; phone?: string; phoneAlt?: string } // a desktop screenshot, kept in its own shape, with an optional phone in front (organizer's side behind, member's in front)
  | { kind: "laptop"; src: string | null; alt: string; label?: string; focus?: string; ratio?: number } // a desktop screenshot inside a laptop frame; focus = CSS object-position for what the 16:10 screen shows; null src = placeholder
  | { kind: "compare"; pairs: ComparePair[]; beforeLabel: string; afterLabel: string; alt: string; device?: "phone"; pending?: string }; // screenshots of one screen, wiped with a draggable line; several pairs get tabs; after: null = match not shot yet (labelled `pending`); device "phone" = inside a phone frame

export type CaseStudy = {
  project: "shocktalk" | "wocconwaker" | "mmip";
  slug: string;                 // /work/[project]/[slug]
  index: number;                // 1-based, for "01 / 03"
  title: string;
  summary: string;              // one line, used in the picker
  deck: string;                 // one sentence under the title
  meta: { role: string; timeline: string; team: string; tools: string };
  hero: Visual;                 // desktop pair; phone shows the front screen only
  pickerVisual: Visual;         // what the picker shows when this row is active
  outcome: { value: string; label: string }[];          // 3, or 4 when a timeline needs both its slow and fast parts; "\n" is where desktop breaks the label
  moments: { label: string; heading: string; body: string; visual: Visual; caption?: string; prototype?: { href: string; label: string; width?: number; height?: number; note?: string; rounded?: boolean; look?: "link" | "pill"; placement?: "visual" | "heading" } }[]; // 3; caption says what the visual is; prototype opens a clickable original in the overlay, under the visual (size and note default to the 2020 InVision export)
  /** where the design came from: the favorite reference beside what shipped (what was kept, what changed), then the others studied */
  inspiration?: {
    heading: string;
    intro: string;
    featured: {
      reference: { src: string; label: string; focus?: string; ratio?: number };
      mine: { src: string; label: string; focus?: string; ratio?: number };
      kept: string;
      changed: string;
    };
    items: { name: string; src: string; took: string; focus?: string; ratio?: number }[];
  };
  beforeAfter?: { before: Visual; after: Visual; caption: string; compare?: { beforeLabel: string; afterLabel: string; alt: string; pairs: ComparePair[]; device?: "laptop" } }; // compare: a tabbed, draggable slider instead of two images side by side
  decisions: { heading: string; body: string; visual?: Visual; caption?: string }[]; // 3; a visual is the decision's evidence: with one, each decision sits beside its own, in rows
  process: {
    intro: string;
    sketchToShipped?: { sketch: string; shipped: Visual; sketchLabel: string; shippedLabel: string };
    notebook: { name: string; caption: string }[];
    /** dated steps on a dotted path, for studies whose process is research rather than sketches */
    timeline?: { date: string; title: string; detail: string; link?: { label: string; href: string } }[];
  };
  closing: string;
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    project: "shocktalk",
    slug: "discovery",
    index: 4,
    title: "Discovery",
    summary: "We set out to beat stigma. The community showed us the real barrier was too few providers.",
    // Positionality lives here now, in one clause, so Moment 1 can be the problem.
    deck: "Talking to 70+ community members changed our vision from an Indigenous social media platform to an Indigenous wellness platform.",
    meta: {
      role: "Co-founder, sole designer",
      timeline: "2020 – 2022",
      team: "Research with Ariel Richer · led six interviewers · designed the prototype",
      tools: "Sketch · InVision",
    },
    hero: { kind: "render", src: "/screens/discovery-home.png", alt: "Glass prototype home screen: provider directory" },
    pickerVisual: { kind: "render", src: "/screens/discovery-home.png", alt: "Glass prototype home screen: provider directory" },

    // Results, not effort. The interview counts move into the story.
    outcome: [
      // From the 4-person 2022 pilot, which ran on the prototype's approach: it lives here, not in The rebuild.
      { value: "4 / 4", label: "pilot users agreed or partly agreed\nthey felt in control and could trust it" },
      { value: "~$70K", label: "in awards this work won, including\nMIT Solve and Headstream" },
      { value: "2025", label: "pilot protocol peer-reviewed\nin JMIR Research Protocols" },
    ],

    moments: [
      {
        label: "The problem",
        heading: "The harm was in the comments",
        body: "Facebook already has high penetration and adoption in Indian Country. In my own community I watched the comment threads surface old trauma and turn people on each other. People carrying trauma needed a way to heal, not another place to fight. Another social platform of my own would have hosted the same fights with a different aesthetic.",
        visual: { kind: "image", src: "/screens/social-newsfeed.jpg", alt: "Early social platform concept: the Newsfeed screen from the clickable Sketch prototype (desktop web)" },
        caption: "First Sketch prototype · 2020 · a news feed for Indian Country",
      },
      {
        label: "The question",
        heading: "We tested a hunch about stigma",
        body: "We set out to learn what kept people from care, and we expected stigma. Ariel Richer, an implementation scientist, and I wrote the script, starting with social media and turning to care at question four. Noel Altaha built a list of 77 people, and I led six interviewers through 50 interviews in two weeks, then kept going past 70.",
        visual: {
          kind: "script",
          alt: "Six questions from the May 2020 interview script",
          title: "Interview script · May 2020",
          subtitle: "Written with Ariel Richer · questions only; answers stay anonymous, as the script promised",
          items: [
            { n: "01", text: "Do you feel like you’ve been able to find culturally appropriate content on social media?" },
            { n: "02", text: "Would you say social media platforms are impactful in building and strengthening local native communities?" },
            { n: "03", text: "Some of these spaces can become toxic or unwelcoming spaces. Would you be interested in a social media safe space catered to Natives?" },
            { n: "04", text: "Sometimes a safe space isn’t enough. Would you be interested in connecting with an Indigenous therapist through this social safe space?", note: "Here the script turns from social to care" },
            { n: "05", text: "Are you more likely to access mental health services if the provider is Native American, Alaska Native or Indigenous? Why or why not?" },
            { n: "06", text: "…what method would be more comfortable for you, texting, or video chat, and why?" },
          ],
        },
      },
      {
        label: "The finding",
        heading: "We were wrong about the barrier",
        body: "The reception to ShockTalk’s InVision prototype was, shockingly, unanimously positive. Core insights emerged: nobody wanted Western clinical care alone. People wanted a Native provider, and there weren’t nearly enough.\n\nProviders we interviewed said they could “work around the clock and still not make a dent in the caseload.” Stigma wasn’t the barrier; supply was.\n\nDr. Rose Weahkee and Dr. Marcella Ronyak of IHS confirmed the gap. I began exploring peer-based solutions, which led me to Minette Galindo and CHAP, IHS’s Community Health Aide Program: it grows care by training people from the community.",
        visual: { kind: "video", src: "/videos/discovery-prototype.mp4", poster: "/videos/discovery-prototype-poster.jpg", alt: "The 2020 glass prototype in motion: provider directory, connecting by video or phone, ShockShare, profile and inbox", notch: true },
        caption: "InVision prototype shown in interviews · iPhone X · 2020",
        prototype: { href: "https://austinserio.com/prototype-2020/index.html", label: "Click through this prototype" },
      },
    ],

    beforeAfter: {
      before: { kind: "image", src: "/screens/social-newsfeed.jpg", alt: "Early social platform concept: the Newsfeed screen" },
      after: { kind: "render", src: "/screens/discovery-home.png", alt: "Glass prototype home screen" },
      caption: "From a feed that connects people to each other, to a directory that connects them to care.",
    },

    decisions: [
      {
        heading: "Leave social for care",
        body: "People were ready for care, not another feed.\n\nSo I walked away from the social platform that started ShockTalk, and from the work already in it.",
      },
      {
        heading: "Widen who counts as a provider",
        body: "Native clinicians alone can’t meet the demand, so “Available Doctors” in the first prototype became “Available Providers,” with room for traditional healers, peers, and elders.\n\nThe cost: no single license or billing path covers them all. Urban Indian organizations can’t run a CHAP, so we built on state peer credentials, which New York made Medicaid-billable in late 2022.",
      },
      {
        heading: "Let people choose; match later",
        body: "Round two showed what people would want from matching, and that every added question costs answers.\n\nMatching only pays off at scale. With a handful of Native providers, a directory where people choose who they see works better, so the matching algorithm waits.",
      },
    ],

    process: {
      intro: "Discovery ran in two rounds: the first asked what kept people from care, the second asked how they’d want to be matched with a provider.",
      notebook: [],
      timeline: [
        { date: "Early 2020", title: "A social platform", detail: "I designed a news feed for Indian Country in Sketch: the concept I walked away from." },
        { date: "May – Jun 2020", title: "Round one: 50 interviews", detail: "The script and interviews above: 62 scheduled, 50 interviewed in two weeks." },
        { date: "Jun 2020", title: "What else came up", detail: "Beyond supply, interviewers flagged confidentiality in small communities, access to devices and data, and cost." },
        { date: "Jul 2020", title: "Round two: a matching questionnaire", detail: "People reviewed a draft questionnaire for matching them with a provider. They asked for more choices, from traditional medicine to group sessions to phone or video. One note warned that the more options you give someone, the less likely they are to fill it out." },
        { date: "Aug 2020", title: "InVision prototype 2.1", detail: "The glass prototype in the video above, built in Sketch and InVision to feel calm: the opposite of a feed." },
        { date: "2022", title: "A pilot with four people", detail: "A working version on Facebook Messenger, Calendly, and Zoom. All four agreed or partly agreed they felt in control and could trust it.", link: { label: "Read the peer-reviewed protocol · JMIR, 2025", href: "https://doi.org/10.2196/67757" } },
      ],
    },

    closing: "Discovery told us who people wanted to see. The glass prototype they saw took five more years to build: Glass UI is how it shipped.",
  },
  {
    project: "shocktalk",
    slug: "talking-circles",
    index: 2,
    title: "Talking circles",
    summary: "Adding non-clinical providers, and learning the product needed groups first.",
    // Spine: the wrong assumption. Austin planned one-to-one providers; the people who'd run them asked for open groups.
    deck: "I set out to add traditional healers and peers as one-to-one providers, but they kept asking for open groups anyone can join, so groups shipped first.",
    meta: {
      role: "Sole designer + engineer",
      timeline: "May – Nov 2026",
      team: "Solo · designed with two traditional healers and their assistants, two peer specialists, two clinicians, and Marianne Almero",
      tools: "Notebook sketches · Glass design system · Coding agent · React Native",
    },
    hero: { kind: "pair", front: "/screens/shocktalk-survivors-circle.jpg", back: "/screens/shocktalk-home.jpg", alt: "The Indigenous Survivors Circle group page in front of the ShockTalk home screen" },
    pickerVisual: { kind: "pair", front: "/screens/shocktalk-survivors-circle.jpg", back: "/screens/shocktalk-home.jpg", alt: "" },

    // Results first. 10 confirmed Nov 27, 2026; recheck before publishing.
    outcome: [
      { value: "10", label: "people signed up for\nthe first group" },
      { value: "2", label: "group formats, the second\nfrom an organizer’s feedback" },
      // Austin, Nov 28, 2026: attendance at the sessions held so far.
      { value: "4 · 3", label: "people at the two sessions\nheld so far" },
    ],

    moments: [
      {
        label: "The plan",
        heading: "Healers and peers, booked one-to-one",
        body: "ShockTalk only offered one-to-one sessions with clinicians, and Discovery had shown there weren’t enough of them. I planned to add healers and peers the same way: as one-to-one providers, with a group option on their booking menu.",
        visual: { kind: "sketch", name: "provider-profile", alt: "Notebook page: provider profile changes, including a group or one-to-one option on the booking menu" },
        caption: "Notebook · 2026 · the first plan: a group as a booking option",
      },
      {
        label: "What they asked for",
        heading: "Groups, not appointments",
        body: "Over 14+ conversations, including a peer I met every two weeks for three months, I kept hearing the same request: open groups anyone can join, not a clinician running a group for a fixed set of people. People had asked for group sessions in Discovery’s second round, back in 2020.\n\nSo groups got their own row on every topic, beside one-to-one providers, and shipped first. No traditional healer is on the platform yet; the first is about to join.",
        visual: { kind: "sketch", name: "category-page", alt: "Notebook page: search results split into Traditional, Group and Clinical, with an open group beside the providers" },
        caption: "Notebook · 2026 · groups get their own row, open to join",
      },
      {
        label: "Shipped, then corrected",
        heading: "Series, then programs",
        // Austin, Nov 28, 2026: programs came from what Marianne's survivors' circle needed when it moved onto ShockTalk.
        body: "The first version shipped as a series: join once and you’re enrolled in every session, with one calendar invite and a group chat in between.\n\nThen Marianne moved her survivors’ talking circle onto ShockTalk, and what it needed shaped the next version: programs, where you tap a date to join that session. Now organizers choose either one. Her circle also screened people with a Google Form, and she asked how to get it all into one place.",
        // Austin, Nov 28, 2026: Woven Identities is the series; the Indigenous Survivors Circle is a program (pick each session).
        visual: { kind: "phones", screens: ["/screens/shocktalk-series.jpg", "/screens/shocktalk-survivors-circle.jpg"], alt: "Two group pages: a series you join once, and a program where you tap a date to join each session" },
        caption: "Series: Woven Identities, join once → Program: the survivors’ circle, pick each session",
      },
    ],

    decisions: [
      {
        heading: "Pause a member, don’t track them",
        body: "Marianne asked for a way to suspend a member. The facilitator decides, from what they see in the group or hear from members; I built the control, not a flagging system or behavior tracking. A paused member still sees the group and their old messages, marked “access paused,” but gets nothing new. The facilitator can lift it.\n\nThe cost: no automatic safety net. It depends on the facilitator noticing.",
        visual: { kind: "phone", screen: "/screens/shocktalk-paused.jpg", alt: "A group page for a paused member: the join button reads paused, and the group chat is still there" },
        caption: "What a paused member sees · 2026",
      },
      {
        heading: "Build surveys, don’t patch another form",
        // Cost: Austin, Nov 28, 2026.
        body: "ShockTalk’s only surveys were Google Forms I’d wired up with custom scripts, just to know when someone finished. That was brittle, and Typeform can’t take health information without an expensive plan. So I built a native survey system: groups for a specific community, like Two-Spirit or LGBTQ+ people, ask a few short questions at join, saved to the profile so no one is asked twice.\n\nThe cost: two designs, not one. Surveys are usually plain, so the form had to live up to the glass UI, and organizers needed a builder as familiar as Google Forms.",
        // Results page not used: it holds a real (test) response, and answers never appear.
        visual: { kind: "desktop", src: "/screens/shocktalk-survey-builder.jpg", alt: "The survivors' circle survey in the provider portal's editor: question types, Required, prefill from the profile, and Ends survey branching on a yes or no", phone: "/screens/shocktalk-survey-1.jpg", phoneAlt: "The same survey on a member's phone, in the glass UI" },
        caption: "Built in the portal, answered in the app · 2026",
      },
      {
        // Austin, Nov 28, 2026. Details from the Support Groups Guide (app 1.1.1). Replaced "Cut what I couldn’t verify", now the notebook caption.
        heading: "Guide people to the room, not just the call",
        // "NDN time" is the button's real label in the app (Austin, Nov 28, 2026).
        body: "In-person groups needed more than a reminder. An hour before, a Live Activity on the iPhone lock screen prompts people to head out, with one tap for directions and one to check in at the door. Running on NDN time? One tap picks 5 to 30 minutes, and the facilitator gets a push and an email. The card never shows the group’s name or address.\n\nThe cost: Live Activities need native code, so iOS got it first, as a test, before Android. Marianne and Sutton King liked it, and the peer I met with asked for it on virtual groups too.",
        visual: { kind: "phones", screens: ["/screens/shocktalk-live-headout.jpg", "/screens/shocktalk-live-checkin.jpg", "/screens/shocktalk-ndn-time.jpg"], alt: "The in-person Live Activity: time to head out with directions, check-in open on the lock screen, then the NDN time picker" },
        caption: "An hour out → at the door → running on NDN time · iOS, 2026",
      },
    ],

    process: {
      intro: "I sketched in a notebook, checked the sketches with healers, then built straight from them. There was no Figma step: the glass design system already existed, so a coding agent applied it to each sketch and I reviewed the result on a phone.",
      // Sources: Otter, "Sutton x Austin" (May 26, 2026) and the June 9, 2026 call with a traditional healer. Healers aren't named (not cleared).
      timeline: [
        { date: "May 2026", title: "Healers ask for groups", detail: "Three traditional healers wanted a group format: one session reaches many people. One called the platform an answered prayer, with no website of her own to build and keep up." },
        { date: "Jun 2026", title: "A healer reviews the notebook", detail: "I walked a traditional healer through these sketches. She flagged “modalities” as a psychology term, so the profile field became “traditional methods.” She asked how co-facilitators would share a calendar; I sketched support staff, but couldn’t validate it with the assistants, so it waits." },
        // Source: "ShockTalk Support Groups Guide" (Drive, Oct 14, 2026).
        { date: "Oct 2026", title: "Groups in the app", detail: "Version 1.1.1 put groups on iOS and Android, by video or in person, with about 12 seats each and a written guide for members." },
      ],
      sketchToShipped: {
        sketch: "group-page",
        // The series view: the sketch's direct match (Woven Identities). Its description is still lorem ipsum in the app.
        shipped: { kind: "phone", screen: "/screens/shocktalk-series.jpg", alt: "The shipped group page for Woven Identities, a series: clinician-led, in person, with core topics below" },
        sketchLabel: "Group page",
        shippedLabel: "Group page · series",
      },
      // The notebook row was cut (Nov 28, 2026) to calm the section; the timeline carries the support-staff cut now.
      notebook: [],
    },

    closing: "Next, events build on the same pattern, toward one place where Indigenous organizations run their programs and connect people to care. All of it runs on the glass foundation from The rebuild.",
  },
  {
    project: "shocktalk",
    slug: "the-rebuild",
    index: 3,
    title: "The rebuild",
    summary: "Cutting a $475-a-month pilot to $30, and learning which shortcuts become the product.",
    deck: "I rebuilt ShockTalk to run indefinitely on almost nothing. The foundation I took time over paid off; the one I rushed, I had to rebuild.",
    meta: {
      role: "Sole designer + engineer",
      timeline: "2024 – 2026",
      team: "Solo",
      tools: "React Native Web · Python · Azure · Next.js · AI coding agents",
    },
    // The 2022 Messenger pilot is what got rebuilt, so it leads.
    // On phones only the front (the video) shows.
    hero: { kind: "pair", front: "/videos/messenger-pilot-poster.jpg", video: "/videos/messenger-pilot.mp4", back: "/screens/rebuild-messenger-schedule-hero.jpg", alt: "The 2022 Messenger pilot in motion, in front of the 2025 glass booking screen inside Messenger" },
    pickerVisual: { kind: "pair", front: "/videos/messenger-pilot-poster.jpg", video: "/videos/messenger-pilot.mp4", back: "/screens/rebuild-messenger-schedule-hero.jpg", alt: "" },

    outcome: [
      { value: "94%", label: "cheaper to run:\n$475 → $30 a month" },
      { value: "12", label: "providers signed up\non the rebuilt platform" },
      { value: "2 mo", label: "to move to iOS with agentic\ncoding, when Messenger broke" },
      { value: "3", label: "platforms on one set\nof glass parts" },
    ],

    moments: [
      {
        label: "The problem",
        heading: "$475 a month to stay open",
        body: "The 2022 pilot ran inside Facebook Messenger on paid Calendly, Zoom, ManyChat and Zapier, for $475 a month. It stayed small: we paid for people’s first sessions and moved slowly on purpose, because Indigenous communities have long been researched on rather than included. A pilot that small couldn’t fund a custom app.\n\nSo cost became the brief: rebuild everything I could on free tiers and my own code, inside the app people already had. The new version launched on August 28, 2025, at $30 a month.",
        visual: { kind: "phones", screens: ["/screens/rebuild-messenger-schedule.jpg", "/screens/rebuild-messenger-event-type.jpg", "/screens/rebuild-messenger-duration.jpg"], alt: "Booking inside Messenger: session type, the provider's event type, then duration" },
        caption: "Booking inside Messenger · 2025 · providers chose their video: built-in VSee, their own room, Zoom or Google Meet",
      },
      {
        label: "The bet",
        heading: "The app was half-built before I needed it",
        body: "I built every glass screen in React Native Web, not plain React, so each one worked on iOS as well as the web, from consent to the crisis line that’s always one tap away.\n\nIn February 2026, Facebook stopped letting us message anyone who hadn’t replied in 24 hours, so reminders and follow-ups broke. I found out while onboarding someone, which was embarrassing. A HIPAA-compliant AI assistant that let people pick up where they left off was a clunky band-aid. Because the parts already ran on iOS, the app was live two months later.",
        visual: { kind: "phones", screens: ["/screens/rebuild-messenger-consent.jpg", "/screens/rebuild-messenger-crisis.jpg", "/screens/shocktalk-home.jpg"], alt: "Consent and crisis screens in the Messenger webview, then the iOS home screen in the same glass" },
        caption: "Same glass · Messenger webview, 2025 → iOS with dark-mode tint, 2026",
      },
      {
        label: "The mistake",
        heading: "The portal I rushed",
        body: "The provider portal got the opposite treatment. I put it up fast as Jinja templates with Bootstrap and never branded it, because it was meant to be throwaway scaffolding. That choice snowballed.\n\nProviders never complained; they called it easy to use. But it had grown from a place to edit your profile into a tool for running an organization’s programs, one giant template was slowing down, and the roadmap needed a modern base. In November 2026 I redesigned it in Next.js and Tailwind, starting from WocconWaker’s admin panel. Providers are piloting it now.",
        visual: {
          kind: "compare",
          pairs: [{ label: "Sign-in", before: "/screens/rebuild-portal-signin-before.jpg", after: "/screens/rebuild-portal-signin-after.jpg", ratio: 2.1 }],
          beforeLabel: "Before · 2025",
          afterLabel: "After · 2026",
          alt: "Provider portal sign-in",
        },
        caption: "Provider sign-in · drag to compare",
      },
    ],

    beforeAfter: {
      before: { kind: "image", src: "/screens/rebuild-portal-profile-before.jpg", alt: "Old provider profile: a banner saying the profile isn't visible, above one long form" },
      after: { kind: "image", src: "/screens/rebuild-portal-profile-after.jpg", alt: "New provider profile: a Get live checklist with progress and what's blocking you" },
      caption: "Every screen of the portal, rebuilt on one system: the old portal on the left, the pilot on the right.",
      compare: {
        beforeLabel: "Before · 2025",
        afterLabel: "After · 2026",
        alt: "Provider portal",
        // The tester on Clients is renamed "Test Client". Admin is cropped above the clinic and provider tables.
        pairs: [
          { label: "Profile", before: "/screens/rebuild-portal-profile-before.jpg", after: "/screens/rebuild-portal-profile-after.jpg", ratio: 2.67 },
          { label: "Join banner", before: "/screens/rebuild-portal-join-before.jpg", after: "/screens/rebuild-portal-join-after.jpg", ratio: 1024 / 640 },
          { label: "Clients", before: "/screens/rebuild-portal-clients-before.jpg", after: "/screens/rebuild-portal-clients-after.jpg", ratio: 2400 / 1389 },
          { label: "Verify code", before: "/screens/rebuild-portal-verify-before.jpg", after: "/screens/rebuild-portal-verify-after.jpg", ratio: 2.1 },
          { label: "Groups", before: "/screens/rebuild-portal-groups-before.jpg", after: "/screens/rebuild-portal-groups-after.jpg", ratio: 2.4 },
          { label: "Connected apps", before: "/screens/rebuild-portal-apps-before.jpg", after: "/screens/rebuild-portal-apps-after.jpg", ratio: 3600 / 2084 },
          { label: "Admin", before: "/screens/rebuild-portal-admin-before.jpg", after: "/screens/rebuild-portal-admin-after.jpg", ratio: 2.56 },
        ],
      },
    },

    decisions: [
      {
        heading: "Borrow, then fix what providers struggled with",
        body: "Providers already liked Calendly, so its one-off events let their free accounts handle scheduling with my logic on top, and VSee gave free HIPAA-compliant video.\n\nThe cost: Calendly isn’t HIPAA-compliant, and free accounts have no webhooks, so confirmations could lag a minute. Worse, providers told me VSee was hard to set up and confusing behind its own login. So I replaced both with one in-house system, and when Aiyana Smith, a provider, asked for a clearer way into sessions, I added a large Join banner to the portal an hour before each one.",
      },
      {
        heading: "Build for iOS and the web at once",
        body: "Each glass part had to look the same on iOS and the web, not just similar.\n\nThe cost: a slower first release and harder styling. I’d written CSS for over a decade but never iOS, and some properties I reached for don’t exist there. The one difference I kept was Expo’s dark-mode tinting on iOS: it looked better, so it became the design.",
      },
      {
        heading: "Show providers what’s blocking them",
        body: "Saving never blocked anything, so a provider could skip a field, save, and then wonder why their profile wasn’t showing, with nothing to explain it. No one raised it; I saw it myself. Now a checklist with a progress bar names what’s blocking you and links straight to it.\n\nThe risk was more clutter, so it’s one panel at the top, with a check beside each finished section.",
      },
    ],

    process: {
      intro: "The rebuild ran slow, then fast. Compliance stayed in-house throughout, for cost like everything else: a daily automated check of the cloud setup against HIPAA and HITRUST policies, and a weekly AI audit that reads the code against the governing HIPAA rules themselves.",
      notebook: [],
      timeline: [
        { date: "2022", title: "A pilot inside Messenger", detail: "Messenger was already on everyone’s phone, elders included, so no one had to install anything. No health information could pass through it." },
        { date: "Summer 2024", title: "Rebuilding by hand", detail: "A Python backend on Azure, written mostly by hand with a chatbot’s help. It took a year." },
        { date: "Spring 2025", title: "Agentic coding", detail: "Once coding agents arrived, the pace picked up." },
        { date: "Aug 28, 2025", title: "The $30 version", detail: "Glass booking screens inside Messenger, on Azure and free tiers." },
        { date: "Apr 30, 2026", title: "iOS", detail: "Live in the App Store two months after Facebook’s 24-hour limit." },
        { date: "Sep 2026", title: "Android", detail: "On the same glass parts, adapted quickly because the foundation was already there." },
        { date: "Nov 2026", title: "A new provider portal", detail: "Next.js and Tailwind, in a pilot beside the old portal until providers have tested it." },
      ],
    },

    closing: "People loved the glass prototype we showed them in 2020, so I held the real product to that same fidelity. Discovery is where it started.",
  },
  {
    project: "shocktalk",
    slug: "glass-ui",
    index: 1,
    title: "Glass UI",
    summary: "A glass design system drawn in 2020, built five years later, then made to match on web, iOS and Android.",
    // Spine (Austin, Nov 29, 2026): the design was out of reach for years; once it could be built, the hard part was
    // blur, which web, iOS and Android each calculate differently. Every number below is from the Sketch file or the app's code.
    deck: "I designed ShockTalk’s glass in 2020 and couldn’t build it for five years. When I finally could, the hard part was making the blur look the same on web, iOS and Android.",
    meta: {
      role: "Sole designer + engineer",
      timeline: "2020 – 2026",
      team: "Solo",
      tools: "Sketch · React Native (web, iOS, Android) · Skia · Coding agents",
    },
    hero: { kind: "pair", front: "/screens/shocktalk-ios-background.jpg", back: "/screens/shocktalk-home.jpg", alt: "Glass tiles on the iOS Background screen, in front of the iOS home screen" },
    pickerVisual: { kind: "pair", front: "/screens/shocktalk-home.jpg", back: "/screens/glass-2020-home.jpg", alt: "" },

    outcome: [
      { value: "3", label: "platforms on one glass:\nweb, iOS and Android" },
      // TabBarFrostBackground.js: ~200 ms per frame scrolling Home in software mode vs ~47 ms on a hardware layer (Galaxy A14).
      { value: "~4×", label: "faster frames for Android’s glass\ntab bar on a 4 GB Galaxy A14" },
      { value: "5 yrs", label: "from the Sketch file to code,\nwith its colours intact" },
    ],

    moments: [
      {
        label: "The design",
        heading: "Designed in 2020, out of reach",
        // Austin's own framing (Nov 29, 2026): glass as minimalism taken all the way; iOS polish for Indian Country.
        body: "I’d spent about five years refining minimal interfaces, and glass felt like where that led: the content speaks for itself, and the frost still gives me control over contrast and hierarchy. I wanted something for Indian Country that felt as magical as the iPhone.\n\nThe Sketch screens caught people’s imagination in the 2020 interviews, but I couldn’t build them. I could do some front-end web work, not a blur-heavy app, and coding agents didn’t exist yet.",
        visual: {
          kind: "compare",
          device: "phone",
          alt: "The home screen as designed in Sketch in 2020, and as shipped on iOS in 2026",
          beforeLabel: "Sketch · 2020",
          afterLabel: "iOS · 2026",
          pairs: [{ label: "Home", before: "/screens/glass-2020-home.jpg", after: "/screens/shocktalk-home.jpg", ratio: 750 / 1624 }],
        },
        caption: "Drag the line · the 2020 design and the shipped app",
      },
      {
        label: "True to the design",
        heading: "Match the file, then refine it",
        // Sketch: 3-stop frost (white → grey 200 → grey 76) at 50%, shadow 0 10 30 / 50%, gold stop 0.6441.
        // Code: FROST_GRADIENT_COLORS (4 stops), tiles at 30%, shadow card; gradients.cta locations [0, 0.644135346, 1].
        body: "Once coding agents arrived in 2025, fidelity came first. The code still uses the Sketch file’s frost colours, white to grey 200 to grey 76, and its gold button gradient, down to the stop at 64.4%. Then I refined the texture: a fourth stop, a lighter top, a softer shadow.\n\nIt shipped first in August 2025, inside Messenger, through React Native Web. The web glass runs on its own GPU layer, so the webview doesn’t heat up the phone.",
        visual: { kind: "glass", view: "anatomy", alt: "A live glass tile over the ShockTalk ocean: drag it, switch its layers, and compare the 2020, iOS and Android recipes" },
        // The glass gallery (Nov 29, 2026): a real screen in the app that shows every glass component, exported for web
        // with React Native Web and hosted in public/glass-gallery/ (tools/import_glass_gallery.sh). Same overlay as the 2020 prototype.
        prototype: { href: "https://austinserio.com/glass-gallery/index.html", label: "Open the glass gallery", width: 390, height: 844, rounded: true, look: "pill", placement: "heading", note: "The app’s own glass components · React Native Web · 2026" },
      },
      {
        label: "Three platforms",
        heading: "Three ways to draw a blur",
        // docs/mobile/ANDROID_SKIA_GLASS_PLAN.md: five failed approaches before Skia.
        body: "Web, iOS and Android each calculate blur differently. iOS has a native glass material and the web has CSS. Android’s blur captures everything behind it, neighbours included, so gold icons glowed onto the tiles beside them. Five fixes failed.\n\nSo I moved Android’s glass to Skia, a graphics engine, and checked each surface against iOS, side by side, until they read alike.",
        visual: {
          kind: "compare",
          device: "phone",
          alt: "The ShockTalk home screen on an iPhone and on an Android phone",
          beforeLabel: "iPhone · Home",
          afterLabel: "Android · Home",
          pairs: [{ label: "Home", before: "/screens/shocktalk-home.jpg", after: "/screens/shocktalk-android-home.jpg", ratio: 720 / 1600 }], // the Android shape, so its screen shows whole
        },
        caption: "Home screen · iPhone vs Android phone · screenshots, 2026",
      },
      {
        // The scheduler (Austin, Nov 29, 2026): where the glass shipped first, in Messenger; his recording of the iOS flow
        // (Nov 29, 2026, status bar repainted to 9:41). The pill opens the same flow from the app, exported for web, on sample data.
        label: "In motion",
        heading: "Booking, one glass step at a time",
        body: "The scheduler is where the glass shipped first, inside Messenger in August 2025. On the iPhone it’s the same flow: how to meet, the platform, how long, a day, a time, then confirm.\n\nEach step slides in over the same ocean, so booking reads as one surface instead of a stack of pages.",
        visual: { kind: "video", src: "/videos/glass-ios-scheduler.mp4", poster: "/videos/glass-ios-scheduler.jpg", alt: "Booking an introduction with Joicy Salgado on iPhone: video or phone, Doxy.me, 15 minutes, a day, a time, then confirm" },
        caption: "Booking on iPhone · screen recording · 2026",
        // Straight into the gallery's booking demo: the real web scheduler on sample data (?flow=booking), nothing booked.
        prototype: { href: "https://austinserio.com/glass-gallery/index.html?flow=booking", label: "Try the booking flow", width: 390, height: 844, rounded: true, look: "pill", placement: "heading", note: "The web scheduler on sample data · nothing is booked" },
      },
    ],

    decisions: [
      {
        heading: "On Android, drop blur where it can’t be trusted",
        // SkiaFrostedGlass.js: gradient-only frost; BackdropBlur left a stuck blurred avatar in the tab bar band.
        body: "Skia stopped the blur bleeding between tiles, but in scrolling lists it left a blurred provider photo stuck under the tab bar. So Android’s tiles and rows draw no blur at all: a dark tint, which Expo’s blur adds on iOS and Skia lacks, under the same frost, tuned against iOS.\n\nThe cost: Android tiles don’t truly blur what’s behind them. Over the soft ocean you can’t tell; over a photo you could. Real blur stays on overlays, like the tab bar and the profile’s section bar.",
        visual: { kind: "phone", android: true, screen: "/screens/shocktalk-android-profile-bar.jpg", alt: "Android phone, Aiyana Smith’s provider profile: the Biography / Approach / Payment bar blurs the bio text scrolling under it" },
        caption: "Android · profile section bar · real blur",
      },
      {
        heading: "Live glass on the tab bar, only where a phone can carry it",
        // docs/mobile/TAB_BAR_ANDROID_BLUR_SAMPLING.md: live tier ≥ 6 GB (~30 Hz scroll resamples); static tier samples the ocean only; Profile → Glass nav bar overrides.
        body: "The tab bar is Android’s one surface with real blur, resampled as you scroll. Moving it onto the GPU cut a frame on a 4 GB Galaxy A14 from about 200 ms to 47, and that was still too slow.\n\nSo phones with 6 GB of RAM or more get live glass, updated about 30 times a second. Below that, the tab bar frosts the ocean alone, and anyone can turn live glass on in their profile. The cost: on those phones, content doesn’t blur under the tab bar unless they opt in.",
        visual: {
          kind: "compare",
          device: "phone",
          alt: "Android phone, Home screen at the same scroll: the tab bar with Glass nav bar off, then on, blurring the provider row under it",
          beforeLabel: "Glass nav off",
          afterLabel: "Glass nav on",
          pairs: [{ label: "Home", before: "/screens/shocktalk-android-glassnav-off.jpg", after: "/screens/shocktalk-android-glassnav-on.jpg", ratio: 720 / 1600 }],
        },
        caption: "Android · Home · Profile → Glass nav bar",
      },
      {
        heading: "A still ocean on Android",
        // docs/mobile/ANDROID_EMULATOR_OBSERVATIONS.md: live MP4 + blur not viable; all Android uses StillOceanBackground.
        body: "On iOS, the ocean behind every screen is a video. On Android, the blur could only sample a still image reliably, and lower-end phones couldn’t carry video and glass together. So every Android phone gets a still frame, and its glass is tuned against that.\n\nThe cost: Android users never see the water move.",
        visual: {
          kind: "compare",
          device: "phone",
          alt: "The Providers screen: an iPhone screen recording with the ocean moving, and an Android screenshot over the still ocean",
          beforeLabel: "iPhone · video",
          afterLabel: "Android · still",
          // the iPhone side is a screen recording (Nov 29, 2026), status bar repainted to 9:41
          pairs: [{ label: "Providers", before: "/videos/glass-ios-providers.jpg", beforeVideo: "/videos/glass-ios-providers.mp4", after: "/screens/shocktalk-android-providers.jpg", ratio: 720 / 1600 }],
        },
        caption: "Providers screen · iPhone recording vs Android screenshot · 2026",
      },
    ],

    process: {
      intro: "Dates come from the Sketch file, the 2020 prototype and the app’s commit history.",
      timeline: [
        { date: "2020", title: "Glass in Sketch", detail: "Every card and tile: a 25 px background blur under a white-to-grey frost, with a soft shadow." },
        { date: "Aug 2020", title: "The prototype", detail: "The glass screens, clickable in InVision, shown in the community interviews in Discovery." },
        { date: "Jun 2025", title: "Apple announces Liquid Glass", detail: "Its own glass material, at WWDC." },
        { date: "Aug 28, 2025", title: "Glass ships inside Messenger", detail: "Booking screens in React Native Web, in Messenger’s built-in browser." },
        { date: "Apr 30, 2026", title: "iOS", detail: "The same components, native, on iOS’s own blur." },
        { date: "Aug 2026", title: "Android parity", detail: "Skia tiles, rounded shadows, the tab bar’s phone tiers, and the design system written down." },
        { date: "Sep 2026", title: "Android ships", detail: "On the same glass, with live blur where the phone can carry it." },
      ],
      notebook: [],
    },

    closing: "Every screen in Talking circles was built on this system, straight from notebook sketches, with no Figma step.",
  },
  {
    project: "wocconwaker",
    slug: "language-tutor",
    index: 1,
    title: "Teaching a language with no speakers",
    summary: "An interactive Woccon tutor built on a reviewed database of everything the research says about the language.",
    deck: "WocconWaker turns Woccon's 143 known words and the research behind them into one source anyone can question in plain English, with a person approving every rule before the tutor uses it.",
    meta: {
      role: "System design + engineering · language committee member",
      timeline: "2025 – 2026",
      team: "The Woccon language committee, with Rebecca Fecher and Dr. Corey Roberts",
      tools: "Python · RAG · React panel · Messenger · Azure",
    },
    hero: { kind: "pair", front: "/screens/wocconwaker-lesson.jpg", back: "/screens/wocconwaker-messenger.jpg", alt: "The WocconWaker tutor in Messenger: a grammar lesson in front, a pronunciation answer with audio behind" },
    pickerVisual: { kind: "pair", front: "/screens/wocconwaker-lesson.jpg", back: "/screens/wocconwaker-messenger.jpg", alt: "" },

    outcome: [
      // Austin's claims (Nov 28, 2026). Adoption is low; that's named in the process intro.
      { value: "1st", label: "interactive learning\ntool for Woccon" },
      { value: "190", label: "cited rules: the most complete\nWoccon source to date" },
      { value: "255", label: "pronunciation clips, the first\naudio of Woccon words" },
    ],

    moments: [
      {
        label: "The problem",
        heading: "Immersion isn't an option",
        body: "Woccon is known from 143 words that John Lawson, an English explorer, wrote down in 1709. No one has spoken it for about 300 years. Everything else we know is scattered across linguistics papers full of notation most readers can't decode, so it's hard to know if you're even reading them right.\n\nWhen members of the language committee tried the tutor on Messenger in summer 2025, they liked it. The one thing they asked for was immersion, which is how you'd learn any living language. With no speakers left, it was never possible.",
        visual: {
          kind: "script",
          alt: "Five entries from John Lawson's 1709 Woccon word list",
          title: "A New Voyage to Carolina · 1709",
          subtitle: "From John Lawson's Woccon word list",
          items: [
            { n: "01", text: "One · tonne" },
            { n: "02", text: "Two · num-perre" },
            { n: "03", text: "Fire · yau" },
            { n: "04", text: "Water · ejau" },
            { n: "05", text: "Acorns · roosomme", note: "rue-sa-may, as the committee later agreed to say it" },
          ],
        },
        caption: "Lawson's word list · 1709 · an explorer's ear, not a linguist's",
      },
      {
        label: "The question",
        heading: "From scattered papers to one rulebook",
        body: "Rebecca Fecher did much of the groundwork, often on her own time: a cleaned-up spelling system and a dictionary built from Lawson's list. As a committee, with the Siouan linguist Dr. Corey Roberts, we read the research together and worked out how to say each word.\n\nMy part was a shared panel for that work: an engine drafts rules from the papers we gathered, each with its source, and a person approves or rejects every one. I built it for the whole committee, but the committee hasn't met in a while, so today it's mostly me, working from Rebecca's research.",
        visual: {
          kind: "script",
          alt: "An edited excerpt from a July 20, 2025 language committee session comparing the Woccon and Catawba words for goose",
          title: "Language committee · Jul 20, 2025",
          subtitle: "Comparing Woccon and Catawba word sets",
          items: [
            { n: "01", text: "Dr. Roberts: What differences do you see between the Woccon and the Catawba for goose?" },
            { n: "02", text: "Rebecca Fecher: The au versus the a." },
            { n: "03", text: "Dr. Roberts: Au in Woccon shows up as a in Catawba. But let's see if that holds up everywhere. It doesn't." },
            { n: "04", text: "Dr. Roberts: Sometimes you can have multiple sets of sound correspondences happening.", note: "Why the engine never makes a word from one match" },
          ],
        },
        caption: "Otter transcript · Jul 20, 2025 · lightly edited for reading",
      },
      {
        label: "The result",
        heading: "The product is the database",
        body: "What we built isn't really a chatbot. It's a database of every grammar, pronunciation and history rule we could find, each tied to the page it came from, plus a dictionary with the committee's pronunciations and audio. As far as we know, it's the most complete Woccon source there is.\n\nThe shift is who can use it. Instead of decoding linguistics papers alone, anyone can ask the tutor a question in plain English and get an answer grounded in that research. Extending Woccon through Catawba comes next; the groundwork is built.",
        visual: { kind: "image", src: "/screens/wocconwaker-rules-moment.jpg", alt: "The panel's language rules, organized by grammar area with counts, each rule showing the source it came from", label: "Language rules" },
        caption: "Language rules · 2026 · every rule tied to its source",
      },
    ],

    decisions: [
      {
        heading: "Messenger, not an app",
        body: "Elders already had Messenger on their phones, so there was nothing to install and no account to make. The panel is the real product; Messenger is a front end that reads from it.\n\nThe cost: Facebook decides what a message can be. Getting audio clips to play inside Messenger took about a dozen fixes over two days.",
        visual: { kind: "desktop", src: "/screens/wocconwaker-dictionary-list.jpg", alt: "The panel's dictionary: 196 base words with their pronunciations, a Listen button, teaching units and citations", phone: "/screens/wocconwaker-vocab.jpg", phoneAlt: "A vocabulary lesson in Messenger asking for the Woccon word for six, and giving the answer, is-sto" },
        caption: "Panel dictionary behind · Messenger lesson in front",
      },
      {
        heading: "The AI answers only from what we've approved",
        body: "The tutor is a RAG model: it answers from our reviewed knowledge base, never from what a general model picked up on the open web. General models read small languages through an English lens and fill gaps with confident guesses, and those guesses spread.\n\nThe cost is speed. Nothing counts until a person approves it, and 54 rules are still waiting.",
        visual: { kind: "desktop", src: "/screens/wocconwaker-review.jpg", alt: "The panel's Pending review screen: rules drafted from Carter (1980), each with its page, and Edit, Approve and Reject on every one" },
        caption: "Pending review · a person approves every rule",
      },
      {
        heading: "Ask each source for one thing",
        body: "An early pass that pulled everything from every paper mixed facts about Woccon with guesses about its ancestors. Now each source is read with one focus, and grammar is split by lineage: a rule about Woccon must cite a Woccon example. Word lists like Lawson's are parsed by code, with AI only adding detail.\n\nThe cost: more setup for every source, and anything outside the focus takes another pass.",
        visual: {
          kind: "script",
          alt: "The engine's extraction settings: one focus per source, grammar split by lineage, Catawba as comparison only",
          title: "Extraction focus",
          subtitle: "What the engine pulls from each source",
          items: [
            { n: "01", text: "Vocabulary · Woccon words only, with the line they came from" },
            { n: "02", text: "Grammar · split by lineage: attested Woccon, Proto-Catawban, Proto-Siouan", note: "A Woccon rule must cite a Woccon example" },
            { n: "03", text: "Pronunciation · sound patterns and the committee's guides" },
            { n: "04", text: "Culture · usage and community context" },
            { n: "05", text: "Catawba · comparison data, never Woccon words" },
          ],
        },
        caption: "Extraction settings · each rule keeps its page and passage",
      },
    ],

    process: {
      intro: "The tutor came first, on a knowledge base assembled by hand from the research; the panel followed a year later to manage it. The tutor still runs on Messenger, but few people use it yet.",
      notebook: [],
      timeline: [
        { date: "May 2025", title: "First lessons on Messenger", detail: "Vocabulary drills and a 23-question grammar quiz, built from all the scholarship the committee had gathered." },
        { date: "Jun 2025", title: "A first demo for Rebecca", detail: "I showed the first version to Rebecca Fecher. We agreed to start small, keep the data in the community's hands, and get feedback before widening it. Committee members tried it over the summer." },
        { date: "Jun 12, 2025", title: "Grammar first", detail: "Dr. Roberts asked to work through everything Woccon's own grammar could tell us before adding material from related languages. I proposed a place to log in and see the rules: the idea behind the panel." },
        { date: "Summer – fall 2025", title: "Agreeing how to say each word", detail: "The committee worked through the list word by word. Rebecca Fecher's cleaned-up dictionary tracks every change." },
        { date: "Feb 2026", title: "Rules from the papers", detail: "An AI pipeline reads the committee's shared library and drafts rules, each tied to its source." },
        { date: "May 2026", title: "The panel", detail: "One place for the language work instead of scattered documents. Its interface came from a design system I generated from Render's dashboard; I later reused it for ShockTalk's compliance center and extended it into ShockTalk's new provider portal." },
        { date: "Aug 2026", title: "Audio, and Catawba as evidence", detail: "255 pronunciation clips in Messenger, generated from the committee's spellings. Catawba sources added as evidence, kept apart from Woccon." },
      ],
    },

    closing: "Next: reviewing the Catawba evidence and working through the reconstruction method with Dr. Roberts and Rebecca, so the database can grow past what Lawson wrote down. The MMIP Policy Analyzer runs on the same rule: a model drafts, people decide.",
  },
  // ── MMIP Policy Analyzer ──────────────────────────────────────────────────────────────
  // Two studies, newest first, like ShockTalk. 01 is the design-led one (2026); 02 is where it started (2023–2025).
  // Sources: Policy-Tracker-OOP-main git log and sources/, the Airtable backup of Nov 19, 2026 (81 live, 330 pending),
  // docs/GOLD_SET.md, the Two Sigma repo's Dec 2021 sheet, Figma file 9wjMrCGEzPefYbCQcBCQim, bill_details_example.xlsx,
  // live screenshots of policy.urbanindigenouscollective.org (Nov 28, 2026), and Austin's answers (Nov 28, 2026).
  {
    project: "mmip",
    slug: "live-tracker",
    index: 1,
    title: "A tracker that finds its own policies",
    summary: "Automating discovery found 330 more policies, and the map had to be redesigned to hold them.",
    // Spine (Austin, Nov 28, 2026): the lasting lesson was how many people revile AI, OpenAI and data centers; the design had to make AI acceptable.
    deck: "I automated MMIP policy discovery in a way people who distrust AI could accept, then redesigned the map to hold five times the data.",
    meta: {
      role: "Product lead, sole designer and engineer",
      timeline: "Aug – Dec 2026",
      team: "With UIC's MMIP task force · a teach-in and survey with the map's users",
      tools: "Figma · Next.js · Tailwind · Qwen (local) · Airtable",
    },
    hero: { kind: "laptop", src: "/screens/mmip-live-drawer.jpg", alt: "The live MMIP policy map with Montana open: its six policies in a drawer beside the map, each with a bill number, session and status" },
    pickerVisual: { kind: "laptop", src: "/screens/mmip-live-drawer.jpg", alt: "" },

    outcome: [
      // Airtable backup, Nov 19, 2026: 81 live, 330 pending.
      { value: "330", label: "more policies found and\nwaiting on review" },
      // sources/state_sources.json (299) + sources/federal_sources.json (96).
      { value: "395", label: "state and federal sources\nchecked every night" },
      { value: "0", label: "calls to a cloud AI: it all runs\non a server UIC owns" },
    ],

    moments: [
      {
        label: "The problem",
        heading: "No one publishes this data",
        body: "There's no feed for MMIP policy. Bills, executive orders, proclamations and DOJ announcements are spread across 50 legislatures, governors' newsrooms and federal sites, so the tracker depended on people searching by hand.\n\nThe analyzer I'd built made each entry fast, but someone still had to find the policy first. The map fell behind, and it couldn't show national policies at all.",
        visual: { kind: "laptop", src: "/screens/mmip-twosigma-map.jpg", alt: "The original MMIP map from 2021: states shaded green, red and blue over a street map of North America, with a status key and a gray sidebar", ratio: 2000 / 1155 },
        caption: "The original map · Two Sigma Data Clinic · 2021",
      },
      {
        label: "The question",
        heading: "What would advocates do with five times the data?",
        // Teach-in date from the Zoom chat's timestamps (Oct 22, 2026). Attendees stay anonymous: never name anyone from the chat.
        body: "I wrote a survey with Ariel Richer, an implementation scientist at the University of Utah, and sent it to the task force and the old map's users in September. On October 22, I hosted a teach-in, previewed the redesign and had attendees fill it out. 11 people have answered so far, out of about 14 expected.\n\nThey wanted to stay informed without checking back: alerts for the states they work in, national updates and a monthly digest. One attendee called the local model “responsible AI use.” Another asked about Puerto Rico and the territories, now on the roadmap.",
        visual: {
          kind: "script",
          alt: "Six questions from the MMIP Policy Tracker survey",
          title: "MMIP Policy Tracker survey · 2026",
          subtitle: "Written with Ariel Richer · questions only; answers stay private",
          items: [
            { n: "01", text: "What's your relationship to the MMIP crisis?" },
            { n: "02", text: "Have you previously used UIC's MMIP Policy Tracker?" },
            { n: "03", text: "I found the information I was looking for when using the MMIP policy tracker. (1–5)" },
            { n: "04", text: "I would agree the policy tracker provides accurate and culturally relevant interpretations. (1–5)" },
            { n: "05", text: "Which of the following new features would better empower your MMIP work and advocacy?", note: "State updates, national updates, a monthly digest, trend reports, or your own" },
            { n: "06", text: "Please rank your chosen features in order of priority." },
          ],
        },
        caption: "Survey questions · Sep – Oct 2026",
      },
      {
        label: "The result",
        heading: "A map built for hundreds of policies",
        body: "In Figma, I designed a dark map in UIC's teal and gold, with a hatch for pending so color isn't the only cue. A state opens a drawer beside the map; a bill's analysis opens full width over it. Closing the drawer closes everything; closing the analysis keeps the list.\n\nEvery state's list can run long now, so the drawer has search and filters, and a separate list view shows every policy at once.",
        visual: { kind: "laptop", src: "/screens/mmip-figma-drawer.jpg", alt: "The Figma design: Minnesota selected, its policies in a drawer beside the map, each with a bill number and a status pill", ratio: 2000 / 1120 },
        caption: "State drawer · Figma · sample data",
      },
    ],

    inspiration: {
      heading: "Start from the best, then make it mine",
      intro: "Before designing, I look for the best-made versions of what I'm building. For the map, I studied five policy trackers, plus the Sovereign Bodies Institute's MMIP database, the closest in subject, for how it handles sensitive data.",
      featured: {
        reference: { src: "/screens/ref-guttmacher-map.jpg", label: "Guttmacher Institute · Abortion policy map · My favorite" },
        mine: { src: "/screens/mmip-live-map.jpg", label: "Mine · MMIP Policy Tracker · Nov 2026" },
        kept: "The structure: a title, a plain-language explainer and a “current as of” date above a wide map, the legend beside it, and a few clear tiers instead of raw counts.",
        changed: "A dark, mono look in UIC's teal and gold, counts by status above the map, a hatch so status never relies on color alone, national policies, and a drawer that opens a state's bills without leaving the map.",
      },
      items: [
        { name: "Guttmacher Institute · State page", src: "/screens/ref-guttmacher-state.jpg", took: "One summary per state, then the policies in effect as a short list." },
        { name: "Trans Legislation Tracker", src: "/screens/ref-translegislation.jpg", took: "Passed, active and failed counts right above the map, and a panel for each bill." },
        { name: "TransLash Media · Legislation dashboard", src: "/screens/ref-translash.jpg", took: "The same data in a dark, type-forward dashboard." },
        { name: "Epstein Becker Green · State AI law tracker", src: "/screens/ref-ebg.jpg", took: "Policy areas as filter pills, with summaries that open in place." },
      ],
    },

    beforeAfter: {
      before: { kind: "laptop", src: "/screens/mmip-twosigma-ny.jpg", alt: "The original map: New York's four policies in a popup over a street map", ratio: 2000 / 1155 },
      after: { kind: "laptop", src: "/screens/mmip-live-ny.jpg", alt: "The redesigned map: New York open in a drawer", ratio: 2000 / 1155 },
      caption: "The same four New York policies, before and after: a popup over a street map, then a drawer built for long lists, with search, filters, sessions and status.",
      compare: {
        beforeLabel: "Before · 2021",
        afterLabel: "After · 2026",
        alt: "New York's policies on the MMIP map",
        device: "laptop",
        // full Two Sigma screenshot (map + left sidebar) and live drawer at the same 2000 × 1155 ratio
        pairs: [{ label: "New York", before: "/screens/mmip-twosigma-ny.jpg", after: "/screens/mmip-live-ny.jpg", ratio: 2000 / 1155 }],
      },
    },

    decisions: [
      {
        heading: "Run the AI on our own server",
        body: "Over the years I learned how many people in this work distrust AI, OpenAI and the data centers behind them. So analysis moved off ChatGPT to an open model (Qwen) on a GPU server UIC owns. The data stays with the community, and the work adds nothing to the demand for hyperscale data centers, which keep being proposed on Native land.\n\nThe cost: UIC bought the hardware, and I keep it running. When the model went down quietly, nothing got found, so I added health alerts.",
        visual: {
          kind: "script",
          alt: "The steps of the nightly run",
          title: "Nightly run",
          subtitle: "On UIC's server · results land in a Pending table",
          items: [
            { n: "01", text: "Search LegiScan and 395 state and federal sources" },
            { n: "02", text: "Read the full text, with OCR for scans" },
            { n: "03", text: "Check it's about MMIP, with a confidence score" },
            { n: "04", text: "Draft the analysis with the same questions as before" },
            { n: "05", text: "Add it to Pending and post a Slack digest", note: "Nothing goes on the map until a person approves it" },
          ],
        },
        caption: "The nightly run · every step on hardware UIC owns",
      },
      {
        heading: "Hold 330 policies back",
        body: "AI drafts don't go on the map. The task force reviews a sample, and every change they make goes into a gold set that scores the remaining drafts. A high score speeds up review; a person still publishes.\n\nThe cost: the map shows 81 policies while 330 wait. They're due out in December 2026.",
        visual: {
          kind: "script",
          alt: "Four entries from the gold set, each with what the reviewer changed",
          title: "Gold set · Oct – Nov 2026",
          subtitle: "What reviewers changed in the AI's drafts",
          items: [
            { n: "01", text: "CA AB1854 · task force on missing Native women · summary, centering Indigenous voices" },
            { n: "02", text: "CO HB1199 · forensic evidence process · gender-inclusive language" },
            { n: "03", text: "IA SF2208 · missing person clearinghouse · nothing changed" },
            { n: "04", text: "IL HB541 · rejected: not about MMIP", note: "Wrong finds teach the scorer too" },
          ],
        },
        caption: "Gold set log · each row records the reviewer's changes",
      },
      {
        heading: "Build the design system before the features",
        body: "Every color, type style and spacing value in the Figma file became a token in code, along with components like the status pills, drawer and filters. It took longer up front than building screens directly.\n\nIt paid off when the survey's features came in: the state alerts, the monthly digest and their emails shipped in one day, already on brand.",
        visual: { kind: "phone", screen: "/screens/mmip-email-digest-phone.jpg", alt: "The monthly digest email on a phone: the tracker's mono headings, teal accents and status pills" },
        caption: "Monthly digest email · preview with sample data",
      },
    ],

    process: {
      intro: "The data came first, then the research and design, then the build. Dates come from the repo's history.",
      notebook: [],
      timeline: [
        { date: "Aug 1, 2026", title: "Off the cloud", detail: "Analysis moved from OpenAI to a local Qwen model, and a nightly search started filling a Pending table for review." },
        { date: "Aug – Sep 2026", title: "Sources", detail: "299 state pages (legislatures, governors and attorneys general) and 96 federal sources, including the Federal Register and U.S. Attorneys' offices." },
        { date: "Sep 2026", title: "Research and design", detail: "Five reference trackers, a survey written with Ariel Richer, and the Figma design." },
        { date: "Oct 14 – Nov 9, 2026", title: "Reviews for the gold set", detail: "Task force members checked AI drafts against the source text and logged every change." },
        { date: "Oct 21 – 24, 2026", title: "Built from the design system", detail: "Next.js and Tailwind, with the Figma tokens in code and a public API behind the map." },
        { date: "Oct 22, 2026", title: "Teach-in", detail: "A preview of the redesign, where attendees filled out the survey." },
        { date: "Nov 2026", title: "Live", detail: "State alerts, a monthly digest, embeddable map and list views for partner sites, and analytics, at policy.urbanindigenouscollective.org." },
      ],
    },

    closing: "Next: the 330 waiting policies in December, embedding the map on the sites of NIWRC and MMIR Utah, then trends over time, whether measures like task forces work, and Puerto Rico and the U.S. territories.",
  },
  {
    project: "mmip",
    slug: "analyzer",
    index: 2,
    title: "Two hours to ten minutes",
    summary: "A spreadsheet no one could keep consistent became a tool that drafts each analysis for a person to check.",
    deck: "I turned a messy spreadsheet into an analyzer that drafts each policy's analysis in minutes, for volunteers to review.",
    meta: {
      role: "Product lead, designer and engineer",
      timeline: "2023 – 2025",
      team: "Led five volunteer reviewers · original map by the Two Sigma Data Clinic",
      tools: "Python · Flask · GPT-4o mini · Airtable · LegiScan",
    },
    hero: { kind: "laptop", src: "/screens/mmip-live-bill.jpg", alt: "A bill's analysis on the tracker today: Montana SB312, passed, with the answer to each question as a pill, then a summary, pros and cons" },
    pickerVisual: { kind: "laptop", src: "/screens/mmip-live-bill.jpg", alt: "" },

    outcome: [
      // 2 h 10 min → 10 min (Austin, Nov 28, 2026): 92% less.
      { value: "92%", label: "less time per policy:\n2 h 10 min down to 10 min" },
      { value: "<1¢", label: "per analysis\nwith GPT-4o mini" },
      // Austin's estimate; the volunteers' original sheets are lost.
      { value: "~30", label: "policies added by the\nvolunteer team (estimate)" },
    ],

    moments: [
      {
        label: "The problem",
        heading: "The spreadsheet fell apart",
        body: "The tracker began as an intern's spreadsheet. Volunteers kept it up without a shared format, so one column held a number in one row and a paragraph in the next.\n\nThe Two Sigma Data Clinic built a map on top of it in a 2021 hackathon. When I took over its upkeep, a single entry took 2 hours and 10 minutes: find the bill, read it, then answer each question by hand.",
        visual: {
          kind: "script",
          alt: "Five columns from the 2021 policy tracker spreadsheet, with the values found in them",
          title: "Policy tracker sheet · Dec 2021",
          subtitle: "65 rows · what the columns actually held",
          items: [
            { n: "01", text: "Status · 1, 2, 0, or blank in 32 rows" },
            { n: "02", text: "House Number · “two numbers - 369 and 368”" },
            { n: "03", text: "Survivor / Relative Input · “3” in one row, a paragraph in another", note: "Same column, two formats" },
            { n: "04", text: "Indigenous Sponsorship · “None,” “None Self-Identified,” “Not Publicly Available”" },
            { n: "05", text: "Last Update · blank in 30 rows" },
          ],
        },
        caption: "The sheet behind the original map · 2021",
      },
      {
        label: "The question",
        heading: "Could a model do the first read?",
        body: "The slow part wasn't typing. It was reading a long bill and answering the same questions every time, in the same format.\n\nI wrote those questions into a tool: paste a LegiScan link, a government page or a PDF, and it returns one row, matching the columns of the Airtable base behind the map.",
        visual: {
          kind: "script",
          alt: "The questions the analyzer answers for every policy",
          title: "The analysis · every policy",
          subtitle: "One column each in Airtable",
          items: [
            { n: "01", text: "Summary, strengths and gaps" },
            { n: "02", text: "Mechanisms for evaluation?" },
            { n: "03", text: "Gender-inclusive language?" },
            { n: "04", text: "Prevention efforts?" },
            { n: "05", text: "Survivor and relative input?" },
            { n: "06", text: "Centering of Indigenous voices?" },
            { n: "07", text: "Indigenous sponsors?", note: "Matched against a database of Native legislators, not guessed" },
          ],
        },
        caption: "Analysis questions · from the 2021 sheet's columns",
      },
      {
        label: "The result",
        heading: "The job became review",
        body: "An entry went from 2 hours and 10 minutes to about 10, for less than a penny. Most of that time is a person checking the draft against the bill.\n\nI led a volunteer team through it: Trini Simms, Ellis Clay, Rushika Dias, Shalini Basu and Meghana Nayak. I trained them, answered their questions and changed the tool when they hit problems. They found it easy to use and added about 30 policies.",
        visual: {
          kind: "script",
          alt: "The analyzer's answers for Alaska bill SB211",
          title: "Analyzer output · AK SB211",
          subtitle: "One row, ready for a person to check",
          items: [
            { n: "01", text: "Missing/murdered Indigenous Women; Report · Failed" },
            { n: "02", text: "Mechanisms for evaluation · Yes: a final report and recommendations" },
            { n: "03", text: "Gender-inclusive language · Yes: “Women, Girls, and Two-Spirit Persons”" },
            { n: "04", text: "Prevention efforts · Yes: police training requirements" },
            { n: "05", text: "Survivor / relative input · No", note: "A reviewer checks every answer against the bill" },
            { n: "06", text: "Categories · Taskforce, Law enforcement, Data collection" },
          ],
        },
        caption: "From the analyzer's example export · 2024",
      },
    ],

    decisions: [
      {
        heading: "Draft, never publish",
        body: "The tool fills in a spreadsheet; a person checks it and uploads it. AI analysis of bills about violence against Native people can't go out unchecked.\n\nThe cost: review is still the bottleneck. That's why the next version scores drafts before anyone reads them.",
      },
      {
        heading: "Fixed questions, fixed columns",
        body: "Instead of a chat, the tool asks the same questions every time and writes them into the columns the map already reads. It also checks Airtable for duplicates.\n\nThe cost: a new question means a code change, not a new prompt.",
      },
      {
        heading: "Any link, any format",
        body: "Policies live on LegiScan, on government sites and in scanned PDFs, so the tool reads all three, with OCR for scans and the Federal Register's API for executive orders.\n\nThe cost: every new kind of source needed its own reader.",
      },
    ],

    process: {
      intro: "Dates come from the two repos' commit history.",
      notebook: [],
      timeline: [
        { date: "Dec 2021", title: "The map", detail: "The Two Sigma Data Clinic built the first map from the spreadsheet in two hack days." },
        { date: "Sep 2023", title: "I take over the data", detail: "Keeping the map in sync with the Airtable base behind it." },
        { date: "Apr 2024", title: "First analyzer", detail: "Paste links, get a spreadsheet back." },
        { date: "Sep 2024", title: "GPT-4o mini", detail: "Better answers for less than a penny each. Kaushik Mohan of the Two Sigma Data Clinic fixed the progress bar." },
        { date: "Oct 2024", title: "The volunteer team starts", detail: "LegiScan links, Airtable duplicate checks, and questions split one per column." },
        { date: "Dec 2024", title: "Scanned documents", detail: "OCR for PDFs and the Federal Register's API for executive orders." },
      ],
    },

    closing: "The analyzer made each entry fast, but finding the policies was still done by hand. In 2026, I automated that too: the nightly search, the redesigned map and the alerts in study 01.",
  },
];

/** A project's studies, in order. */
export const studiesFor = (project: CaseStudy["project"]) =>
  CASE_STUDIES.filter((s) => s.project === project).sort((a, b) => a.index - b.index);

export const findStudy = (project: string, slug: string) =>
  CASE_STUDIES.find((s) => s.project === project && s.slug === slug);

/** The walk's project for a study's project key. */
export const projectFor = (project: CaseStudy["project"]): Project => PROJECTS.find((p) => p.variant === project)!;

/** Where "Read the case study/studies" goes: the picker when there are several, else the one study. */
export function caseStudyHref(project: CaseStudy["project"]): string | null {
  const list = studiesFor(project);
  if (list.length > 1) return `/work/${project}`;
  if (list.length === 1) return `/work/${project}/${list[0].slug}`;
  return null;
}

/** Copy on the picker that isn't a study's own. */
export const PICKER_INTRO: Partial<Record<CaseStudy["project"], string>> = {
  shocktalk: "The glass design system it runs on, group healing, the infrastructure behind it, and the research where it began.",
  mmip: "From a spreadsheet to an analyzer, then a tracker that finds its own policies.",
};

/** "01", "02"… */
export const pad = (n: number) => String(n).padStart(2, "0");
