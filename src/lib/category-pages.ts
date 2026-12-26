import { categorySlug } from "./category-links";
import { categoryOf, products, type Product, type ProductLine } from "./products";

/**
 * A landing page for each kind of shoe buyers search for by name ("wholesale chelsea boots"). The styles, specs and
 * sizes on it come from the catalog; only the advice is written here. Say nothing here that a style's own details
 * don't back up: no waterproof, cold or grip claims beyond them.
 */
export type CategoryPage = {
  slug: string;
  line: ProductLine;
  /** Link text and breadcrumb. */
  name: string;
  /** The search title; the layout adds " · Chime Long". */
  title: string;
  h1: string;
  intro: string;
  description: string;
  sections: { h: string; p: string[] }[];
  faqs: { q: string; a: string }[];
  /** Other category pages worth a look. */
  see: string[];
};

export const CATEGORY_PAGES: CategoryPage[] = [
  {
    slug: "womens-chelsea-boots",
    line: "women",
    name: "Women's chelsea boots",
    title: "Wholesale women's chelsea boots",
    h1: "Wholesale women's chelsea boots.",
    intro: "Pull-on ankle boots with elastic side panels, in flat, heeled and platform shapes. Leather, suede and synthetic uppers, sold by the case to shops and brands.",
    description: "Wholesale women's chelsea boots in leather, suede and synthetic, with lug, heeled or platform soles. US 5–10, from 300 pairs per style. Samples available.",
    sections: [
      {
        h: "Which chelsea boot suits your shop?",
        p: [
          "Start with the sole, because it decides who buys the boot. A lug sole on a flat boot is the everyday choice and the easiest one to reorder. A block heel moves the same shape towards office and evening wear. A ridged platform is the fashion pick, and usually sells to a younger customer.",
          "If this is your first chelsea order, one flat black style and one with a different sole or colour will tell you more than several versions of the same boot.",
        ],
      },
      {
        h: "Leather, suede or synthetic",
        p: [
          "Leather takes polish, creases naturally and supports a higher shelf price. Suede looks softer and gives brown and tan more depth, but your customers will need to brush and protect it. Smooth and nubuck-look synthetics cost less to make and wipe clean, which suits a sharper price point.",
          "The table above shows the upper of each style. Ask for samples of two materials side by side before you decide, since the difference is easier to feel than to see in a photo.",
        ],
      },
      {
        h: "Check the elastic on the sample",
        p: [
          "The elastic panels do all the work on a chelsea boot: there is no zip or lace to fall back on. Pull the sample on and off a dozen times, and check that the panels spring back flat, the stitching beside them holds and the pull tab stays firm. Try it on a wide foot and a high instep as well as your usual fitting size.",
        ],
      },
    ],
    faqs: [
      { q: "Are these chelsea boots waterproof?", a: "They aren't sold as waterproof. Our waterproof styles are listed separately in the catalog, and each one says so on its own page." },
      { q: "When do chelsea boots sell best?", a: "Autumn is the main season, and styles with a rubber lug or track sole carry on through wet weather. For most markets, allow two and a half to three months from confirming the order to having boots on the shelf." },
    ],
    see: ["womens-ankle-boots", "womens-lace-up-boots", "womens-loafers"],
  },
  {
    slug: "womens-ankle-boots",
    line: "women",
    name: "Women's ankle boots",
    title: "Wholesale women's ankle boots",
    h1: "Wholesale women's ankle boots.",
    intro: "Zip and buckle ankle boots in leather and suede, most with a block heel. For retailers and private-label brands buying by the case.",
    description: "Wholesale women's ankle boots in leather and suede, with zips, buckles and block heels. US 5–10, 12-pair cases, from 300 pairs per style.",
    sections: [
      {
        h: "Choosing ankle boots for your range",
        p: [
          "Ankle boots cover more occasions than any other boot, so choose by the gap you need to fill. A plain suede boot with a block heel works for the office and for evenings. Buckles make a boot more of a statement and give it a reason to sit beside a plainer one. A quilted collar gives a flatter, sportier look.",
          "Black is the safest first colour. Add brown once you know the shape sells, because each colour has its own minimum.",
        ],
      },
      {
        h: "With or without a warm lining",
        p: [
          "A warm lining makes a boot an autumn and winter style. A leather boot without one can go on the shelf earlier and stay there later, and leaves more room inside for a customer's own socks. The table shows which styles have a warm lining.",
        ],
      },
      {
        h: "What to check on the sample",
        p: [
          "Run the zip up and down several times and make sure it doesn't catch the lining. Stand the pair on a flat table to see that both heels sit level. Then look at the top edge of the boot on a real ankle: it should sit close without digging in when the wearer walks.",
        ],
      },
    ],
    faqs: [
      { q: "What is the difference between your ankle boots and chelsea boots?", a: "The ankle boots listed here close with a zip, sometimes with a buckle or an elastic panel as well. Chelsea boots have no zip: they pull on, held by elastic panels at the sides." },
      { q: "Can I mix ankle boots with other styles in one order?", a: "Yes. You can combine as many styles as you like in one shipment, as long as each style meets its own minimum of 300 pairs." },
    ],
    see: ["womens-chelsea-boots", "womens-lace-up-boots", "womens-loafers"],
  },
  {
    slug: "womens-lace-up-boots",
    line: "women",
    name: "Women's lace-up boots",
    title: "Wholesale women's lace-up boots",
    h1: "Wholesale women's lace-up boots.",
    intro: "Lace-up boots with knit cuffs, fur cuffs, patent uppers and block heels. Most have a zip as well, so they go on without unlacing.",
    description: "Wholesale women's lace-up boots: knit-cuff, fur-cuff, patent and heeled styles, most with a zip. US 5–10, 12 pairs per case, from 300 pairs per style.",
    sections: [
      {
        h: "Three looks in one category",
        p: [
          "Knit-cuff and fur-cuff boots have a warm lining and belong in your autumn and winter range. The plain and pebbled leather boots don't list a warm lining, so they can start selling earlier in autumn. Patent boots are the party-season pick, and look best displayed with holiday stock.",
          "Taking one style from each group spreads your risk across the season better than three boots with the same cuff.",
        ],
      },
      {
        h: "Why the zip matters",
        p: [
          "Customers like the look of laces and dislike tying them. With a side or inside zip, the wearer sets the laces once and uses the zip every day. It also makes trying on quicker in a busy shop. The closure of every style is in the table above.",
        ],
      },
      {
        h: "What to check on the sample",
        p: [
          "Lace the boot fully, then use only the zip for a day. The laces should stay put and the tongue should not slide to one side. On cuffed styles, check that the knit or fur is stitched down evenly all the way round. On patent, flex the toe and look for marks in the finish.",
        ],
      },
    ],
    faqs: [
      { q: "Which of these boots are lined for winter?", a: "The knit-cuff and fur-cuff styles have a warm lining. The leather and patent styles don't list one. The lining column in the table shows this for each boot." },
      { q: "Can I order one style in two colours?", a: "Yes, but each colour counts as its own production lot with its own minimum of 300 pairs, so two colours come to 600 pairs." },
    ],
    see: ["womens-ankle-boots", "womens-chelsea-boots", "kids-snow-boots"],
  },
  {
    slug: "womens-loafers",
    line: "women",
    name: "Women's loafers",
    title: "Wholesale women's loafers",
    h1: "Wholesale women's loafers.",
    intro: "Slip-on loafers in leather and patent: block heels, metal bits, and a chain style on a lug sole. Sold by the case for spring, autumn and holiday ranges.",
    description: "Wholesale women's loafers in leather and patent, with block heels, metal bits or a chunky lug sole. US 5–10, 12 pairs per case, from 300 pairs per style.",
    sections: [
      {
        h: "Flat, heeled or chunky",
        p: [
          "A flat bit loafer is the classic: it goes with office clothes and sells to the widest age range. A block heel dresses the shape up, and in patent it works for parties too. A lug sole with a chain is the trend piece, and pairs well with the chunky boots customers already own.",
          "For a first order, a flat black loafer is the steady seller. Add a heel or a colour such as burgundy to give the display some life.",
        ],
      },
      {
        h: "Patent or plain leather",
        p: [
          "Patent wipes clean and catches the light in a window, but it shows scuffs and creases more. Leather wears in quietly and suits customers who want one pair for every day. If you sell to both, plan patent for the holiday months and leather for spring and autumn.",
        ],
      },
      {
        h: "Fit is the thing to test",
        p: [
          "A loafer has no laces to take up slack, so a poor fit shows straight away. Walk in the sample on a hard floor and check that the heel doesn't slip. Try a narrow foot and a wide one. Then check that bits and chains are fixed firmly and don't rattle.",
        ],
      },
    ],
    faqs: [
      { q: "What sizes do the loafers come in?", a: "US 5–10, which is EU 36–41. Each 12-pair case holds a mixed run, with more pairs in the middle sizes. The size guide has the full conversion." },
      { q: "Can I put my own brand on these loafers?", a: "Yes. We offer private-label footwear on existing lasts and soles. The private label page sets out the options and minimums." },
    ],
    see: ["womens-chelsea-boots", "womens-ankle-boots", "womens-sneakers"],
  },
  {
    slug: "womens-sneakers",
    line: "women",
    name: "Women's sneakers",
    title: "Wholesale women's sneakers",
    h1: "Wholesale women's fashion sneakers.",
    intro: "Platform and cupsole sneakers in leather, metallic and patent finishes, most with a side zip. Made for fashion and lifestyle ranges, not for sport.",
    description: "Wholesale women's fashion sneakers: platform high-tops and zip styles in leather, metallic and patent. US 5–10, from 300 pairs per style.",
    sections: [
      {
        h: "Fashion sneakers, not running shoes",
        p: [
          "These styles are bought for how they look with jeans, dresses and tailoring. That makes finish and colour matter more than technical features. A metallic or a bright leather pair draws people to the shelf, and a neutral pair beside it often makes the sale.",
        ],
      },
      {
        h: "Platform or cupsole",
        p: [
          "A platform adds height and makes the sneaker the focus of an outfit. A cupsole is lower and lighter in look, with the sole wrapped around the base of the upper, and suits customers who want something closer to a classic trainer. The sole of each style is listed in the table.",
        ],
      },
      {
        h: "What to check on the sample",
        p: [
          "Look along the line where the sole meets the upper: it should be even, with no visible glue. Rub a metallic finish with a dry white cloth to see whether colour comes off. Work the side zip with the laces tied, since that is how your customers will use it.",
        ],
      },
    ],
    faqs: [
      { q: "When should I order sneakers for spring?", a: "Work back from the week you want them on the shelf. Production takes about 45 days, and most markets need two and a half to three months in total from confirmed order to shelf. The order calendar shows the dates." },
      { q: "Do you supply branded sneakers from other labels?", a: "No. We sell our own Chime Long styles, and offer private-label footwear to buyers with their own brand." },
    ],
    see: ["womens-loafers", "womens-sandals", "kids-sneakers"],
  },
  {
    slug: "womens-sandals",
    line: "women",
    name: "Women's sandals",
    title: "Wholesale women's sandals and slides",
    h1: "Wholesale women's sandals and slides.",
    intro: "Cork-look wedge sandals, slingbacks and slides with adjustable straps, in leather, suede and synthetic uppers. Packed by the case for summer.",
    description: "Wholesale women's sandals and slides on cork-look wedges, in leather, suede and synthetic. US 5–10, 12 pairs per case, from 300 pairs per style.",
    sections: [
      {
        h: "Slides, slingbacks and buckle sandals",
        p: [
          "Slides are the quickest sale: nothing to fasten, and easy to try on. Slingbacks hold the heel, so customers will walk further in them. Buckle and wedge sandals look dressier and suit holidays and summer events. A small range with one of each covers most of what people ask for.",
          "All of these styles have a cork-look wedge, so they sit well together as one display.",
        ],
      },
      {
        h: "Order summer stock early",
        p: [
          "Summer is short, and late stock usually ends up on sale. For most markets, allow two and a half to three months from confirming the order to having it on the shelf, plus time to look at samples first. For a northern summer that means choosing styles in winter.",
        ],
      },
      {
        h: "What to check on the sample",
        p: [
          "Wear the sample barefoot for an hour, since straps that feel fine for a minute can rub later. Open and close hook-and-loop straps repeatedly and check they still grip. Look at the edge of the wedge for gaps, and make sure any metal trim is smooth on the inside.",
        ],
      },
    ],
    faqs: [
      { q: "Is the wedge real cork?", a: "It is a cork-look wedge: it has the appearance of cork. Ask us for the full material breakdown if you need it for your labels." },
      { q: "What if a sandal shows as sold out?", a: "Send an inquiry to reserve it from the next production run. Styles made to order go into production after you confirm." },
    ],
    see: ["womens-sneakers", "womens-loafers", "kids-sneakers"],
  },
  {
    slug: "kids-snow-boots",
    line: "kids",
    name: "Kids' snow and winter boots",
    title: "Wholesale kids' snow and winter boots",
    h1: "Wholesale kids' snow boots and winter hikers.",
    intro: "Warm-lined winter boots for children: nylon snow boots with two straps, and hikers with laces, straps or toggles. Youth 11–4, sold by the case.",
    description: "Wholesale kids' snow boots and warm-lined hikers in youth sizes 11–4. Easy straps, 12 pairs per case, from 300 pairs per style. Samples available.",
    sections: [
      {
        h: "Snow boots or hikers?",
        p: [
          "The snow boots have a water-resistant nylon upper and are part of our waterproof range, so they are the pair for playing in snow and slush. The hikers have a warm lining but are not listed as waterproof: sell them as cold-weather boots for school and town.",
          "Shops in snowy regions usually need both. In milder places, the hikers may do most of the work, with a small number of snow boots for trips and cold spells.",
        ],
      },
      {
        h: "What parents look for",
        p: [
          "Parents want a boot their child can put on without help. Hook-and-loop straps make that easy, even with gloves on. They also check that the lining is warm, that there's room for a thick sock, and that the boot will wipe clean. Those are good points to put on your shelf card.",
        ],
      },
      {
        h: "Rules for children's footwear",
        p: [
          "Children's shoes face stricter rules than adult ones. In the United States they must meet the CPSIA limits for lead and phthalates and come with a Children's Product Certificate. In South Korea they need KC certification. Tell us your market when you ask for a quote, so the right papers are agreed before production starts. This is general guidance, so check the details with your customs broker.",
        ],
      },
    ],
    faqs: [
      { q: "What ages do Youth 11–4 fit?", a: "Go by foot length, not age, because children vary a lot. Our size guide lists each size with its foot length in centimetres, from 17 cm at size 11 to 22.5 cm at size 4." },
      { q: "When should I order kids' winter boots?", a: "Winter boots need to be in store before the first cold week. Allow two and a half to three months from confirming the order for most markets, plus time to check samples. The order calendar works out the dates for northern and southern winters." },
    ],
    see: ["kids-sneakers", "womens-lace-up-boots", "womens-ankle-boots"],
  },
  {
    slug: "kids-sneakers",
    line: "kids",
    name: "Kids' sneakers",
    title: "Wholesale kids' high-top sneakers",
    h1: "Wholesale kids' high-top sneakers.",
    intro: "High-top sneakers for children with laces and an easy strap, on a rubber cupsole. Youth 11–4, packed by the case for spring and back to school.",
    description: "Wholesale kids' high-top sneakers with laces and an easy strap, on rubber cupsoles. Youth 11–4, 12 pairs per case, from 300 pairs per style.",
    sections: [
      {
        h: "Laces and a strap",
        p: [
          "Every style here has both. The laces set the fit and the strap closes the shoe, so a child who can't tie a bow yet can still manage alone. For older children the strap is part of the look.",
        ],
      },
      {
        h: "Planning colours and sizes",
        p: [
          "Offer one dark pair that parents will choose for school and one brighter pair that children will choose for themselves. Each 12-pair case holds a mixed run from Youth 11 to 4, with more pairs in the middle sizes. From 1,000 pairs of a style, we can change the split to match what you sell.",
        ],
      },
      {
        h: "What to check on the sample",
        p: [
          "Open and close the strap at least twenty times and check it still holds. Bend the sole at the toes, where children's shoes give out first, and look for gaps along the edge. Then feel inside for rough seams at the heel and tongue.",
        ],
      },
    ],
    faqs: [
      { q: "Do kids' sneakers need special paperwork?", a: "Often, yes. The United States requires a Children's Product Certificate under CPSIA, and other markets have their own rules. The shipping by country page lists the main ones. Tell us your market before you confirm the order." },
      { q: "Can I order just one or two sizes?", a: "No. Styles are sold in full 12-pair cases with the sizes already mixed, starting at 25 cases, which is 300 pairs." },
    ],
    see: ["kids-snow-boots", "womens-sneakers", "womens-sandals"],
  },
];

export const categoryPage = (slug: string) => CATEGORY_PAGES.find((c) => c.slug === slug);

/** The styles on a category page, as the site shows them now (the admin panel can hide, add and move styles). */
export const stylesOn = (c: CategoryPage): Product[] => products.filter((p) => categorySlug(p.line, categoryOf(p)) === c.slug);

/** The pages with something to show: the ones to link and list in the sitemap. */
export const liveCategoryPages = () => CATEGORY_PAGES.filter((c) => stylesOn(c).length > 0);
