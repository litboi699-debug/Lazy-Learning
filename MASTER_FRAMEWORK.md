# Lazy Learning — Master Website Framework

**Reference baseline:** Cambridge IELTS 15, Academic Reading, Test 3  
**Revision:** 21 December 2026 — full website and append-only test handoff  
**Live reference:** https://lazy-learning-reading.amplenylon2048.chatgpt.site/

## 1. Purpose and non-negotiable principles

Build a calm, interactive, computer-first reading environment for adult ESL learners. Reuse the existing shared reading engine, UIX and question interactions for every new test. Change content and question configuration, not the established design or behavior. Keep code lightweight, readable and maintainable; avoid unnecessary dependencies, animations and duplicate engines. Target smooth interaction on 1,000–1,500-word passages.

## 2. Website hierarchy

```text
Username login
└── Lazy Learning homepage
    └── Reading
        └── Cambridge 15
            ├── Test 1 (future)
            ├── Test 2 (future)
            ├── Test 3 (existing reference)
            └── Test 4 (future)
```

Each test contains three passages and 40 questions. Add future Cambridge books and tests to this hierarchy. Preserve the existing homepage, navigation and branding. Do not create duplicate login systems or separate reading engines for each test.

## 2A. Complete website journey and navigation contract

This is one existing website, not a collection of standalone test websites. The live reference above is the private working baseline. Append new tests to it; do not replace it with a newly generated site.

| Screen | Required behavior | Next destination |
|---|---|---|
| Login | Enter username; reuse existing backend identity lookup and session behavior. No email or password requested. | Homepage |
| Homepage | Preserve Lazy Learning branding, existing welcome and module cards. Reading is the active module; preserve any existing inactive modules. | Reading |
| Reading | Existing Cambridge book selection; add books here when requested. | Selected book |
| Cambridge 15 | Test 1, 2, 3 and 4 slots; Test 3 is the existing working reference. Enable a future slot only when its content is integrated and checked. | Selected test |
| Test workspace | Three passages, original question ranges, shared reading tools and question renderer; restore that user's saved test state. | Passage navigation, review or submission |
| Answer review | Current passage only; independent Reveal/Hide, no final grading. | Return to reading |
| Final submission | Score all 40; preserve ability to edit and resubmit. | Return to reading |

Preserve the existing back/home and switch-user controls and their behavior. Inspect the actual homepage and routes before editing: exact card artwork, typography, route names, session lifetime and backend endpoints are not established by this document. Do not invent replacements. Switching users must clear the previous user's in-memory state after saving it; opening another test must load only that test's state. Do not force users to log in again merely to move between tests.

## 2B. Append-only architecture and release contract

The following is a logical integration contract, not a claim about actual filenames or database schema. Map it to the existing implementation before coding.

```text
Existing website shell (login, homepage, book/test navigation)
  Existing identity and progress backend
  Existing shared reading engine and styles
  Existing shared question renderer, review and scoring
  Test content registry
    Cambridge 15 / Test 3 (preserve)
    Cambridge 15 / Test 1, 2, 4 (append when supplied)
    Future Cambridge books / tests (append when requested)
```

For each new test, supply book identifier, test identifier, title, ordered passages, stable passage identifiers, original paragraph text and letters where required, question groups and instructions, original question numbers, options, answer keys and accepted variants. Derive the navigation ranges from these data. Keep existing identifiers and saved progress compatible. Never reuse Test 3's storage namespace for another test. Use the existing registry or equivalent mechanism; do not introduce a second registry or a new backend merely to fit this diagram.

Default change scope: new content and the minimum registration/navigation changes needed to enable it. Shared code changes are allowed only for a genuinely unsupported question type or an explicitly requested improvement; verify existing tests after any such change. Do not copy the entire engine into each test. Preserve the existing deployment project and URL; publish a private revision for review. Public deployment requires separate approval and resolution of the identity/security limitations below.

Before editing, obtain access to the existing project source and backend contract. If unavailable, stop and request the source/export rather than generating a replacement website. This Markdown is a specification, not a backup of the executable project or database. Never place credentials or student records in a handoff file.

## 3. Login and persistence

- Username-only login is the current approved interaction. The same username must recover progress from any computer through a shared backend, not browser storage alone.
- Keep each user's records separate by stable book, test and passage identifiers. Preserve answers, highlights, folds, deleted words, summaries, last visited passage and submission results. Preserve reading position where supported.
- Autosave changes; flush pending writes before passage/test changes or switching users. Do not overwrite another test's state. Keep a switch-user/logout option.
- Username-only access is not authentication: anyone knowing a username may access or overwrite its records. Private testing only until identity protection and data access rules are settled. A PIN was proposed but not approved. Do not silently add one.
- Reuse the existing backend and storage contract; inspect its actual implementation before changing schemas. Verify recovery on a separate device before public deployment.

