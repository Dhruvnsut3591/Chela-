# App stores: accounts, rules, review and updates | 20 min | extra
@goal You know what it takes to put an app into a store, and can decide whether an app needs one at all.
@like Selling in a big mall. More people pass by, but the mall wants papers, has rules, checks your shop and takes a share.

@vis store | Google Play for a new personal account.

## Do you need a store?

| Reason | Then |
| --- | --- |
| Only you use it | No |
| Friends and classmates | A link is enough |
| Strangers should find and trust it | Yes |
| It needs widgets or deep phone functions | An app file, with or without a store |

## Google Play

- One account costs [25 US dollars, once](https://support.google.com/googleplay/android-developer/answer/6112435). You must be 18 and prove who you are.
- For newer personal accounts: a [closed test with at least 12 people, 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465), before the app can go public.
- You fill in forms: what data you collect, for which age, who may use it.

## Apple App Store

- [99 US dollars a year](https://developer.apple.com/programs/whats-included/), and normally a Mac to build the app.
- Every version is reviewed. [The rules](https://developer.apple.com/app-store/review/guidelines/) are strict. An app that is only a website in a frame may be refused.
- If people can make an account in the app, they must be able to delete it there too.

## What reviewers send back

1. The app crashes or a page is empty.
2. The reviewer cannot log in. Give them a test account.
3. The description promises more than the app does.
4. It asks for permissions without a reason.
5. The privacy page is missing.
6. Pictures, names or music belong to somebody else.

## Versions and updates

Every version gets a number, such as 1.4.2. The first part changes for big changes, the middle one for new things, the last for repairs. This is called **semantic versioning**.

@ex text :: release notes people like to read
1.4.2
- Long answers no longer jump while you read
- Links open in your browser again
@end

In a store you cannot call a version back from people's phones. So new versions go first to 5 out of 100 people, then to more. This is a **staged rollout**.

Also remember: an app from a store must be cared for. Stores ask you to update for newer phone systems, or they stop showing the app to new people.

@miss
- Planning for the store before anyone uses the web version.
- Copying another app's logo, name or pictures.
- Losing the **signing key**, the secret file that proves an Android update comes from you. Keep a safe copy.

@do Write the store page for Chela as an exercise: a title, one line of at most 80 letters, and three honest points. Could a stranger understand it?

@app **Not at all for now.** Chela is private. An Android file on your own phone comes later ([[app-kinds]]).

@quiz
? When does an app need a store?
= When strangers should find it and trust it.
? What does Google ask from a newer personal account before the app goes public?
= A closed test with at least 12 people for 14 days in a row.
? What does the last number in 1.4.2 stand for?
= Repairs.
? What is a staged rollout?
= The new version first goes to a few people, then to more.
