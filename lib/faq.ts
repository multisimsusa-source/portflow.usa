/** Topics dealers ask about, answered from the confirmed scope. Shown on the home page (first five) and /faq. */
export type Faq = { q: string; a: string }

export const faqs: Faq[] = [
  {
    q: "Port numbers explained",
    a: "A working US phone number that you port into a carrier, usually so a customer qualifies for a port-in offer. It comes with the account number and transfer PIN the new carrier asks for.",
  },
  {
    q: "Included with each number",
    a: "The phone number, account number and PIN, plus the zip code, area code, carrier and valid-until date. You can copy one line, a column or the whole order, or export it to Excel or CSV.",
  },
  {
    q: "Delivery time",
    a: "Numbers appear in your portal as they're filled, with no need to refresh. Each carrier lists its usual delivery time. Any number we can't fill is refunded to your wallet.",
  },
  {
    q: "Validity",
    a: "It depends on the carrier and is listed in days on each carrier page. Every delivered number shows its valid-until date, the last day it can be ported.",
  },
  {
    q: "Becoming a dealer",
    a: "Send your business details and the carriers you need on the Become a dealer page. We review every request. Once you're approved, we email you a link to set your password.",
  },
  {
    q: "Wallet and funds",
    a: "You pay us directly, for example by bank transfer, and we add the amount to your wallet. Orders are paid from the wallet, and every top-up, order and refund is listed in your wallet history.",
  },
  {
    q: "Choosing the area code",
    a: "Every order includes the zip code and area code you want. If that area code isn't available, those numbers are refunded to your wallet and you can order again with a different one.",
  },
  {
    q: "Order size",
    a: "The minimum is one number and there's no fixed maximum. Each order covers one carrier, one zip code and one area code, so place a separate order for each area code.",
  },
  {
    q: "Payments",
    a: "The website doesn't take payments. You pay us directly and we add the funds to your wallet.",
  },
  {
    q: "Faulty numbers",
    a: "Send us the order number before its valid-until date. We check the number and refund it to your wallet if it's faulty.",
  },
]