## 4. Reading workspace

Two independently scrollable panes: passage on the left, questions on the right. Keep the established layout, sticky navigation and existing question interactions. Maintain calm pointer-based reading with minimal unnecessary movement.

### Paragraph lettering — permanent rule

Display paragraph letters only when the passage contains Matching Headings or Information Location (matching information to paragraphs) questions. Preserve the source paragraph boundaries and lettering. Do not invent letters for other question types, including matching sentence endings or matching features.

Reference Test 3:

| Passage | Title | Questions | Paragraph letters |
|---|---|---|---|
| 1 | Henry Moore (1898–1986) | 1–13 | None |
| 2 | The Desolenator: producing clean water | 14–26 | A–G |
| 3 | Why fairy tales are really scary tales | 27–40 | None |

Keep paragraph trash and summary controls even when letters are absent. For future tests, derive question ranges from the source; do not assume every test uses 13/13/14.

## 5. Visual system

| Element | Approved specification |
|---|---|
| Site background | Deep petrol blue `#101F28` |
| Reading panel | `#12232C` |
| Reading text | Ivory; preserve existing typography and texture |
| Highlight action | Yellow |
| Fold action | Green |
| Delete action | Red |
| Clear action | Translucent glass tone |
| Copy action | Neutral ivory |
| Answered number before submission | Ice blue `#8DE5FF`, background `#214654` |
| Correct number after submission | Green `#86FFAC`, background `#20583C` |
| Incorrect number after submission | Red `#FF8989`, background `#622C32` |
| Unanswered number | Dim `#82979D`, panel background |
| Active question | Ivory outline `#F0EBDF`, independent of answer state |

Do not use gold for answered question illumination. Keep normal-word, highlighted-word and folded-token hover illumination distinct; folded-token hover should not simply repeat its green background. Reuse exact existing hover styles rather than inventing new colors.

## 6. Wordlight reading tools

Floating toolbar uses icons only, with function names on hover (and accessible names for keyboard/screen-reader use).

| Function | Approved icon (Lucide-style name) | Behavior |
|---|---|---|
| Highlight | `highlighter` | Toggle individual word or highlight selected phrase |
| Clear | `eraser` | Clear highlight, not deleted/folded content |
| Fold | `fold-horizontal` | Collapse selected words into learner-entered umbrella label |
| Delete | `trash-2` | Move selected text into paragraph trash |
| Copy | `copy` | Copy selected text using existing behavior |

- Selection must work when dragging from before the first letter. Preserve punctuation selection behavior; allow inclusion/exclusion of punctuation.
- Fold requires two or more words; never preload umbrella labels. Preserve original text and token order. Double-click toggles expanded/collapsed state; expanded words remain visually grouped. Keep existing floating undo/edit controls. Fold animation: **550 ms**.
- Delete animation: **650–750 ms**, flying toward the paragraph trash. Trash icon is above its paragraph, with count. Open the list, click an item to restore it to its original position; Reset all restores that paragraph's deleted content.
- Paragraph summary: small pencil icon below each paragraph; opens a narrow editable cell. Saved learner text has distinct styling from source reading text.
- Global Clear resets highlights only. Do not reset answers, folds, trash or summaries as a side effect.
- Preserve question-word hover illumination and existing question selection tools.

## 7. Passage and question navigation

Fixed bottom navigation, two rows:

```text
[ Review answers ]         [ 1 ] [ 2 ] [ 3 ]         [ Submit answers ]
[ 1 2 3 4 5 6 7 8 9 10 11 12 13 ] [ 14 ... 26 ] [ 27 ... 40 ]
```

The upper row contains Review answers on the left, three passage buttons in the centre, and final submission on the right. The lower row contains **all 40 numbers in one horizontal line**, grouped into three separate passage cells. No wrapping or extra passage labels in the number strip. On narrow screens allow horizontal scrolling rather than wrapping. Keep all numbers reachable and unobstructed by hosting controls.

Click a passage button to switch passage; click a question number to open its passage and scroll to the corresponding question. Preserve annotations and answers during switching. The active question outline must not hide its answer-state color.

## 8. Question rendering

