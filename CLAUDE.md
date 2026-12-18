# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Lift Log: a phone-first personal gym log. Vanilla HTML/CSS/JS as plain `<script>` files: no build, no modules, no dependencies, no linter. UI in EN/DE/FR. The PO (product owner) is not a programmer: communicate in German (Swiss spelling, du), in plain words.

## Environment

- macOS without Node, Homebrew or Python. Available: ruby 2.x, perl, headless Chrome.
- In ruby scripts that contain non-ASCII text, use a file starting with `# encoding: utf-8` and set `Encoding.default_external='UTF-8'`; `ruby -e` with umlauts fails.
- Desktop access is sometimes revoked by macOS ("Operation not permitted"). Work in a scratch copy and copy back; do not circumvent the permission.

## Commands

```bash
sh tests/run.sh                                   # all tests, headless Chrome; exits non-zero on failure
sh tests/run.sh | grep -A1 "FAIL\|RESULT"         # failures and summary only
sh tests/run.sh | grep "part of a test name"      # result of one test; there is no single-test runner
ruby -run -e httpd . -p 8130 -b 127.0.0.1         # local server for a browser check
sh tests/mutate.sh                                # counter-check: every bug in tests/mutations.txt must be caught (~15 min)
sh tests/mutate.sh 7                              # only mutation 7
sh tests/mutate.sh 0 /path/new.txt                # only the lines in another list (e.g. this version's new bugs)
```

- `tests/mutate.sh` works on a scratch copy in a temp folder (app and tests only) and deletes it afterwards. Lines in `tests/mutations.txt` are `file @@ exact text @@ replacement`; the text must occur exactly once. Exit code 1 means a bug survived (a test is missing) or a line is outdated. For a new feature, add its deliberate bugs to the list.

- If the output is empty or stays at `running…`, a script failed to load, usually because of a name that already exists (see below). Run Chrome with `--enable-logging=stderr` and look for `CONSOLE` lines.
- Tests live in `tests/tests.js`, run synchronously and share one page. They replace `freshState` so that most run on the filled `DEFAULT_PLAN`; wrap a test in `asNew(() => …)` for a new, empty installation.
- A new JS file must be added to **both** `index.html` and `tests/index.html`, in load order.
- Tests run only on `file://` and localhost; elsewhere (also on the published site) they refuse. Keep both guards: the first script in `tests/index.html` and the first line of `tests/tests.js`.

## Architecture

