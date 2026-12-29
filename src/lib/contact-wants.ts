/**
 * What a buyer can ask for on the contact page: the choice, a hint for the message box and the words on the send
 * button. Shared by the form and the server action, which only accepts these. Prices come first and are chosen to start.
 */
export const WANTS = {
  prices: { label: "Prices and line sheet", hint: "Which styles, how many pairs, which country?", send: "Get my prices" },
  samples: { label: "Samples first", hint: "Which styles and sizes would you like to see?", send: "Ask for samples" },
  brand: { label: "My own brand", hint: "What would you put your logo on, and how many pairs?", send: "Ask about my brand" },
  visit: { label: "A showroom visit", hint: "Which days suit you?", send: "Ask for a visit" },
  video: { label: "A video call", hint: "Which days suit you, and what is your time zone?", send: "Ask for a video call" },
  shipping: { label: "Shipping or an order", hint: "Your port, or your order number?", send: "Ask about shipping" },
} as const;

export type Want = keyof typeof WANTS;
export const WANT_IDS = Object.keys(WANTS) as Want[];
export const isWant = (v: unknown): v is Want => typeof v === "string" && Object.hasOwn(WANTS, v);