Preserve the original JumpInto-inspired question interactions, instructions, options, numbering, word limits and answer keys. Use the existing renderer for each supported type rather than flattening everything into generic text fields.

- Text completion: retain input placement, original instructions and accepted answer variants.
- TRUE/FALSE/NOT GIVEN and YES/NO/NOT GIVEN: retain distinct original choices; never substitute one set for the other.
- Matching headings, information, features, sentence endings and word-bank completion: reuse the appropriate dropdown renderer when the source uses dropdowns.
- Multiple choice: retain original option text and selection rules.
- Other question types: inspect source and extend only the missing renderer if necessary; do not redesign existing types.

### Dropdown standard

Every dropdown placeholder must be exactly **Select**. No longer placeholder phrases. Ensure the complete selected option is readable, including long words and heading text. Reuse consistent sizing; allow sufficient width or an appropriate readable fallback for long options on narrow layouts. Do not truncate the displayed value. Preserve underlying option values, answer keys and scoring. Verify every dropdown type visually; the dropdown update passed code checks but visual verification was still pending.

## 9. Submission and answer review

- One final submission for all 40 questions; show total correct out of 40. Keep original question numbering across passages.
- Before submission, answered numbers illuminate ice blue; unanswered remain dim.
- After submission, correct answers turn green and incorrect answers red. Unanswered remain dim, counted separately in the result. Preserve the active ivory outline.
- Students may edit answers after submission and resubmit for an updated score. Changed answers return to the answered state until graded again. Do not lock the test or erase reading annotations.
- Clear answers affects only the current passage, with confirmation; never clear annotations or other passages.
- First-versus-latest score history and passage score breakdown were proposed; inspect existing behavior and do not add new reporting features without approval.

### Passage-specific Answer Review — latest approved update

- Place the **Review answers** button at the left of the upper bottom navigation row, above the 1–40 question strip. Keep it available before and after final submission.
- Open a centred, scrollable table for the currently active passage only, using current learner answers, not a stale submitted snapshot. Use the original question numbers: Passage 1 = 1–13; Passage 2 = 14–26; Passage 3 = 27–40. For future tests derive the range from source question numbers.
- Title: **Answer review**. Show a passage-only tally (e.g. “4 of 13 answered · 2 correct”). Columns: **Question | Your answer | Correct answer**. Keep headers and Return to reading control accessible while scrolling.
- Use all-white typography (`#FFFFFF`) on the petrol-blue dialog (`#101F28`). Every cell in an answered row, including the number and correct-answer cell, must share its full-width **opaque** status bar. Never colour just the student-answer cell.

| Row status | Full-row opaque background | Correct-answer cell |
|---|---|---|
| Correct | Green `#20583C` | Show the correct answer directly; no Reveal button |
| Incorrect | Red `#622C32` | Hidden until the learner clicks that row's Reveal; then Hide |
| Unanswered | Neutral `#12232C` | Show — in Your answer; key hidden until individual Reveal |

- Use a small white check or cross next to the learner's answer as a secondary status cue. Do not rely on colour alone.
- Reveal/Hide is independent per question. No global reveal-all. Preserve explicitly revealed states through autosave; changing the answer clears that question's reveal state.
- Review does not submit the test, change the saved final score or mark navigation numbers as graded. The learner may close the table, edit and review again. Final Submission retains its complete 40-question score and result view. Keep existing annotations, clear-answer behaviour and progress storage intact.
- Use one reusable review renderer with the active passage's range and the same answer normalization/key matching as Final Submission. No duplicate reading engine.

## 10. Adding a new test — implementation procedure

1. Obtain all three source passage files, questions, options, instructions and answer keys (including accepted variants). Preserve the content intact; do not rewrite or fabricate missing material.
2. Inspect the existing merged site source and backend contract. Identify shared engine, styles, content modules and question renderers. Use the actual source as the implementation baseline, not this document as a substitute for code.
3. Define stable book/test/passage identifiers and original question ranges. Check whether each passage requires paragraph letters using Section 4.
4. Add the content through the existing data structure. Reuse the shared UIX and tools. Avoid duplicate global declarations, DOM IDs, storage keys and event listeners.
5. Enable the new test in the existing navigation hierarchy. Do not alter previously working tests.
6. Validate all 40 question numbers, source instructions, option values and answer keys. Confirm dropdowns say Select and show full selected text.
7. Run the regression checklist below. Publish privately for review before public deployment.

## 11. Acceptance and regression checklist