- **One global scope.** All files share it, so a top-level `const`/`function` name must be unique across all of them (`fold` and `mk`, for example, are taken). Order: data, then logic, then UI, then `app.js`.
- **State:** one object `S`, stored under `fithack.v1`. Change it through `commit(fn)` (all or nothing, rolls back if saving fails); in the UI through `change(fn, message)`, which also re-renders. `cur` holds open workouts per cycle day and slot, `hist` the finished ones; `cycle[].slots` are a session's exercises; `devices` are editable copies of `GEAR`.
- **Rendering:** every view is a function that returns an HTML string (`VIEWS` in `app.js`). `render()` redraws everything and restores focus through `data-*` attributes. One delegated click handler, `onClick`, dispatches on `dataset` keys, so a new `data-` key must not collide with an existing one. Text fields deliberately do not re-render. Escape every user-supplied name with `esc()`.
- **Three planes:** 1 Plan (Split, Cycle), 2 Exercises (2.1 Overview in `library.js`, 2.2 Devices in `devices.js`), 3 Workout (`training.js`, history on the card's back). `home()` decides where the app opens.
- **Exercises:** IDs in `catalog.js` are permanent: never rename or reuse them, history refers to them. Related exercises form one card through `VAR_LIST` (`famOf`, `baseOf`); each version keeps its own history. A new exercise also needs an entry in `MUSCLE_OF` and a figure; tests enforce both. Exercises that were merged go into `ALIAS`.
- **Figures:** `scenes.js` has the rig, IK and painter, `figures.js` the poses and the exercise-to-figure map at its end, which overrides `scene` in the catalogue. Tests check reach, floor and highlighted muscle over the whole movement, but also look at a rendering.
- **Texts:** the key is the English text; every `tx('…')` needs DE and FR in `i18n.js`.
- **Rests** are computed by `restOf()` from muscle and order unless the slot has a `pause`; `slot.rest` is legacy.

## Data safety

- Changing the stored shape means: raise `VERSION` in `store.js`, extend validation, `cleanPlan`/`cleanSlots` (backup copies only known fields) and the upgrade path (`planUp`/`migrate`), which backups use too. A copy of the old data is kept automatically as `fithack.v1.before-v<N>`.
- Never overwrite data that could not be read, never report success for a failed save, and never touch `liftlog.v1`.
- New installations must start empty apart from the Fullbody tick and the device list. `SEED` stays empty: the published repository is public, so no personal weights, names, e-mail or gym names or numbers may get into any tracked file, test data included.
- In a browser check, test with an in-memory backend (`load({getItem,setItem})`) and verify `location` first; never write to the real storage of the published page.

## Git rules

- Commit freely after every working step, with a clear one-line message.
- NEVER push without the PO's explicit approval in this session.
- Before asking to push: give a plain-language summary of what changed, list every file that will go public, and confirm the privacy check below.
- Privacy check: the repository is public and its history is permanent. Never commit personal weights, names, e-mail, gym names or numbers. If something personal was committed, stop and tell the PO before any push.
- What is public is defined by .gitignore. Changing .gitignore needs PO approval.
- Never use destructive commands (reset --hard, push --force, clean, branch -D, rewriting history) without PO approval.
- Git versions code, not workout data: still remind the PO to back up on the phone before a release.

## Change and release procedure

1. The PO must approve every substantial change first (features, data model, dependencies, publishing, deletions): restate the intent, give options, wait. Bug fixes, tests and small styling are free. Decisions, backlog and risks are kept in `docs/PROJEKT.md` (local only, gitignored, never public).
2. Work on a branch `vN-<name>` (N = next version), committing after every working step. Add tests, then prove they catch deliberate bugs: add them to `tests/mutations.txt` and run only this version's new lines (copy them into a scratch list: `sh tests/mutate.sh 0 <list>`; it only ever changes a scratch copy, never the repository). Also check that every line of the list still matches the code exactly once. The full run (`sh tests/mutate.sh`, ~15 min) belongs to the last release of a working session: around 23:00 on weekdays and around 01:30 on Friday and Saturday nights, ask the PO whether this is the last merge of the session; if so, run the full list before the push. Hard cap: if 15 versions passed without a full run, do it in the next release anyway. Record each full run in the first line of `tests/mutations.txt` (`# Last full run: vN`). Check at 320 and 375 px in all three languages. Test data uses made-up numbers only.
3. Raise `?v=N` in `index.html` (all occurrences), otherwise browsers mix old and new files. Update `docs/PROJEKT.md` and copy it to `../Versionen/PROJEKT-vN.md`.
4. All tests pass (`sh tests/run.sh`). Merge the branch into `main` locally and tag it: `git tag vN`.
5. Before asking to push, give the PO: a plain-language summary; the freshly counted file list from `git diff --name-status origin/main..main` (total, per folder, changed and new); the privacy check (`git grep` for `@`, weights, gym names, non-empty `SEED`; `git ls-files docs` is empty; `git log --format='%ae %ce' origin/main..main` shows only the noreply address). Remind the PO to back up on the phone first. Push only after explicit approval: `git push origin main vN`.
6. After the push, wait for "pages build and deployment" to finish, then compare every app file online (https://cheesuskistus6795.github.io/liftlog/) with `curl` against `git show vN:<path>` (GitHub serves mixed versions for some minutes, so retry), check that `/tests/` refuses, then test online. The PO does the phone test.
7. If a release is broken: `git revert` the faulty commits on `main`, raise `?v=` again (never go back to an old number), and repeat steps 5–6. No `reset --hard` and no `push --force` without PO approval.
