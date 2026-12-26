import { CASE_PACK, MOQ_CASES, MOQ_PAIRS, PACK, PRIVATE_LABEL_MIN } from "./products";

/** The buyer FAQ, by topic: the /faq page renders it and the assistant (src/lib/assistant) answers from it. */
export const FAQ: { name: string; faqs: { q: string; a: string }[] }[] = [
  {
    name: "Ordering and MOQs",
    faqs: [
      {
        q: `What is the minimum order quantity (MOQ)?`,
        a: `Our standard minimum is ${MOQ_PAIRS} pairs per style, which is ${MOQ_CASES} master cartons of ${PACK} pairs. Private-label orders with custom colorways or materials start at ${PRIVATE_LABEL_MIN} pairs.`,
      },
      {
        q: `Can I customize the size breakdown per case?`,
        a: `For orders under 1,000 pairs, cases ship in our standard size curves (e.g. Men US 7–13: ${CASE_PACK.men.map(([, n]) => n).join("-")}). From 1,000 pairs, we can set a custom size ratio per case to match the sizes your region or customers buy.`,
      },
      {
        q: `Can I split an order across two different colors?`,
        a: `Each color needs its own minimum, because every ${MOQ_PAIRS}-pair production lot is dyed and lasted per colorway. Two colors (e.g., 300 Black and 300 Cognac) make an order of 600 pairs.`,
      },
    ],
  },
  {
    name: "Samples and prototypes",
    faqs: [
      {
        q: `How long do samples take to arrive?`,
        a: `In-stock archive samples leave by DHL or FedEx Express within 24–48 hours and reach most countries in 4–7 business days. Custom prototype lasts and custom colorway swatches take about 10–14 business days.`,
      },
      {
        q: `Is the sample cost credited against a bulk order?`,
        a: `Yes. Samples are billed at our standard wholesale sample rate of $75–$95 a pair, including express air courier. When you confirm a production order of 300+ pairs, we credit 100% of your sample fees on the commercial invoice.`,
      },
      {
        q: `Can you send leather and material swatch rings?`,
        a: `Yes. We send qualified trade buyers a free swatch ring kit with 2.2 mm waterproof cowhide, oiled nubuck, shearling trim and rubber outsole samples.`,
      },
    ],
  },
  {
    name: "Payment and financial terms",
    faqs: [
      {
        q: `What are your standard wholesale payment terms?`,
        a: `You pay a 30% deposit when you confirm the order and sign off the tech pack. The remaining 70% is due against the Bill of Lading (BL) and pre-shipment inspection certificate.`,
      },
      {
        q: `Do you offer Net 30 or Net 60 trade terms?`,
        a: `Yes, for established retailers, department store accounts and multi-season partners. Net 30 and Net 60 terms are subject to approval through our credit factoring underwriters (CIT / Euler Hermes).`,
      },
      {
        q: `Do you accept Letters of Credit (LC)?`,
        a: `Yes. For orders over $50,000 USD we accept irrevocable Letters of Credit (LC at sight) issued by major international prime commercial banks.`,
      },
    ],
  },
  {
    name: "Shipping, customs and DDP",
    faqs: [
      {
        q: `What does DDP (Delivered Duty Paid) mean for our store?`,
        a: `DDP puts shipping and customs on us. Where DDP is available for your country, Chime Long acts as importer of record, clears customs, pays import duties and port fees, and delivers to your loading dock. The price on your invoice is your landed cost.`,
      },
      {
        q: `Can we use our own freight forwarder (FOB terms)?`,
        a: `Yes. Larger accounts often buy on FOB terms (Port of Ningbo or Shanghai). We deliver the export cargo to your forwarder's CFS warehouse with full electronic EDI paperwork.`,
      },
      {
        q: `What happens if a pair arrives defective?`,
        a: `Every order is checked before it ships. If you still find a manufacturing defect, we immediately issue a 100% credit note or send a replacement pair with your next dispatch.`,
      },
    ],
  },
];
