# Git and GitHub in a team | 20 min | extra
@goal You can explain a pull request and a conflict, and you know how two people change one project without breaking it.
@like Two editors and one video project. If both save over the same file, one loses work. So each works on a copy, shows it, and then the copies are joined.

You already know commit, branch, main, push and merge from [[who-does-what]]. This lesson adds what a team needs.

@vis git_team

## The pull request

A **pull request** (PR) is a page on GitHub that says: "Here is my branch. Please check it, then join it into main." It shows every changed line, green for new and red for removed. Others write comments. Checks can run by themselves.

We have not used pull requests. Claude shows you the changes in the chat, and you say yes there. With a second person, a PR is better, because everything stays written down in one place.

## Conflicts

When two branches change the **same lines**, git cannot decide. It marks both versions and asks a person:

@ex text :: what a conflict looks like in a file
<<<<<<< main
  easy: { minutes: 10 }
=======
  easy: { minutes: 15 }
>>>>>>> your-branch
@end

You choose one, remove the marks, and commit. A conflict is not an error. It is a question.

Our merge on 23 December had no conflict, because the two chats had changed different files.

## Checks that run by themselves

**CI** (continuous integration) means: at every push, a computer builds the project and runs the tests. On GitHub this is called **GitHub Actions**.

@ex text :: .github/workflows/test.yml, an example for a project like ours
name: test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npm test
      - run: npm run build
@end

Then a red cross shows on GitHub before a bad version goes live.

## Good habits

- One commit, one idea. "Login page: email first" is a good name. "Changes" is not.
- Short branches. Join within days, not months.
- Never commit a password. If it happens, **change the password**. Deleting the line is not enough, because the history keeps it.
- Write issues: a small page for each bug or wish.

@miss
- Working directly on main in a team.
- Fixing a conflict by deleting the other person's part without asking.
- Thinking GitHub is a backup for your data. It keeps code, not your chats.

@do On GitHub, open your repo, then Commits, and tap one. Find one green and one red line and say what changed.

@app **Later.** Automatic checks at each push would be useful soon, because main goes live by itself. Pull requests matter when a second person joins.

@quiz
? What is a pull request?
= A page that asks others to check a branch and then join it into main.
? When does a conflict happen?
= When two branches changed the same lines.
? You committed a password by mistake. What is the first thing to do?
= Change the password. The history still holds the old one.
? What does CI do?
= It builds the project and runs the tests at every push, by itself.
