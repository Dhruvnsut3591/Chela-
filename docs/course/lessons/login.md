# Login: the lock on the door | 25 min | app
@goal You can explain what happens when you type your password, why you stay logged in without internet, and which key may be in the app.
@like A gym. Once, you show your ID at the desk. After that you use a card. The card opens the door every day, even when nobody is at the desk. Only the desk can cancel it.

@shots login-email | Step 1: your email | 80,95 Next ;; login-password | Step 2: your password | 30,31 Tap to change the email | 20,94 Sends you a link ;; login-forgot | Forgot password

You asked for a login "like google mail login": email first, then Next, then the password. We copied the steps, not Google's logo.

## The steps

@vis login_flow

The proof you get back is a **token**: a long text that says "this is user X, until this time", signed so nobody can fake it. Together with its partner for renewing it, it makes a **session**. That is your gym card.

@code src/login/auth.js :: ^// Does one thing with Supabase :: ^export const logIn :: `attempt` runs any login job and turns every error into a simple sentence.

Your password goes over a locked connection (**HTTPS**) straight to Supabase. Chela never stores it. Supabase does not keep the password itself either, only a scrambled form called a **hash**, which cannot be turned back.

## Staying logged in without internet

A bad app would log you out whenever the server does not answer. Yours does not:

@vis door_rule

@code src/login/words.js :: ^// What Supabase says :: ^\] :: Only these exact answers end a login.

This matters because a free Supabase project can pause. Then the login server is silent, and silence is not a "no".

## Nobody else can join

There is no "Create account" button, and new sign-ups are switched off in Supabase. You switched them off. Claude then tried to make an account like a stranger, and it was refused.

## Two kinds of key

| Key | May it be in the app? | Why |
| --- | --- | --- |
| **Publishable key** | Yes | It only says which project. Without a login it opens nothing |
| **Secret key** | Never | It opens everything and ignores the locks |

A test guards this. If someone puts a secret key into the code, the test fails:

@code tests/plan.test.js :: no secret key is in the app :: ^}\) :: It reads every file in `src` and looks for the shape of a secret key.

## Logging out deletes nothing

Login only stands in front of your things. The first note in `auth.js` promises it: nothing there reads, changes or deletes them.

@miss
- Sending a password in a chat, even to Claude. Type it only on the login page.
- Using the database password for Chela, or the same password on two sites.
- Hiding the publishable key in panic. It is made to be seen. The lock is in the database ([[database]]).

@do Check your own safety now: is your Chela password in a password manager, is it used only here, and do you know which email gets the "Forgot password" link?

@subject **Computer networks**, the part about security. HTTPS protects the password on its way, the server keeps only a hash, and a signed token proves later who you are. Look for "TLS", "hashing" and "token-based authentication".

@interview "Login is email and password through Supabase. New sign-ups are switched off, so I am the only user. The app keeps a token, never my password. If the login server does not answer, I stay logged in, because only a clear "no" ends a login."

@quiz
? What is a token?
= A signed text that proves who you are for some time.
? Supabase is paused. Are you logged out?
= No. Only a clear "no" logs you out. Silence does not.
? Which key may be in the app?
= The publishable key. Never the secret one.
? What happens to your roadmaps when you log out?
= Nothing. They stay on the phone, behind the login page.