- [ ] Login, logout and switch-user work; distinct usernames have isolated progress.
- [ ] Same username restores saved progress on another computer; network failure does not silently lose progress.
- [ ] Switching between tests and passages preserves their separate state.
- [ ] All three passage buttons and all 40 question numbers navigate correctly; no number wraps or is obscured.
- [ ] Paragraph letters appear only when required by source question types.
- [ ] All original passage text, instructions, questions, options and answer keys match the supplied source.
- [ ] All dropdowns show Select; full selected words/options remain readable at desktop and narrower widths.
- [ ] Highlight click/drag, punctuation, clear and hover states work.
- [ ] Fold label, expand/collapse, undo/edit, original token order and 550 ms animation work.
- [ ] Delete animation, trash count, individual restore and Reset all work.
- [ ] Summary editing and persistence work; copy works.
- [ ] Answered ice blue, correct green, incorrect red, dim unanswered and active outline work.
- [ ] Known answer sets produce expected scores; editing and resubmission update results.
- [ ] Review answers is available before submission; shows only current passage, original numbers and current answers; correct keys appear directly, incorrect and unanswered keys remain hidden until individual Reveal.
- [ ] Review uses white font and opaque full-row green/red/neutral bars. Return to reading closes the dialog without grading or modifying saved final results.
- [ ] Individual answer reveal/hide and passage-only Clear answers work without affecting annotations.
- [ ] Long passages remain responsive; no duplicated handlers or unnecessary rendering overhead.
- [ ] Existing tests still work after the new test is added.

## 12. Current verification status and limitations

The merged Test 3 site was previously live-tested during private testing for login, passage navigation, scoring, resubmission and restoration of saved highlights, summaries and answers after signing back in. Separate-device recovery and full fold/delete/restore regression testing were still pending. Paragraph lettering and dropdown updates passed code checks and deployment; dropdown visual testing was still pending. Latest Answer Review source checks passed for all three passage ranges, original numbering, correct/wrong/blank key visibility, independent Reveal/Hide, passage tally, full-row colour rules, and preserving the final 40-question result. The Answer Review update was successfully deployed. Browser visual regression testing of this update is pending. This reference consolidates approved decisions and actual test results; it is not a full source-code audit. Do not treat unchecked acceptance criteria as verified.

## 13. Instruction for the next coding assistant

Use this document and the existing Lazy Learning source as the baseline. Add the requested Cambridge test with its original content, question interactions and answer keys. Preserve all approved UIX and behavior. Make only necessary changes. State any missing source data or assumptions before implementing. Test the new test and existing tests, and report actual verification results and unresolved limitations. Do not introduce unrelated features (timer, dictionary, theme switching or guided mode) without explicit approval.

## 14. Future test handoff — required inputs and delivery

Provide this master MD, access to the existing website source, and the new test's three complete passage/question source files with answer keys. Specify the Cambridge book and test number. The assistant must inspect the existing implementation and the supplied content, identify unsupported question types or missing keys, and ask only about blockers. Do not guess missing answers or recreate source text.

Delivery must identify the newly enabled test, list changed files or modules, confirm the existing Test 3 and user progress were preserved, report actual tests run and pending checks, and provide the existing website link after successful deployment. Update this master reference only when a shared rule changes; test-specific content belongs in its own content files.

Minimum integration test: log in with a test account, open Test 3 and save an answer/annotation, open the new test and confirm independent state, save a different answer, return to Test 3 and confirm its original state, switch user and check isolation, then return to the first user. Verify the new test's all-40 score, review ranges, reveal controls, and navigation. Check a separate device before claiming cross-device verification.

## 15. Modular GitHub package, December 2026

This section describes the downloadable branch only. The earlier sections document the live reference and its history. Tests 1, 2 and 3 are enabled in this package. Test 1 uses grouped questions, a completion table, matching dropdowns and two-choice checkboxes. Grade each distinct correct selection once in either order. Use the same variant-aware scoring for review, navigation and submission. Preserve all 11 Driverless cars paragraphs and label only section starts A–G.

The module registry, source layout, local launch and database upgrade are documented in README.md. Test 3 keeps the original progress table. Additional tests use test_progress keyed by normalized username and book/test, with passage snapshots inside each record. This package does not change the live site or include any existing student records. Run npm test and use section 11 for manual regression checks before deployment.

## Platform revision · local review

The current implementation of login opens Home directly. Reading requests the appropriate saved record when a test is chosen. Other modules have independent entry points and record keys. Use the current README module contract and local Studio instructions for this revision. Prior details about a Reading-only shell are historical. Do not enable Studio in a public deployment.
