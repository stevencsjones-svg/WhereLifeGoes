# WhereLifeGoes
A repository for my first website

## Paid report and one-number pages

- `/2027`, `/see-your-parents` (and `/zh/see-your-parents`) and `/sleep` (nine languages) are free one-number pages; `/see-your-parents` has six. They share `one.css` and `one.js`.
- `/report` shows three numbers free. The rest cost US$3 in the countries listed in `worker/index.js`, and are free elsewhere.
- `worker/index.js` runs only for `/api/*`. It asks the `sendmeonedollar-counter` Worker (service binding `PAYMENTS`) to confirm payments with PayPal, because that Worker holds the PayPal secret. Deploy that one first when changing both.
