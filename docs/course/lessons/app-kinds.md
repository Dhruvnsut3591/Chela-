# Web, cross-platform and native apps | 20 min | extra
@goal You can say which kind of app fits an idea, and why Chela started on the web.
@like Clothes. A web app is one size that fits everybody quite well. A cross-platform app is one design, sewn in two sizes. A native app is made to measure for each person.

@vis app_types

## The three kinds

| | Web app (PWA) | Cross-platform | Native |
| --- | --- | --- | --- |
| Written in | HTML, CSS, JavaScript | One language for both phones | Kotlin (Android), Swift (iPhone) |
| How you get it | A link | A store or an app file | A store or an app file |
| Update | At once | A new version to install | A new version to install |
| Works with phone parts | Many: camera, files, notifications | Nearly all | All |
| Home screen widgets | No | With extra native code | Yes |
| Work | Least | Middle | Most, twice |

**Native** means made for one system, with its own tools. **Cross-platform** means one project for several systems. Examples are React Native, Flutter and Capacitor.

## How to choose

1. Is it for yourself or a few people? **Web.**
2. Must it work on both phones, look like an app and be in a store? **Cross-platform.**
3. Is it a heavy game, or does it depend on one special part of the phone? **Native.**
4. Not sure? Start on the web. You learn what people want before you spend months.

## Capacitor: the bridge for Chela

[Capacitor](https://capacitorjs.com/docs/android) puts a web app inside a real Android app. Your screens stay the same. New Android code can then stand next to them, for example a widget.

@ex sh :: the idea, not to run now
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init Chela com.example.chela
npm run build
npx cap add android
npx cap sync          # copies the built web app into the Android project
@end

Capacitor 9 needs Android 8 or newer. Your phone has Android 12, so that is fine. The widget itself is written in Kotlin or Java. An APK is the file that installs an Android app.

## Installing an app from outside a store

Android is changing its rules. Developers will have to be verified before others can install their apps, and [the worldwide start is January 2027](https://developer.android.com/blog/posts/android-developer-verification-2027). For students and hobbyists there is a free account with fewer checks, for up to 50 devices. For Chela on your own phone, that is enough. Check the rule again on the day you need it.

@miss
- "Native is always better." It is more work, twice. Most ideas die before that matters.
- Copying the iPhone look on Android. People expect their own phone's habits, such as the back button.
- Turning Chela into an Android app before the web app is really useful to you every day.

@do Sort these into web, cross-platform or native: a college fest website, a heavy 3D racing game, a food delivery app for a city, a private expense list.

@app **Later.** Capacitor comes after the real AI, when you want the widget "Today's task". Everything we build now can be used again.

@quiz
? What does cross-platform mean?
= One project makes the app for several systems.
? Name one thing a web app cannot do on your home screen.
= Real widgets.
? What does Capacitor do with our existing screens?
= It uses them again, inside a real Android app.
? What is an APK?
= The file that installs an Android app.
