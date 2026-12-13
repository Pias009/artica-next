/**
 * The starter posts for News & blog, written in the body format of src/lib/news/model.ts. scripts/seed-news.mjs puts
 * them in the database once; after that they belong to the admin panel (Admin → News & blog), where they are edited,
 * unpublished or deleted like any other post. tests/news.test.mjs checks each one parses and uses only allowed photos.
 *
 * Facts stay within what the site already states (README / PRODUCT.md): the five styles, 12-pair cases, 300 pairs per
 * style, samples in 10 days, bulk in 45, delivery in 20, private label from 600 pairs. Photos are the company's own
 * factory and showroom shots (the About page's, on Cloudinary). No customers, press or certificates are named.
 */

const CDN = "https://res.cloudinary.com/doulxmmm/image/upload";
const photo = (version, slug) => `${CDN}/${version}/chime-long/about/${slug}.jpg`;

const P = {
  showroomTable: photo("v1795585611", "showroom-table"),
  showroomWide: photo("v1795585613", "showroom-wide"),
  showroomWall: photo("v1795585612", "showroom-wall"),
  showroomMeeting: photo("v1795585609", "showroom-meeting"),
  showroomShelves: photo("v1795585610", "showroom-shelves"),
  sewingHall: photo("v1795585599", "hero-sewing-hall"),
  cutting: photo("v1795585615", "step-cutting"),
  stitching: photo("v1795585619", "step-stitching"),
  lasting: photo("v1795585617", "step-lasting"),
  finishing: photo("v1795585616", "step-finishing"),
  cartons: photo("v1795585614", "step-cartons"),
  container: photo("v1795585614", "step-container"),
  sample1: photo("v1795585601", "room-sample-1"),
  sample2: photo("v1795585602", "room-sample-2"),
  testing: photo("v1795585604", "room-testing-1"),
  conveyor: photo("v1795585575", "floor-10"),
  packing: photo("v1795585576", "floor-12"),
  boxes: photo("v1795585579", "floor-16"),
  boxing: photo("v1795585580", "floor-19"),
  pallets: photo("v1795585582", "floor-22"),
  warehouse: photo("v1795585601", "hero-warehouse"),
};

const AUTHOR = "Chime Long team";

