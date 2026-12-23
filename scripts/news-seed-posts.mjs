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
    body: `You can now order samples of five boots from our winter range: two for men, two for women and one for kids. Samples ship in about 10 days. If you like what you see, bulk orders start at 300 pairs per style, packed in 12-pair cases of mixed sizes.

## The five styles

**Nord** is the men's lace-up: full-grain leather, a warm shearling-blend lining and a 6 mm rubber lug outsole rated to −25°C. **Tundra** is the men's zip boot, in smooth leather with a long diagonal side zip and a stitched cap toe. Both come in US 7–13.

For women, **Mira** is a black suede ankle boot with an inside zip and a block heel. **Mira Tall** is the same suede and zip taken up to a 38 cm knee-high shaft. Both come in US 5–10.

**Pop** is the kids' one, in Youth 11–4: a pink patent lace-up with 8 eyelets, black collar trim, a side zip and a welt-look rubber sole. Every style has its own page in the [catalog](/catalog), with the materials and the number of pairs per size in a case.

![Finished black ankle boots being checked on the line](${P.finishing})

## How to get samples

1. Add the styles you're interested in to your inquiry list, or just [ask for samples](/send-inquiry).
2. We'll reply within 24 hours with tier pricing and the courier details.
3. Your samples ship by express air in about 10 days. Try them on, flex them and look closely at the leather and finish.
4. Once you approve them, bulk production takes about 45 days, and door-to-door delivery about 20 more.

## Minimums and pricing

The minimum is **300 pairs per style**. That's 25 cases of 12, and you can add to it in steps of 5 cases (60 pairs). Your own branding or custom colours start at 600 pairs per style, and tier pricing starts at 1,000. If you go on to order 300 pairs or more, we credit your sample fees in full.

Got a question about materials, sizing or landed cost? [Ask the trade desk](/contact) and you'll have a quote within one working day.`,
  },
  {
    slug: "how-to-import-wholesale-winter-boots-from-china",
    kind: "blog",
    featured: false,
    publishAt: "2026-12-07T08:00:00Z",
    title: "How to import wholesale winter boots from China",
    excerpt:
      "Importing winter boots from China for the first time? What to check, when to order and what it takes: 300-pair minimums, 10-day samples, DDP or FOB shipping, and quality checks.",
    cover: P.showroomWall,
    coverAlt: "Winter boots arranged on lit shelves inside the Chime Long wholesale showroom",
    tags: ["Importing", "Winter boots", "Wholesale", "DDP shipping", "Quality control"],
    body: `If you're importing winter boots from China for the first time, allow about 75 days from asking for samples to boots at your door, plus the time you take to review them. With us that's 10 days for samples, 45 for bulk production and 20 for shipping. Orders start at 300 pairs per style in 12-pair mixed-size cases, and you'll have a quote within 24 hours.

Most of the problems we'd want you to avoid start before you've paid a deposit: skipping the samples, guessing at lead times, or picking a shipping term that doesn't suit you. They're hard to fix once the ship has sailed, so this guide goes through an order in the sequence you'll deal with it.

## Minimums and what's in a case

Every colour of every style has to be cut, dyed and set up on the lasting line separately. That's why the minimum applies to each style and colour, and you can't spread it over a mixed assortment.

### Catalog styles and private label

Catalog styles start at **300 pairs per style**, which is 25 cartons of 12 pairs. After that you add 5 cases (60 pairs) at a time. If you want the same boot in two colours, that's 300 pairs of each, so 600 in total.

If you want your own logo on the insole, pull tab or shoe box, plan on **600 pairs per style** using our existing lasts and soles. A custom outsole needs its own tooling and starts at 1,200 pairs. At 1,000 pairs per style you reach tier pricing, and you can also change the size split inside each case.

### Inside a 12-pair case

Standard cases come with the sizes already mixed. The middle sizes get two or three pairs because they sell the most, and the sizes at each end get one:

- Men's (US 7–13): 1 pair each of 7, 12 and 13, 2 pairs each of 8, 9 and 11, and 3 pairs of 10.
- Women's (US 5–10): 1 pair each of 5 and 10, 2 pairs each of 6 and 9, and 3 pairs each of 7 and 8.
- Kids' (Youth 11–4): 1 pair each of 11, 3 and 4, 2 pairs each of 12, 13 and 2, and 3 pairs of 1.

If your customers shop in EU or UK sizes, check the [size guide](/size-guide) before you settle on quantities.

## Before you pay a deposit

Check two things before you sign anything: that the company is who it says it is, and that the boot is as good in your hands as it looked on screen.

![Sample makers inspecting winter boot prototypes at work tables](${P.sample2})

### Check the supplier

Ask for the supplier's Chinese business licence and look up the unified social credit code on the official [National Enterprise Credit Information Publicity System](https://www.gsxt.gov.cn/). The name there should match the one on your proforma invoice.

Then ask for a live video tour, so you can see the showroom and the lines running. When the invoice comes, pay only into the company bank account printed on it. If you get an email saying the bank details have changed, don't pay until you've checked by phone. Our [verify us page](/verify) shows how to do each of these checks on us.

### Check the sample

You can't tell from a photo how a boot flexes, or how it feels around the ankle. In-stock samples leave by express courier in 24 to 48 hours, and made-to-order prototypes take about 10 business days.

When the box arrives, put the boots on someone's feet and check five things:

1. Bend the outsole again and again. The rubber should stay flexible, with no white stress marks at the welt.
2. Look along the seams on the vamp and heel for loose threads, and along the sole line for extra glue.
3. Run the zip up and down ten times. It should move smoothly and not catch the tape behind it.
4. Measure the insole, then try the boot on two or three different foot widths.
5. Feel the lining from the collar all the way down to the toes, where the cold gets in first.

When you confirm a bulk order of 300 pairs or more, we credit 100% of your sample fees on the invoice.

## How long it all takes

Winter boots only sell for a few months, and boots that turn up three weeks late miss some of your best full-price weeks. So pick the date you need them in your stockroom and plan back from there.

![Workers stitching leather uppers along the sewing hall lines](${P.sewingHall})

### From quote to shelf

1. Choose your styles from the [catalog](/catalog) and send us the number of cases and the country you're shipping to. We'll send prices within 24 hours.
2. Go over the samples for fit, leather and grip, then approve the specification.
3. Confirm your quantities and pay the 30% deposit, so we can reserve the hides and linings.
4. Cutting, stitching, lasting and finishing take about 45 days, with inspectors on the floor.
5. Read the pre-shipment inspection report, or send your own inspector, before you pay the 70% balance against the Bill of Lading.
6. Shipping and customs take about 20 days on standard routes. Leave a few more days to unpack and ticket everything.

### An example for October

Say you want boots in your stores by October 15. Take off 7 days for receiving and 20 for shipping, and they need to leave the factory around September 18. Production takes 45 days, so you'd confirm the bulk order by August 4. Allow 10 days for samples to reach you and another 10 for your team to look them over, and your sample request should go out by mid-July.

The [order calendar](/order-calendar) works this out for your own dates, including Southern Hemisphere winters and holiday reorders. If you want to look at budget and cash flow too, try the [business planner](/business-plan).

## DDP, FOB or EXW?

These three terms decide who books the ship, who clears customs and who pays the import duty. They come from the [ICC's Incoterms 2020 rules](https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/).

![Export shoe cartons stacked on pallets ready for loading](${P.pallets})

### DDP: we do the shipping and customs

With delivered duty paid, we book the freight, clear customs, pay the import duties and deliver to your warehouse. Where it's available, we also act as importer of record. The price on your proforma invoice is your final landed cost, which makes this the easiest choice for a first import or an independent shop.

### FOB: your forwarder takes over at the port

With free on board, we clear the goods for export and hand them to your freight forwarder at Ningbo or Shanghai. Larger retailers with their own freight contracts tend to prefer it, because they control the route and there's no freight markup in the price.

### EXW: you collect from the factory

Ex works is for distributors who are filling 40ft containers with shoes, clothing and accessories together. It starts at 2,400 pairs (200 cases). Your forwarder collects from the factory gate and handles the export clearance.

### What fits in a container

One carton holds 12 boxed pairs, weighs about **16.8 kg** and takes up **0.082 CBM**. A heat-treated ISPM-15 pallet holds about 30 cases (360 pairs).

- 20ft container: roughly 280 cases (3,360 pairs)
- 40ft container: about 560 cases (6,720 pairs)
- 40ft High Cube: about 600 cases (7,200 pairs)

If you're ordering fewer than 100 cases, sharing a container (LCL) usually works out cheaper. Put your own numbers into the [container planner](/container-planner), or compare routes on the [shipping page](/shipping).

## Quality checks and import papers

Sort out quality and paperwork before the container leaves. A fault or a missing document can hold your boots at the border.

![Finished winter boots checked along the factory finishing conveyor](${P.conveyor})

### Inspection before you pay the balance

Our inspectors check the hides before cutting, the stitching and sole bonding during production, and random cartons before the container is sealed. You get a report with photos and measurements before anything is released. You're also welcome to send an independent inspector before you pay the 70% balance. The [quality page](/quality) goes through each check.

### Rules in your country

Tell us where you're shipping to at the very start, so the materials and labels suit your local rules:

- **EU and UK:** ask for chemical compliance documents under the [REACH rules](https://echa.europa.eu/regulations/reach/understanding-reach), and labels showing the upper, lining and sole materials (Directive 94/11/EC).
- **United States:** kids' styles must meet the [CPSIA limits](https://www.cpsc.gov/Business--Manufacturing/Business-Education/childrens-products) for lead and phthalates and come with a Children's Product Certificate. California may also need a Prop 65 label.
- **Middle East, Australia and Latin America:** check country-of-origin marks, ISPM-15 pallet certificates and any local certificate, such as SABER for Saudi Arabia or a China-Chile certificate of origin.

You'll find the port and import notes for your market under [shipping by country](/ship-to). If you're planning your own brand, start with the [private label page](/private-label).

## Frequently asked questions

### How many pairs do I need to order per style?

300 pairs per style for catalog boots, which is 25 mixed-size cases of 12. Your own branding or custom colours start at 600 pairs per style, and a new outsole mould starts at 1,200.

### Can I split 300 pairs across two colours?

No. Each lot of 300 pairs is dyed, cut and lasted in one colour. The same boot in two colours, say Black and Cognac, means 300 pairs of each and 600 in total.

### How much cash does a first winter boot order tie up?

You pay a 30% deposit when you confirm the order, and the other 70% against the Bill of Lading and pre-shipment inspection report. Established accounts can apply for Net 30 or Net 60 terms, and we accept Letters of Credit above $50,000 USD.

### Do I need a customs broker if I order on DDP terms?

No. Where we offer DDP for your country, we take care of the export papers, ocean freight, customs clearance, duties and delivery to your dock.

### What happens if pairs arrive with a manufacturing defect?

We check every batch before the container is sealed, and you pay the balance after inspection. If you still find a manufacturing defect and we verify it, we'll give you a 100% credit note or send replacement pairs with your next dispatch.`,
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
    body: `It's hard to judge a boot from a photo. Before one goes on your shelf you want to hold it, flex it and try it on, and that's what our Guangzhou showroom is for.

![A wall of boots on lit shelves](${P.showroomWall})

## What's on the shelves

Shelves run along three walls. The current wholesale line sits next to earlier styles and material options, so you can see how waterproof cowhide or suede looks on a finished boot as well as on a swatch.

The long white table in the middle is for comparing. Put two lug soles next to each other, feel two shearling linings, or hold the same boot in two colours. If you're torn between two styles, pick up both. Five minutes with the pair of them usually settles it.

![The meeting room where buyers review samples](${P.showroomMeeting})

## The meeting room

There's a quieter room next door for going through your order line by line: size ratios, case quantities, ship dates and any private-label changes. Whatever you decide there goes straight into your quote.

Can't get to Guangzhou? Ask us for samples, or book a live video walkthrough on the [meet us page](/meet). If you can make the trip, [get in touch](/contact) and we'll set a date.`,
  },
  {
    slug: "when-to-order-for-next-winter",
    kind: "news",
    featured: false,
    publishAt: "2026-11-25T08:00:00Z",
    title: "Ordering for next winter: when to start",
    excerpt:
      "It takes about 75 days to get from a first sample request to boots at your door, plus your review time. Here's how to work back from the day you want them on the shelf.",
    cover: P.container,
    coverAlt: "Cartons loaded inside a shipping container",
    tags: ["Planning", "Lead times", "Winter line"],
    body: `Allow about 75 days from asking for samples to boots at your door, or about 65 if you've already approved the sample. The easiest way to plan is to start with the day you want them on the shelf and count back, so they don't turn up after the cold weather does.

## Where the time goes

- **Quote:** within 24 hours.
- **Samples:** about 10 days to reach you.
- **Your review:** take as long as you need, but remember that every week you take moves the rest back too.
- **Bulk production:** about 45 days once you've approved the sample and sent the 30% deposit.
- **Delivery:** roughly 20 days door to door.

That comes to at least 75 days, before you add your own review time.

![Stacks of packed export cartons](${P.cartons})

## Counting back from October

Say you want winter boots in your stores by mid-October. Production and delivery take 65 days, so you'd need to confirm the bulk order in early August. Leave two weeks for the samples to arrive and your team to look at them, and you should be asking for samples by mid-July.

We'd add a spare week on top. The lines in Guangzhou and Wenzhou fill up quickly before autumn, and having boots in the stockroom a week early costs you far less than empty shelves in October.

## Work out your own dates

Pick your shelf date in the [order calendar](/order-calendar) and it'll show you when each step needs to happen.

## Frequently asked questions

### When should Northern Hemisphere retailers order winter boots?

To have boots on the shelf by mid-October in North America, Europe or the UK, ask for samples by mid-July and confirm the bulk order by early August. If you're reordering a style you've already approved, you can skip the samples and start in mid-August.

### How long does bulk shoe production take after sample approval?

About 45 days from when you approve the sample and we receive the deposit. Allow another 20 days on average for freight and delivery. That part depends on your port and on whether you ship DDP or FOB.`,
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
    body: `A bulk run of winter boots takes about 45 days. In that time each pair is cut, stitched, lasted, soled and finished, then packed into a mixed-size case. There are dozens of seams and layers in a boot, and they all have to meet cleanly for it to keep water out and hold its shape.

## 1. Cutting

The upper starts as cowhide, suede or patent that we've already inspected. A press stamps out the pieces. The operator places each die by hand to keep clear of scars, stretch marks and the thin parts near the edge of the hide.

![A cutting machine cutting leather pattern pieces](${P.cutting})

## 2. Stitching

The pieces go to the sewing hall, where they become an upper: quarters, vamp, collar, zip, eyelets and, on the warm styles, a shearling-blend lining. Thread tension and stitch spacing affect how the boot looks and how well it seals, so line supervisors check the uppers at each station before passing them on.

![Workers stitching uppers at sewing stations](${P.stitching})

## 3. Lasting

Next the upper is pulled tight over a last, which is a form shaped like a foot. This sets the fit, the heel support and the lift at the toe for as long as the boot is worn. A machine does the pulling, and a technician checks every pair by hand.

![Brown leather shoes on a lasting machine](${P.lasting})

## 4. Soles and finishing

The rubber lug outsole is bonded and pressed onto the upper, then left to cure. On the finishing line the boots are cleaned, trimmed and laced. An inspector puts the left and right side by side to make sure they match before they're boxed.

## 5. Packing

Each pair goes into its own shoe box, ours or yours if you're ordering private label. The boxes are packed 12 to a double-wall export carton in mixed sizes. There are more photos of the floors on the [About page](/about), or you can [arrange a visit](/contact) and see it for yourself.

## Frequently asked questions

### Why does lasting matter so much on winter boots?

It gives the boot its shape before the sole goes on. If it's done badly, you can end up with a twisted heel, a tight toe or a sole that comes away after a few weeks in the cold.

### Are materials checked before cutting starts?

Yes. We check the cowhide, suede, linings and rubber outsoles against your approved sample for thickness, colour and flex before anything is cut.`,
  },
  {
    slug: "how-a-12-pair-mixed-size-case-works",
    kind: "blog",
    featured: false,
    publishAt: "2026-11-11T08:00:00Z",
    title: "How a 12-pair mixed-size case works",
    excerpt:
      "Every style ships in cases of 12 pairs with a set spread of sizes. Here's what comes in a men's, women's and kids' case, and why we split the sizes that way.",
    cover: P.boxes,
    coverAlt: "Shoe boxes stacked at a packing table",
    tags: ["Ordering", "Sizes", "Cases"],
    body: `Our boots ship in cases of 12 pairs with the sizes already mixed. Open one case and you have a full size run for the shelf, with more pairs in the middle sizes because those sell fastest.

## What's in each case

For orders under 1,000 pairs per style, the split is always the same.

### Men's (US 7–13)

- 1 pair each of 7, 12 and 13
- 2 pairs each of 8, 9 and 11
- 3 pairs of 10

### Women's (US 5–10)

- 1 pair each of 5 and 10
- 2 pairs each of 6 and 9
- 3 pairs each of 7 and 8

### Kids' (Youth 11–4)

- 1 pair each of 11, 3 and 4
- 2 pairs each of 12, 13 and 2
- 3 pairs of 1

![Boxing finished pairs into cases](${P.boxing})

## Why we split it this way

You'll sell more of the middle sizes, so two or three pairs of each keep you stocked through the busy weeks. One pair at each end means you can still look after the customer who takes a 13, without a stack of them left for the clearance sale.

## Ordering more

You start with 25 cases per style (300 pairs) and add 5 cases (60 pairs) at a time. Private label starts at 600 pairs per style. From 1,000 pairs per style, we can change the split to suit the sizes your customers buy.

The [size guide](/size-guide) has the EU, UK and centimetre conversions, and the [buyer desk](/buyer-desk) will turn your cases into a container load.

## Frequently asked questions

### Can I order custom size ratios inside each case?

Yes, from 1,000 pairs per style. Below that we pack the standard split for men, women and kids, which keeps packing quick and your cost per pair down.

### Can I order just one or two individual sizes instead of full cases?

No. We only pack full 12-pair cases per style and colour, starting at 25 cases (300 pairs) per style.`,
  },
  {
    slug: "starting-a-private-label-boot-line",
    kind: "blog",
    featured: false,
    publishAt: "2026-11-04T08:00:00Z",
    title: "Starting a private-label boot line: what to prepare",
    excerpt:
      "Want your name on the boot, the box and the carton? Here's what to have ready before you ask, what can change, and how sampling works for a private-label order.",
    cover: P.sample2,
    coverAlt: "Sample makers at work tables in the sample room",
    tags: ["Private label", "Samples"],
    body: `With private label, it's your brand on the boot, the insole, the shoe box and the carton. Orders start at 600 pairs per style on lasts and outsoles we already use. Have the four things below ready when you write to us and the sampling will go a lot quicker.

## What to have ready

- **Your logo**, as an AI, SVG or PDF file. Tell us where you want it: the heel, the insole label, the zip pull, the shoe box.
- **A boot to start from.** Pick one from our catalog, or send clear photos that show the toe shape and shaft height you're after.
- **Any changes** to the colour, leather or hardware. Tell us early, because custom dyeing adds days before we can even make a sample.
- **Your quantities and launch date**, so we can tell you from the start whether the timing works.

![Pattern makers at cutting machines in the sample room](${P.sample1})

## How the samples work

1. Send us your brief and dates. We'll reply within 24 hours with our questions and tier pricing.
2. The sample room makes prototypes with your logo and trims, in about 10 to 14 days.
3. You try them, check the materials and branding, and tell us what to change before we cut the bulk order.
4. The prototype you sign off becomes the standard. We inspect every bulk pair against it before shipping.

## What makes it faster or slower

It's quickest to put your brand on leathers and lasts we already have: roughly 30 to 40 days of production after you approve the sample. With Pantone-dyed leather or new hardware, allow 40 to 45 days. A new outsole mould takes 60 to 75 days and starts at 1,200 pairs.

The [private label page](/private-label) compares the options side by side. When you're ready, [send us your brief](/contact).

## Frequently asked questions

### What is the minimum order for private-label shoes?

600 pairs per style for custom colours, materials and branded trims on our existing lasts. If you only want your logo on the insole, heel and box of a boot we already make, you can start from 300. New outsole moulds start at 1,200 pairs.

### Will you sell my private-label designs to other buyers?

No. We use your logos, packaging artwork and any exclusive moulds you pay for on your orders only, and we'll sign an NDA if you ask.`,
  },
  {
    slug: "what-we-check-before-a-carton-is-sealed",
    kind: "blog",
    featured: false,
    publishAt: "2026-10-28T08:00:00Z",
    title: "What we check before a carton is sealed",
    excerpt:
      "Every batch is inspected before it ships. Here's what we check on the line, in the testing room and at the packing table.",
    cover: P.conveyor,
    coverAlt: "Workers at a conveyor finishing line",
    tags: ["Quality", "Factory"],
    body: `If we spot a crooked seam or a mismatched pair at the factory, it takes minutes to put right. If it gets as far as your store, it can cost you a customer. So every order is checked on the line, in the testing room and again at the packing table before the container is sealed.

## On the finishing line

An inspector looks at every pair as it comes off the line. The stitching should be straight, with no skipped stitches or loose threads. The edge of the sole should be clean, with no glue on the suede or leather.

Then the left and right go side by side to check that the grain, colour, height and toe shape match. We try the zips and check the eyelets too.

![Test benches in the testing room](${P.testing})

## In the testing room

We pull random pairs from production and test them on the bench. We're looking at how they flex in the cold, whether they keep water out and how firmly the sole is attached, all against the sample you approved. The batch isn't packed until that's done.

## At the packing table

Before a carton is taped shut, we check the sizes inside against the 12-pair split, so you get the run you ordered. The outside is marked with the style code, colour, sizes, case number and your shipping marks.

![A packing station with cartons](${P.packing})

## Before you pay the balance

You get an inspection report with photos before the order leaves. The 70% balance is due only against the Bill of Lading and that pre-shipment inspection, and you're welcome to send your own inspector first. There's more on the [quality page](/quality).

## Frequently asked questions

### Can I send my own third-party inspector before paying the balance?

Yes. You can book an independent inspection company or come to the floor yourself before you pay the 70% balance.

### What test reports can buyers request for import compliance?

It depends on the style and where you're shipping. You can ask for REACH chemical reports for the EU and UK, CPSIA certificates for US kids' styles, California Prop 65 reports, material composition sheets and certificates of origin.`,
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
    body: `One of our cartons holds 12 pairs, weighs about 16.8 kg and takes up 0.082 CBM. You'll get roughly 30 cases on a pallet, and up to 600 in a 40ft High Cube container. Once you know those numbers, you can work out most of your shipment before you ask for a freight quote.

## From cases to containers

One style at our minimum is 25 cases, or 300 pairs. Here's roughly what fits:

- Pallet (ISPM-15, heat-treated): about 30 cases, 360 pairs
- 20ft container: about 280 cases, 3,360 pairs
- 40ft container: about 560 cases, 6,720 pairs
- 40ft High Cube: about 600 cases, 7,200 pairs

Knee-high boots need deeper boxes than ankle boots, so the exact load depends on your mix. We confirm the final carton sizes on every quote.

![Cartons loaded inside a shipping container](${P.container})

## Share a container or fill your own?

If you're ordering fewer than 100 cases (1,200 pairs), it usually costs less to share a container with other shippers. That's called LCL, and you don't pay for space you aren't using. From around 250 cases across your styles, look at booking your own 20ft container. The cost per pair comes down, and your boots don't have to wait at the port for the rest of the load.

## Getting it to your door

Delivery takes about 20 days on standard routes once the container leaves the factory. The time at sea varies a lot, from 14–18 days to Los Angeles up to 30–36 days to Rotterdam. Tell us your country when you send the inquiry, so we can quote the right route on DDP, FOB or EXW terms.

Try your own numbers in the [container planner](/container-planner), or compare ports and times on the [shipping page](/shipping).

## Frequently asked questions

### How many pairs of winter boots fit in a 40ft High Cube container?

About 7,200 pairs, which is roughly 600 cartons of 12. The exact number depends on the mix of ankle, tall and kids' boots, because the boxes are different heights.

### When should a wholesale buyer choose LCL instead of a full container?

Below 100 cases (1,200 pairs), sharing generally costs less per pair. Above 250 cases, you'll usually have enough to make your own 20ft container worthwhile.`,
  },
].map((p) => ({ ...p, author: AUTHOR }));
