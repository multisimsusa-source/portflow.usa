/** Questions dealers ask, answered from the confirmed scope. Shown on the home page (first five) and /faq. */
export type Faq = { q: string; a: string }

export const faqs: Faq[] = [
  {
    q: "What is a port number?",
    a: "A working US phone number that you port into a carrier, usually to qualify a customer for a port-in offer. Each one comes with the account number and transfer PIN the new carrier asks for.",
  },
  {
    q: "What do I receive for each number?",
    a: "The phone number, its account number and its PIN, plus the zip code, area code, carrier and the last day you can port it. You can copy one line, a whole column or the full order, or export it to Excel or CSV.",
  },
  {
    q: "How fast do numbers arrive?",
    a: "Numbers appear in your portal as soon as they are filled, without refreshing the page. Each carrier shows its usual delivery time on its card. If a number can't be filled, the money for it goes straight back to your wallet.",
  },
  {
    q: "How long is a number valid?",
    a: "Each carrier has its own validity, shown on its card in days. Every delivered line shows a valid-until date, the last day the number can be ported.",
  },
  {
    q: "How do I become a dealer?",
    a: "Fill in the Request access form with your business details and the carriers you need. We review every request and, once approved, email you a link to set your password and sign in.",
  },
  {
    q: "How do funds work?",
    a: "You pay us directly, for example by bank transfer, and we add the same amount to your wallet. Orders are paid from the wallet. Every top-up, order and refund is listed in your wallet history with the balance after it.",
  },
  {
    q: "Can I choose the area code?",
    a: "Yes. Every order asks for the service zip code and the area code you want. If that area code isn't available, those numbers are refunded to your wallet and you can order again with another one.",
  },
  {
    q: "Is there a minimum or maximum order?",
    a: "You can order from one number upwards, with no fixed maximum. One order is for one carrier, one zip code and one area code; place several orders for several area codes.",
  },
  {
    q: "Can I pay on the website?",
    a: "No. Nothing is sold on the website and there is no card, bank or crypto checkout. Funds are added to your wallet by us after you pay.",
  },
  {
    q: "What if a delivered number doesn't work?",
    a: "Tell us with the order number. We check it and can refund that number to your wallet.",
  },
]