export const SEED_POSTS = [
  {
    slug: "five-winter-styles-open-for-sampling",
    kind: "news",
    featured: true,
    publishAt: "2026-12-10T08:00:00Z",
    title: "Five winter styles are open for sampling",
    excerpt:
      "Nord, Tundra, Mira, Mira Tall and Pop are ready to sample for next winter. Samples ship in about 10 days, and bulk orders start at 300 pairs per style.",
    cover: P.showroomTable,
    coverAlt: "Boots displayed on a white table in front of full shelves in the showroom",
    tags: ["Winter line", "Samples", "New styles"],
    body: `The winter range is open for sampling. Five styles cover men, women and kids, and every one ships in mixed-size cases of 12 pairs.

## The five styles

- **Nord** (men, US 7–13): a full-grain leather lace-up with a warm lining and a 6 mm rubber lug outsole, rated to −25°C.
- **Tundra** (men, US 7–13): a leather zip boot with a warm lining and a rubber lug sole.
- **Mira** (women, US 5–10): a soft black suede ankle boot with a side zip and a warm lining.
- **Mira Tall** (women, US 5–10): the tall version of Mira, in the same suede and zip.
- **Pop** (kids, Youth 11–4): a pink patent lace-up with a welt-look rubber sole.

Each style has its own page in the [catalog](/catalog), with every view, the materials and the size ratio inside a case.

![Finished black ankle boots being checked on the line](${P.finishing})

## How sampling works

1. Add the styles you want to your inquiry list and send it, or [ask for samples](/send-inquiry) directly.
2. We reply within 24 hours with a quote and confirm the sample pairs.
3. Samples ship in about 10 days, so you can check fit, materials and finish in your own hands.
4. Once you approve them, bulk production takes about 45 days and door-to-door delivery about 20 more.

## Order terms

The minimum is **300 pairs per style**, which is 25 cases of 12 pairs, and orders go up in steps of 5 cases. Private label starts at 600 pairs, and tier pricing at 1,000 pairs per style.

Questions about a style? [Send us a note](/contact) and the buyer desk will answer.`,
  },
  {
    slug: "inside-the-showroom",
    kind: "news",
    featured: false,
    publishAt: "2026-12-03T08:00:00Z",
    title: "Inside the showroom where buyers review samples",
    excerpt:
      "A walk through our showroom: three walls of boots, a long table for comparing pairs side by side, and a meeting room for going through the line.",
    cover: P.showroomWide,
    coverAlt: "The showroom seen from the entrance, with a long white table",
    tags: ["Showroom", "Factory"],
    body: `Photos on a screen only tell part of the story. A boot has to be held, flexed and tried on before it goes on your shelf, and that is what the showroom is for.

![A wall of boots on lit shelves](${P.showroomWall})

## What is on the shelves

The shelves run along three walls of the room. They hold the current line next to earlier styles and material options, so you can see how a leather or a suede looks in a finished boot and not only as a swatch.

The long white table in the middle is where pairs get compared side by side: one sole against another, one lining against another, the same style in two colours.

![The meeting room where buyers review samples](${P.showroomMeeting})

## The meeting room

Next door is a quieter room for going through the line in detail: size ratios, case quantities, timelines and any private-label changes. Decisions made here go straight into your quote.

> The fastest way to choose a style is to put two of them in your hands at once.

Can't travel? Ask for samples and we'll send the pairs to you instead. To arrange a visit, [get in touch](/contact).`,
  },
  {
    slug: "when-to-order-for-next-winter",
    kind: "news",
    featured: false,
    publishAt: "2026-11-25T08:00:00Z",
    title: "Ordering for next winter: when to start",
    excerpt:
      "From the first sample request to boots at your door takes about 75 days, plus your review time. Here is how to work back from the day you want them on the shelf.",
    cover: P.container,
    coverAlt: "Cartons loaded inside a shipping container",
    tags: ["Planning", "Lead times", "Winter line"],
    body: `Winter boots sell in a short window. Miss it, and the stock waits a year. The safest plan works backwards from the day the boots need to be on your shelf.

## The timeline

- **Quote:** within 24 hours of your inquiry.
- **Samples:** about 10 days to reach you.
- **Your review:** as long as you need, but every week here moves the rest of the plan.
- **Bulk production:** about 45 days after you approve the samples.
- **Delivery:** about 20 days door to door.

Add those up and it is roughly **75 days from asking for samples to boots at your door**, plus however long you take to decide.

![Stacks of packed export cartons](${P.cartons})

## A worked example

Say you want boots on the shelf by mid-October. Count back about 65 days for production and delivery, and you need to approve samples by early August. Leave a couple of weeks for your review and the sample request should go out in mid-July.

We'd add a buffer on top. Busy months fill production lines early, and a week of slack is cheaper than a week of empty shelves.

## Plan your own dates

The [order calendar](/order-calendar) does this sum for you: pick the day you need the boots and it shows when each step has to happen.`,
  },
  {
    slug: "from-leather-to-carton-how-a-winter-boot-is-made",
    kind: "blog",
    featured: false,
    publishAt: "2026-11-18T08:00:00Z",
    title: "From leather to carton: how a winter boot is made",
    excerpt:
      "Cutting, stitching, lasting, finishing and packing: the steps every pair goes through on our factory floor, and what we look for at each one.",
    cover: P.sewingHall,
    coverAlt: "Rows of stitching stations in the sewing hall",
    tags: ["Factory", "How it's made"],
    body: `A winter boot looks simple from the outside. Inside, it is dozens of parts that have to meet exactly, or the boot leaks, rubs or loses its shape. Here is the route a pair takes through the factory.

## 1. Cutting

The upper starts as a hide or a roll of suede. A cutting machine stamps out the pattern pieces, and each piece is placed to avoid scars and thin spots in the leather.

![A cutting machine cutting leather pattern pieces](${P.cutting})

## 2. Stitching

The pieces go to the sewing hall, where the upper is stitched together: the quarters, the vamp, the zip or eyelets, and the lining for the insulated styles. This is where most of a boot's look is decided, so seams are checked as they come off each station.

![Workers stitching uppers at sewing stations](${P.stitching})

## 3. Lasting

The stitched upper is pulled tight over a last, the foot-shaped form that gives the boot its fit. Lasting sets the shape for the life of the boot, so it is done on machines and checked by hand.

![Brown leather shoes on a lasting machine](${P.lasting})

## 4. Sole and finishing

The outsole is attached and pressed, then the boot moves down the finishing line: cleaning, edge finishing, laces, and a check of every pair before it leaves the line.

## 5. Packing

Finished pairs are boxed and packed into mixed-size cases of 12, then into export cartons ready for the container.

Want to see it in person? The [About page](/about) has more of the factory, or you can [arrange a visit](/contact).`,
  },
  {
    slug: "how-a-12-pair-mixed-size-case-works",
    kind: "blog",
    featured: false,
    publishAt: "2026-11-11T08:00:00Z",
    title: "How a 12-pair mixed-size case works",
    excerpt:
      "Every style ships in cases of 12 pairs with a set spread of sizes. Here is what is inside a men's, women's and kids' case, and why the ratio is built that way.",
    cover: P.boxes,
    coverAlt: "Shoe boxes stacked at a packing table",
    tags: ["Ordering", "Sizes", "Cases"],
    body: `Wholesale boots don't ship one size at a time. Each case holds 12 pairs in a fixed spread of sizes, so one case gives you a full size run on the shelf.

## What is in a case

**Men's case** (US 7–13), 12 pairs:

- 1 pair each of 7, 12 and 13
- 2 pairs each of 8, 9 and 11
- 3 pairs of 10

**Women's case** (US 5–10), 12 pairs:

- 1 pair each of 5 and 10
- 2 pairs each of 6 and 9
- 3 pairs each of 7 and 8

**Kids' case** (Youth 11–4), 12 pairs:

- 1 pair each of 11, 3 and 4
- 2 pairs each of 12, 13 and 2
- 3 pairs of 1

![Boxing finished pairs into cases](${P.boxing})

## Why this ratio

The middle sizes sell fastest, so they get the most pairs. The edges of the run get one pair each, so you can still serve those customers without ending the season with a pile of size 13s.

## How it adds up

- The minimum is **25 cases per style**, which is 300 pairs.
- Orders go up in **steps of 5 cases** (60 pairs).
- Private label starts at 600 pairs per style.

For the measurements behind each size, see the [size guide](/size-guide). To turn cases into pallets and containers, try the [buyer desk](/buyer-desk).`,
  },
  {
    slug: "starting-a-private-label-boot-line",
    kind: "blog",
    featured: false,
    publishAt: "2026-11-04T08:00:00Z",
    title: "Starting a private-label boot line: what to prepare",
    excerpt:
      "Your name on the boot, the box and the carton. What to have ready before you ask, what can change, and how sampling works for a private-label order.",
    cover: P.sample2,
    coverAlt: "Sample makers at work tables in the sample room",
    tags: ["Private label", "Samples"],
    body: `Private label means the boots carry your brand, not ours. It starts at **600 pairs per style**, and the work happens in the sample room before a single bulk pair is made.

## What to have ready

- **Your logo** as a vector file, and where you want it: on the boot, the insole, the box, the carton.
- **The base style** from our range you want to start from, or a reference photo of what you have in mind.
- **Colours and materials**, if you want them changed from the standard.
- **Your quantities and dates**, so we can tell you early if the timeline works.

![Pattern makers at cutting machines in the sample room](${P.sample1})

## How the sample round works

1. You send the brief, and we reply within 24 hours with questions and a quote.
2. The sample room makes the first pairs with your branding.
3. You check them, and we adjust until they are right.
4. Once you approve, the approved sample becomes the standard the bulk order is checked against.

> The approved sample is the contract: every bulk pair is measured against it.

## What changes the timeline

Branding on standard materials moves fastest. New colours or materials add time, because they have to be sourced and approved before production. Tell us early and we'll plan for it.

Read more on the [private label page](/private-label), or [send us your brief](/contact).`,
  },
  {
    slug: "what-we-check-before-a-carton-is-sealed",
    kind: "blog",
    featured: false,
    publishAt: "2026-10-28T08:00:00Z",
    title: "What we check before a carton is sealed",
    excerpt:
      "Every batch is inspected before it ships. A look at what gets checked on the line, in the testing room and at the packing table.",
    cover: P.conveyor,
    coverAlt: "Workers at a conveyor finishing line",
    tags: ["Quality", "Factory"],
    body: `A problem found at the factory costs minutes. The same problem found in your store costs a customer. So the checks happen before the carton is closed, not after it arrives.

## On the line

Every pair is looked at as it comes off the finishing line:

- Stitching: straight, even, with no loose ends or skipped stitches.
- Glue lines: clean, with no residue on the upper.
- The pair: left and right match in colour, height and shape.
- Zips and laces: they run and tie the way they should.

![Test benches in the testing room](${P.testing})

## In the testing room

Pairs are pulled from production and tested on the benches in the testing room, to check that materials and construction hold up the way the approved sample did.

## At the packing table

Before a case is closed, the sizes inside are checked against the case ratio, so a 12-pair case really has the run it should. Cartons are marked so you can see what is inside without opening them.

![A packing station with cartons](${P.packing})

## What you can ask for

Every order is inspected before shipment, and the balance is due against the pre-shipment inspection. The [quality page](/quality) has more on how batches are checked and which test reports you can request.`,
  },
  {
    slug: "planning-a-shipment-cases-pallets-containers",
    kind: "blog",
    featured: false,
    publishAt: "2026-10-21T08:00:00Z",
    title: "Planning a shipment: cases, pallets and containers",
    excerpt:
      "How 12-pair cases turn into pallets and a container load, and what to decide before your boots leave the factory.",
    cover: P.pallets,
    coverAlt: "Packed cartons on pallets",
    tags: ["Shipping", "Planning"],
    body: `Once the order is placed, the question becomes how it travels. Shipping costs are easiest to control when you know how many cases you have and how they stack.

## From pairs to pallets

- One case holds **12 pairs**.
- One style at the minimum is **25 cases**, or 300 pairs.
- An indicative pallet holds about **30 cases**, or 360 pairs.

These numbers are a starting point. The exact load depends on the styles in the order, since tall boots take bigger cartons than ankle boots, and we confirm it on every quote.

![Cartons loaded inside a shipping container](${P.container})

## Full container or shared space

A larger order across several styles can fill its own container. A smaller one can share space, which costs less up front but can take longer, because it waits for the rest of the load.

## Door to door

Delivery is quoted door to door, and takes about 20 days once the boots leave the factory. Tell us the ship-to country when you inquire, so the quote includes the right route.

Work out your own load with the [container planner](/container-planner), or read the [shipping page](/shipping) for the details.`,
  },
].map((p) => ({ ...p, author: AUTHOR }));
