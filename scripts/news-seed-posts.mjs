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
    body: `Five winter styles from Guangzhou Chime Long are open for sampling across men's, women's and kids' runs. Every style ships in 12-pair mixed-size cases, with samples dispatched in about 10 days and bulk production starting at 300 pairs per style.

## The five styles open for sampling

Two men's leather styles cover US sizes 7–13. Nord is a full-grain leather lace-up boot with a warm shearling-blend lining and a 6 mm rubber lug outsole rated to −25°C. Tundra is a smooth leather ankle boot built with a long diagonal side zip and a stitched cap toe.

Two women's suede boots cover US sizes 5–10. Mira is a black suede ankle boot with an inside zip and a block heel, and Mira Tall extends the same suede upper and zip construction to a 38 cm knee-high shaft.

For kids in Youth sizes 11–4, Pop is a pink patent 8-eyelet lace-up boot with black collar trim, a side zip and a welt-look rubber sole. Each style has its own specification page in the [wholesale footwear catalog](/catalog), listing materials and the exact size breakdown per case.

![Finished black ankle boots being checked on the line](${P.finishing})

## How sample orders work

1. Add the styles you want to review to your inquiry list, or [send a sample request](/send-inquiry) directly.
2. The trade desk replies within 24 hours with tier pricing and courier confirmation.
3. Physical sample pairs ship by express air in about 10 days so you can test fit, leather and finish in person.
4. Once you approve the sample, bulk production runs about 45 days, followed by about 20 days for door-to-door delivery.

## Minimum orders and pricing tiers

Each style starts at **300 pairs**, which equals 25 cases of 12 pairs, and orders scale up in steps of 5 cases (60 pairs). Private-label branding and custom colourways start at 600 pairs per style, and volume tier pricing begins at 1,000 pairs. Sample fees are credited back in full when you confirm a bulk order of 300 pairs or more.

Questions about materials, sizing or landed costs? [Contact the trade desk](/contact) for a quote within one working day.`,
  },
  {
    slug: "how-to-import-wholesale-winter-boots-from-china",
    kind: "blog",
    featured: false,
    publishAt: "2026-12-07T08:00:00Z",
    title: "How to import wholesale winter boots from China without surprises",
    excerpt:
      "A practical guide to importing wholesale winter boots from China: 300-pair MOQs, 10-day samples, DDP vs FOB shipping, and QC checks.",
    cover: P.showroomWall,
    coverAlt: "Winter boots arranged on lit shelves inside the Chime Long wholesale showroom",
    tags: ["Importing", "Winter boots", "Wholesale", "DDP shipping", "Quality control"],
    body: `Importing wholesale winter boots from China takes about 75 production and transit days from sample approval to delivery. At Chime Long, orders start at 300 pairs per style in 12-pair mixed-size cases, with quotes in 24 hours, samples in 10 days, bulk production in 45 days and shipping in 20 days.

> Case-pack wholesale means every master carton arrives with a balanced spread of sizes ready for retail shelves, rather than single-size boxes that leave slow sizes sitting in your stockroom.

Most import problems happen before the first deposit leaves your bank. Rushing past physical samples, misreading container lead times, or choosing the wrong freight contract creates delays you cannot fix once a vessel sails. Here is how experienced footwear buyers structure an order from Guangzhou and Wenzhou from start to finish.

## Minimum order quantities and 12-pair case ratios

Factories cut leather, dye hides and set up lasting lines per colourway. Because of that setup cost, minimum order quantities apply to each style and colour rather than across a mixed assortment.

### Standard catalog vs. private-label minimums

Standard catalog styles from Chime Long start at **300 pairs per style**, equal to 25 master cartons of 12 pairs. Adding more volume moves in increments of 5 cases (60 pairs). If you want two colours of the same boot, each colourway runs 300 pairs for a 600-pair total.

Private-label orders with your own logo on the insole, pull tab or shoe box start at **600 pairs per style** on existing lasts and soles. Full custom outsole tooling starts at 1,200 pairs. Volume tier pricing opens at 1,000 pairs per style, which is also the threshold where you can adjust the size breakdown inside each case.

### Inside a 12-pair mixed-size case

Standard orders ship in pre-packed 12-pair size curves built around retail sell-through. Middle sizes carry two or three pairs per carton, while end sizes carry one pair each:

- Men's cases (US 7–13) hold 1 pair each of sizes 7, 12 and 13, 2 pairs each of 8, 9 and 11, and 3 pairs of size 10.
- Women's cases (US 5–10) hold 1 pair each of sizes 5 and 10, 2 pairs each of 6 and 9, and 3 pairs each of sizes 7 and 8.
- Kids' cases (Youth 11–4) hold 1 pair each of sizes 11, 3 and 4, 2 pairs each of 12, 13 and 2, and 3 pairs of size 1.

Compare full US, EU, UK and centimetre conversions in the [wholesale shoe size guide](/size-guide) before locking in your first order.

## Verification and sampling before paying a deposit

Cross-border footwear buying relies on clear verification before money moves. You should confirm both the legal supplier and the physical boot in hand before signing off a production contract.

![Sample makers inspecting winter boot prototypes at work tables](${P.sample2})

### Verifying the supplier first

Always check who is on the proforma invoice before sending a deposit. Request the supplier's Chinese business licence and look up their unified social credit code on China's official [National Enterprise Credit Information Publicity System](https://www.gsxt.gov.cn/).

Arrange a live video walkthrough of the showroom and production floor so you see the lines in operation. Once you receive a proforma invoice, pay only into the company bank account named on it, and treat any email claiming bank details have changed as a red flag until confirmed by phone. Our [supplier verification checklist](/verify) covers every step our trade desk supports.

### What to inspect on a physical sample

Photos never tell you how a winter boot flexes or feels inside the collar. Order physical samples first. In-stock archive samples dispatch by express courier in 24 to 48 hours, while made-to-order prototypes take about 10 business days.

When the box arrives, check five things on real feet:

1. Flex the outsole repeatedly to confirm the rubber stays pliable and shows no white stress marks at the welt.
2. Inspect seam density along the vamp and heel counter, checking for loose thread ends or excess glue along the sole line.
3. Run the zip up and down ten times to check smoothness and backing tape clearance.
4. Measure the insole length and test the fit across two or three foot widths.
5. Check lining thickness from the collar down to the toe box, where cold air hits first.

At Chime Long, 100% of your sample fees are credited on your commercial invoice once you confirm a bulk order of 300 pairs or more.

## Step-by-step production and shipping timeline

Winter footwear sells inside a tight weather window. Missing shelf dates by three weeks can cut a full-price retail season in half, so build your schedule backwards from the day boxes need to reach your stockroom.

![Workers stitching leather uppers along the sewing hall lines](${P.sewingHall})

### Six stages from quote to shelf

1. Request a quote from the [wholesale catalog](/catalog) with your styles, case counts and destination country; pricing returns within 24 hours.
2. Review physical samples for fit, leather grain and outsole grip before approving the pre-production specification.
3. Confirm bulk quantities and transfer the 30% deposit so hides and linings are reserved.
4. Bulk cutting, stitching, lasting and finishing take about 45 days under floor inspection.
5. Approve the pre-shipment inspection report or send your own third-party inspector before paying the 70% balance against the Bill of Lading.
6. Ocean transit and customs delivery take about 20 days on standard lanes, plus a few days for unpacking and ticketing.

### A worked autumn retail example

Suppose your stores need winter boots on shelves by October 15. Subtract 7 days for store receiving and 20 days for shipping, which sets your factory dispatch deadline around September 18. Counting back 45 days of production puts your bulk order confirmation on August 4. Allow 10 days for sample courier delivery and 10 days for your internal team review, and your sample request should go out by mid-July.

Use the interactive [winter boot order calendar](/order-calendar) to calculate exact cut-off dates for Northern Hemisphere, Southern Hemisphere and Holiday reorder windows, or model your budget and cash cycle in the [business planner](/business-plan).

## Choosing between DDP, FOB and EXW shipping terms

Your trade term decides who books the vessel, clears import customs and pays destination tariffs. Choosing the right rule from the [ICC Incoterms 2020 framework](https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/) keeps landed costs predictable.

![Export shoe cartons stacked on pallets ready for loading](${P.pallets})

### Delivered duty paid (DDP) for landed cost clarity

Under DDP, Chime Long acts as importer of record where available, books freight, clears destination customs, pays import duties and delivers directly to your warehouse dock. The quote on your proforma invoice is your final landed cost, which removes customs surprises for independent retailers and first-time importers.

### Free on board (FOB) from Ningbo or Shanghai

Under FOB, Chime Long clears export customs in China and delivers your cartons to your freight forwarder's container freight station or vessel at Ningbo or Shanghai. Established retail chains with their own ocean freight contracts prefer FOB because they control vessel routing and pay factory pricing without freight markup.

### Ex works (EXW) for container consolidation

EXW suits high-volume distributors consolidating footwear alongside apparel or accessories into full 40ft containers, starting from 2,400 pairs (200 cases). Your forwarder collects directly from the factory gate and manages export clearance.

### Carton, pallet and container capacities

Every Chime Long master carton holds 12 boxed pairs and averages **16.8 kg** and **0.082 CBM**. One heat-treated ISPM-15 pallet holds about 30 cases (360 pairs). A 20ft container fits roughly 280 cases (3,360 pairs), a 40ft container fits 560 cases (6,720 pairs), and a 40ft High Cube fits 600 cases (7,200 pairs). Orders under 100 cases usually ship more economically via shared LCL freight. Test your exact case count in the [container planner](/container-planner) or compare lanes on the [shipping terms page](/shipping).

## Quality control and import compliance documents

Never wait until containers reach your port to check quality or paperwork. Both product faults and missing compliance declarations stop goods at the border.

![Finished winter boots checked along the factory finishing conveyor](${P.conveyor})

### Pre-shipment inspection before paying the balance

Our floor inspectors check hides before cutting, verify stitching and sole bonding during production, and audit random finished cartons before sealing the container. You receive a photo and measurement report prior to release, and you are always welcome to send an independent inspector before paying the 70% balance. See every stage on our [quality and documents page](/quality).

### Regional compliance rules to confirm early

Tell the trade desk your destination country on day one so materials and labelling match local import laws:

- European Union and UK buyers should request chemical compliance documentation under [ECHA REACH rules](https://echa.europa.eu/regulations/reach/understanding-reach), along with upper, lining and sole material pictograms under Footwear Directive 94/11/EC.
- United States buyers ordering kids' styles must meet [US CPSC CPSIA limits](https://www.cpsc.gov/Business--Manufacturing/Business-Education/childrens-products) for lead and phthalates and carry a Children's Product Certificate, plus California Prop 65 labelling where applicable.
- Middle East, Australian and Latin American buyers should check country-of-origin stamps, ISPM-15 pallet certificates and destination-specific certificates such as Saudi SABER or China-Chile origin certificates.

Review port and compliance notes for your market on [shipping by country](/ship-to), or start a sample and pricing inquiry through our [private-label and OEM desk](/private-label).

## Frequently asked questions

### How many pairs do I need to order per style?

Standard catalog orders start at 300 pairs per style, which equals 25 mixed-size cases of 12 pairs. Private-label branding and custom colourways start at 600 pairs per style, while exclusive outsole mould tooling starts at 1,200 pairs.

### Can I split 300 pairs across two colours?

No. Each 300-pair production lot is dyed, cut and lasted in one colourway. Ordering one boot style in two colours, such as Black and Cognac, requires 300 pairs per colour for a combined order of 600 pairs.

### How much cash does a first winter boot order tie up?

Standard production terms require a 30% deposit when you confirm the order and the remaining 70% balance against the Bill of Lading and pre-shipment inspection report. Established accounts can apply for Net 30 or Net 60 credit terms, and Letters of Credit are accepted above $50,000 USD.

### Do I need a customs broker if I order on DDP terms?

No. Where DDP shipping is available for your destination country, Chime Long handles export paperwork, ocean freight, import customs clearance, duties and inland dock delivery, so you do not need to hire a customs broker.

### What happens if pairs arrive with a manufacturing defect?

Every batch is checked before container sealing, and balance payment follows inspection. If a verified manufacturing defect is still found after delivery, Chime Long issues a 100% credit note or ships replacement pairs with your next dispatch.`,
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
    body: `Photos on a screen only tell part of the story. A boot has to be held, flexed and tried on before it goes on your shelf, and that is what our Guangzhou showroom is built for.

![A wall of boots on lit shelves](${P.showroomWall})

## What sits on the shelves

Shelves run along three walls of the room. They hold the current wholesale line beside earlier styles and material options, so you can see how a waterproof cowhide or suede looks in a finished boot instead of guessing from a small swatch.

The long white table in the middle is where buyers compare pairs side by side. You put one lug sole next to another, check two shearling linings together, or hold the same silhouette in two colourways under natural light.

![The meeting room where buyers review samples](${P.showroomMeeting})

## Inside the meeting room

Next door is a quieter room for finalizing an order line by line. Buyers review size ratios, case quantities, target ship dates and any private-label changes. Decisions made at that table go straight into your proforma quote.

> Putting two physical boots side by side on a table settles fit and material questions in five minutes.

Can't travel to Guangzhou right now? Request physical sample pairs or book a live video walkthrough on our [meet us page](/meet), or [contact the trade desk](/contact) to schedule a visit.`,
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
    body: `From sample approval to boots arriving at your door takes about 65 days, or roughly 75 days if you count the 10-day sample dispatch from the start. Working backwards from your target shelf date keeps winter stock from arriving after the cold snap begins.

## Lead times behind the schedule

Chime Long quotes every inquiry within 24 hours. Physical samples take about 10 days to reach you, and your team's fit and material review moves at whatever pace you need. Once you approve the sample and send the 30% deposit, bulk production runs about 45 days, followed by roughly 20 days for door-to-door delivery.

Add those numbers together and you need at least 75 factory and transit days, plus your own sample review window.

![Stacks of packed export cartons](${P.cartons})

## A worked example for October retail

Say your stores need winter boots on display by mid-October. Count back 65 days for bulk production and delivery, and your bulk order needs confirmation in early August. Leave two weeks for sample courier time and internal team review, and your initial sample request should go out by mid-July.

Adding a one-week buffer on top protects your launch date. Peak autumn production slots fill quickly across Guangzhou and Wenzhou lines, and a spare week in your stockroom costs far less than empty shelves in October.

## Plan your exact cut-off dates

Use the [order calendar](/order-calendar) to pick your shelf date and generate each milestone automatically.

## Frequently asked questions

### When should Northern Hemisphere retailers order winter boots?

For mid-October shelf placement in North America, Europe or the UK, request samples by mid-July and confirm bulk production by early August. Reorders of previously approved styles skip the sample step and can start in mid-August.

### How long does bulk shoe production take after sample approval?

Bulk production takes about 45 days after sample sign-off and deposit receipt. Allow an additional 20 days on average for ocean freight and delivery, depending on your destination port and whether you ship DDP or FOB.`,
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
    body: `Every Chime Long winter boot moves through five factory stages (cutting, stitching, lasting, sole pressing and finishing, and mixed-size case packing) over a 45-day bulk run. Inside a weatherproof boot, dozens of seams and layers have to meet cleanly so the pair keeps water out and holds its shape.

## 1. Cutting the upper hides

Each upper starts as inspected cowhide, suede or patent material. Cutting presses stamp out pattern pieces, while operators position dies carefully to avoid natural scars, stretch marks and thin spots along the edge of a hide.

![A cutting machine cutting leather pattern pieces](${P.cutting})

## 2. Stitching uppers in the sewing hall

Cut pieces move to dedicated sewing stations where operators assemble quarters, vamps, collars, zips, eyelets and warm shearling-blend linings. Seam tension and stitch spacing define how the boot looks and seals, so line supervisors check uppers at each station before they move forward.

![Workers stitching uppers at sewing stations](${P.stitching})

## 3. Lasting the shape

The stitched upper is pulled tight over a foot-shaped form called a last. Lasting locks in toe spring, heel support and internal fit for the life of the boot, so machines form the shape and technicians inspect every pair by hand.

![Brown leather shoes on a lasting machine](${P.lasting})

## 4. Sole attachment and finishing

Rubber lug outsoles are bonded and pressed onto the lasted upper, then cured. On the finishing conveyor, pairs are cleaned, edges are trimmed, laces are threaded, and inspectors match left and right boots side by side before boxing.

## 5. Packing into 12-pair cases

Approved pairs go into individual branded or private-label shoe boxes, then into double-wall export cartons packed in 12-pair mixed size runs. See more of our production floors on the [About Chime Long page](/about) or [arrange a factory tour](/contact).

## Frequently asked questions

### Why does lasting matter so much on winter boots?

Lasting shapes the upper around the foot form before the sole is attached. Poor lasting causes twisted heels, tight toe boxes or sole separation after a few weeks of cold-weather wear.

### Are materials checked before cutting starts?

Yes. Incoming cowhides, suedes, linings and rubber outsoles are checked against your approved sample for thickness, colour consistency and flex before any cutting dies hit the material.`,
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
    body: `Wholesale boots from Chime Long ship in pre-sorted 12-pair cases rather than single-size boxes. Each master carton gives a retail store a complete size curve out of the box, weighted toward the middle sizes that sell fastest.

## What sits inside each 12-pair case

Every product line follows a fixed 12-pair size breakdown for standard orders under 1,000 pairs.

### Men's case breakdown (US 7–13)

- 1 pair each of sizes 7, 12 and 13
- 2 pairs each of sizes 8, 9 and 11
- 3 pairs of size 10

### Women's case breakdown (US 5–10)

- 1 pair each of sizes 5 and 10
- 2 pairs each of sizes 6 and 9
- 3 pairs each of sizes 7 and 8

### Kids' case breakdown (Youth 11–4)

- 1 pair each of sizes 11, 3 and 4
- 2 pairs each of sizes 12, 13 and 2
- 3 pairs of size 1

![Boxing finished pairs into cases](${P.boxing})

## Why buyers use mixed-size curves

Core sizes move three times faster than end sizes in most footwear stores. Weighting two or three pairs toward the middle sizes keeps shelves stocked through peak weeks, while keeping one pair at each end lets you fit wider customers without getting stuck with excess clearance stock.

## How case counts scale up

Standard orders start at 25 cases per style (300 pairs) and scale in steps of 5 cases (60 pairs). Private label starts at 600 pairs per style. Once an order reaches 1,000 pairs per style, we can adjust the 12-pair size ratio to match your regional customer demand.

Check EU, UK and centimetre conversions in the [size guide](/size-guide), or calculate container loads on the [buyer desk](/buyer-desk).

## Frequently asked questions

### Can I order custom size ratios inside each case?

Yes, for orders of 1,000 pairs or more per style. Orders below 1,000 pairs ship in our standard 12-pair size curves for men, women and kids to keep packing fast and unit costs low.

### Can I order just one or two individual sizes instead of full cases?

No. Wholesale orders are packed in full 12-pair cases per style and colourway, starting at 25 cases (300 pairs) per style.`,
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
    body: `Private-label footwear puts your own brand on the boot, insole, shoe box and export carton, starting at 600 pairs per style on proven lasts and outsoles. Preparing four items before sending your brief cuts weeks off sample development.

## Four things to prepare before asking for a quote

Gather your vector logo files in AI, SVG or PDF format and mark where each mark should sit, such as the heel emboss, woven insole label, zip pull and outer shoe box. Choose a base silhouette from our catalog or attach clear reference photos showing the toe shape and shaft height you want.

Note any changes to standard colours, leathers or hardware finishes early, because custom dyeing adds sourcing days before sample making starts. Finally, share your target quantities and retail launch window so our development desk can map a realistic schedule from day one.

![Pattern makers at cutting machines in the sample room](${P.sample1})

## How the private-label sample round works

1. Send your brief and target dates; our OEM desk replies within 24 hours with technical questions and tier pricing.
2. Our sample room builds branded fit prototypes with your logos and trims in about 10 to 14 days.
3. You inspect fit, materials and branding in hand and mark any adjustments before bulk cutting begins.
4. Once you sign off the final prototype, that approved sample becomes the reference standard for the entire production run.

> The approved sample is the contract: every bulk pair is measured and inspected against it before shipping.

## What changes your lead time

Putting your brand onto existing catalog leathers and lasts moves fastest, taking roughly 30 to 40 days for production after sample sign-off. Pantone-dyed hides or new hardware finishes run 40 to 45 days, while exclusive outsole mould tooling starts at 1,200 pairs and runs 60 to 75 days.

See full options and tiers on our [private-label manufacturing page](/private-label), or [send your brief](/contact) to get started.

## Frequently asked questions

### What is the minimum order for private-label shoes?

Custom colourways, materials and branded trims start at 600 pairs per style on existing lasts. If you only want your logo on the insole, heel and box of an existing catalog style, options start from 300 pairs; exclusive new outsole moulds start at 1,200 pairs.

### Will you sell my private-label designs to other buyers?

No. Your logos, packaging artwork and any exclusive mould tooling you commission are used solely for your orders, and we sign an NDA on request.`,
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
    body: `Every Chime Long order goes through line inspection, testing-room bench checks and a pre-shipment packing audit before containers are sealed. Catching a crooked seam or mismatched pair on the factory floor takes minutes, whereas discovering it in a retail store costs a customer.

## Checks along the finishing line

Inspectors examine every pair as it comes off the finishing conveyor. They check that stitching lines stay straight with no skipped stitches or loose thread ends, and verify that sole bond edges are clean without glue residue on the suede or leather upper.

Each left and right shoe is paired side by side to confirm matching grain, colour shade, shaft height and toe shape, while zips and eyelets are tested for smooth movement.

![Test benches in the testing room](${P.testing})

## Bench checks in the testing room

Random pairs pulled from live production runs go to our testing room. Technicians test cold-flex durability, waterproof immersion seals and sole peel strength against your approved sample spec before releasing the batch to packing.

## Verifying ratios at the packing table

Before master cartons are taped shut, packers audit the sizes inside each box against the 12-pair case ratio so every carton holds the right size curve. Outer cartons are stencilled with style code, colour, size breakdown, case number and your shipping marks.

![A packing station with cartons](${P.packing})

## Inspection before final payment

Every order includes a photo inspection report before dispatch, and the 70% balance is due only against the Bill of Lading and pre-shipment inspection. You can also send your own third-party QC team before releasing the balance. Read more on the [quality and documents page](/quality).

## Frequently asked questions

### Can I send my own third-party inspector before paying the balance?

Yes. Buyers are welcome to appoint an independent inspection company or visit the floor themselves before the 70% balance payment is released.

### What test reports can buyers request for import compliance?

Depending on the style and destination market, you can request REACH chemical reports for the EU and UK, CPSIA certificates for US kids' styles, California Prop 65 reports, material composition sheets and certificates of origin.`,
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
    body: `Every Chime Long export carton holds 12 pairs of shoes, averages 16.8 kg and measures 0.082 CBM, packing roughly 30 cases per pallet and up to 600 cases in a 40ft High Cube container. Knowing how cases translate into pallets and container volume keeps freight quotes accurate from the start.

## Turning pairs into pallets and containers

One style at our minimum order equals 25 cases, or 300 pairs. An indicative ISPM-15 heat-treated pallet holds about 30 cases (360 pairs). Across standard ocean containers, a 20ft container takes roughly 280 cases (3,360 pairs), a 40ft container holds about 560 cases (6,720 pairs), and a 40ft High Cube fits around 600 cases (7,200 pairs).

Exact loads shift slightly by boot height because tall knee-high boots require deeper shoe boxes than low ankle boots, and every proforma quote confirms the final carton dimensions for your mix.

![Cartons loaded inside a shipping container](${P.container})

## Shared freight vs. full containers

Orders under 100 cases (1,200 pairs) usually cost less to ship as shared Less-than-Container-Load (LCL) cargo rather than paying for an empty container. Once an order across several styles approaches 250 cases or more, booking a dedicated 20ft container lowers per-pair shipping cost and skips consolidation waits at the port.

## Door-to-door delivery and trade terms

Delivery takes about 20 days on standard routes once containers leave the factory, though ocean transit varies from 14–18 days to Los Angeles up to 30–36 days to Rotterdam. Include your destination country when sending an inquiry so we quote the right DDP, FOB or EXW route.

Calculate your exact load with the [container planner](/container-planner), or compare ports and lead times on the [shipping terms page](/shipping).

## Frequently asked questions

### How many pairs of winter boots fit in a 40ft High Cube container?

A 40ft High Cube container holds roughly 600 master cartons, or about 7,200 pairs at 12 pairs per carton, depending on box heights across ankle, tall and kids' styles.

### When should a wholesale buyer choose LCL instead of a full container?

Orders below 100 cases (1,200 pairs) generally cost less per pair in shared LCL space. Orders above 250 cases usually fill enough volume to justify a dedicated 20ft container.`,
  },
].map((p) => ({ ...p, author: AUTHOR }));
