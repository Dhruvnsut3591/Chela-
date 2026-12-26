# Notifications, payments, analytics and crash reports | 25 min | extra
@goal You can explain how a message reaches a closed app, why you never store card numbers, and how to notice problems of people you never meet.
@like A shop with customers. You need a way to call them (notifications), a till (payments), a feeling for what they buy (analytics) and a bell that rings when a shelf falls (crash reports).

## Notifications

There are two kinds. A **local** one is planned by the app on the phone itself. A **push notification** comes from a server, even when the app is closed.

@vis push

The phone maker runs the push service in the middle. Your server never reaches a phone directly. An installed web app on Android can get push notifications too.

Three rules:

- Ask for permission at the right moment: after the first finished day, not at the first opening.
- One message must be useful by itself. "Day 4: Filters, 10 minutes" is better than "We miss you!"
- Offer an off switch and quiet hours.

## Payments

**Never handle card numbers yourself.** A payment company does that and tells your server: paid. In India, such companies also handle UPI.

@ex js :: the server, not the app, decides that something was paid
// 1. app asks our server for an order
// 2. the payment company shows its own page
// 3. it calls our webhook, with a signature
if (!signatureIsRight(message)) return reply(400)
await markAsPaid(message.orderId)   // safe to run twice
@end

Why the server? Anyone can change what an app says. A signature proves that the message really comes from the payment company.

For digital things sold inside an Android app from Google Play, [Google's own billing is normally required](https://support.google.com/googleplay/android-developer/answer/10281818), with [an extra choice for users in India](https://support.google.com/googleplay/android-developer/answer/13306652). Google takes a share. In 2026 it began to change these fees country by country, so [read the current table](https://support.google.com/googleplay/android-developer/answer/112622) before you set a price. Real goods and services, like food or a taxi, do not use Google's billing.

Payments also mean tax, refunds and invoices. Ask an accountant before the first sale.

## Analytics: what people really do

**Analytics** counts events. Start with one question, not with a tool.

| Question | Event to count |
| --- | --- |
| Do people come back? | App opened, once per day |
| Is a day too big? | Easy or Free chosen, day finished |
| Where do they stop? | Roadmap started, roadmap finished |

Count as little as possible. Never send the text of a chat. Tell people, and let them say no ([[security]]).

## Crash reports

A user says: "It does not work." You cannot see their phone. A crash reporting tool sends you the error, the app version and the kind of phone.

@ex js :: the smallest version: catch an error and keep it
window.addEventListener('error', (event) => {
  saveReport({ text: event.message, version: APP_VERSION, when: Date.now() })
})
@end

Clean the report first. An error text can contain an email or a chat.

@miss
- Asking for notifications in the first second. Many people say no, and you may not get a second chance.
- Trusting the app when it says "paid".
- Counting everything and looking at nothing.

@do Write three notifications for Chela: a normal day, after two missed days, and after day 30. At most ten words each, no guilt.

@app **Notifications: later**, as part of reminders. **Crash reports: later**, a small one would help Claude. **Payments and analytics: not at all** while Chela is only yours. Payments are also on your own "not included" list.

@quiz
? Who sits between your server and the phone for a push message?
= The push service of the phone maker or browser.
? Why must the server confirm a payment, and not the app?
= An app can be changed by its owner. A signed message to the server cannot be faked.
? What should you decide before you add analytics?
= The question you want to answer.
? What must you remove from a crash report?
= Private things, such as emails and chat text.
