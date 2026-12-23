/** Questions dealers ask, answered from the confirmed scope. Shown on the home page (first five) and /faq. */
export type Faq = { q: string; a: string }

export const faqs: Faq[] = [
  {
    q: "What is a port number?",
    a: "A working US phone number that you port into a carrier, usually so a customer qualifies for a port-in offer. It comes with the account number and transfer PIN the new carrier asks for.",
  },
  {
    q: "What do I receive for each number?",
    a: "The phone number, account number and PIN, plus the zip code, area code, carrier and valid-until date. You can copy one line, a column or the whole order, or export it to Excel or CSV.",
  },
  {
    q: "How fast do numbers arrive?",
    a: "Numbers appear in your portal as they're filled, with no need to refresh. Each carrier lists its usual delivery time. Any number we can't fill is refunded to your wallet.",
  },
  {
    q: "How long is a number valid?",
    a: "It depends on the carrier and is listed in days on each carrier page. Every delivered number shows its valid-until date, the last day it can be ported.",
  },
  {
    q: "How do I become a dealer?",
    a: "Send your business details and the carriers you need on the Become a dealer page. We review every request. Once you're approved, we email you a link to set your password.",
  },
  {
    q: "How do funds work?",
    a: "You pay us directly, for example by bank transfer, and we add the amount to your wallet. Orders are paid from the wallet, and every top-up, order and refund is listed in your wallet history.",
  },
  {
    q: "Can I choose the area code?",
    a: "Yes. Every order includes the zip code and area code you want. If that area code isn't available, those numbers are refunded to your wallet and you can order again with a different one.",
  },
  {
    q: "Is there a minimum or maximum order?",
    a: "The minimum is one number and there's no fixed maximum. Each order covers one carrier, one zip code and one area code, so place a separate order for each area code.",
  },
  {
    q: "Can I pay on the website?",
    a: "No. The website doesn't take payments. You pay us directly and we add the funds to your wallet.",
  },
  {
    q: "What if a delivered number doesn't work?",
    a: "Send us the order number before its valid-until date. We check the number and refund it to your wallet if it's faulty.",
  },
]
