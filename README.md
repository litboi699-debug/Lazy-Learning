# Lazy Learning

Private beta for Cambridge 15 Academic Reading, Tests 1, 2 and 3. Each test has three separate passage files and 40 questions. Listening, Speaking and Writing have reserved folders and inactive cards.

## Upload to GitHub

Extract the ZIP. In the private repository, select **Add file → Upload files**. Drag the extracted contents together, keeping all folders intact. Commit the changes. Check that package.json and web/ appear at the repository root. The included README can replace the initial placeholder.

## Try it on your computer

Install Node.js 24.2 or later. In the extracted folder open a terminal and run these commands. No dependency installation is required.

    npm test
    npm start

Open http://127.0.0.1:3000 and enter a test username. Stop with Ctrl+C. Restart after editing source files. Local progress stays in progress.sqlite on this computer. Never upload that file or the generated dist/ folder.

## Where to edit

| Folder | Purpose |
|---|---|
| web/core | Username login, homepage and saving |
| web/uix | Shell and reading styles |
| web/functions | Text selection, highlighting, fold, delete and summaries |
| web/modules/registry.js | Homepage module cards |
| web/modules/reading | Reader, questions, navigation, activity, scoring and review |
| web/modules/reading/cambridge/book-15 | Test folders and individual passage JSON files |
| worker and drizzle | Progress API and SQL schema |

For another test, follow the test-01 group structure, add all three passage files and register the number in books in catalog.js. Confirm the 40 keys and ranges before enabling it. The test-03 data preserves the original format to keep annotation indices stable. For another module, register its entry in web/modules/registry.js. See the module contract below.

## Hosting

Uploading source does not deploy the application. GitHub Pages cannot serve the progress API. For a private Cloudflare Worker deployment, run npm run build, use dist/server/index.js as the Worker entry and bind a D1 database as DB. On a new database run both SQL files in numerical order. For an existing Test 3 database back it up first and apply only 0001_tests.sql. The original progress table stays unchanged. The package contains no remote database, credentials or student records. Local and hosted databases are independent.

Restrict access before hosting. Anyone who knows a username can load or overwrite that learner's records. The answer keys are visible in the content files. Keep this beta private.

## Content

Test 1 text and questions come from the supplied saved pages. Their saved responses were omitted. Answers and accepted variants follow Cambridge IELTS 15 Academic, Test 1 Reading, printed page 120, including either order for 23–24 and 25–26. Test 3 comes from the existing site source. See MASTER_FRAMEWORK.md for the original specification and the package addendum.

## Editing the reader

Most changes need only a settings edit. Restart the local server after changes. Run npm test before release.

| Change | Where |
|---|---|
| Defaults, timing in ms, enabled tools and popup spacing | web/config/reader.js |
| Practice, voice and exam tool permissions | web/config/modes.js |
| Shell and reading colours | web/config/theme.css |
| Alternate pane arrangements | web/layouts/reader.css |
| Enabled tests | web/modules/reading/catalog.js |
| Tool handlers, positioning and motion | web/functions/ |
| Optional narration | web/voice/player.js and connect.js |
| Existing marking and review | web/modules/reading/scoring.js and review.js |
| Future dashboard, empty and unused | web/modules/dashboard/scoring.js |

Settings apply in order. readerDefaults supplies the baseline, contentTypes changes just the named fields for a type, and passageOverrides applies to a single book/test/passage. For example, place this entry inside passageOverrides to try an equal split and a faster fold on Nutmeg.

    '15/1/1': { layout:'equal', timing:{fold:400} }

The layout choices are split, equal and stacked. Narrow screens retain the original vertical flow. Existing data defaults to cambridge. A reading-format activity can set contentType to drill for stacked panes. A new exercise with different inputs or scoring still needs a renderer and its own storage mapping. Layout never changes question numbers or the order of saved sections.

Set tools.fold to false to hide folding without discarding stored folds. Voice and exam permissions limit the selection toolbar to Highlight and Clear. These settings govern reading tools only. They do not create an exam workflow. New actions need a button with data-action in passage.html and a script calling registerAction(name, handler, available). Load the handler after actions.js and before activity.js. The classic scripts share selection, rendering and snapshot state.

For narration, load a script defining window.narrationAdapter before voice/connect.js and set voice.enabled to true. Implement play({key, paragraph, sentence, text, rate}) returning a promise that resolves when the sentence ends, plus stop() that halts playback and settles any pending promise. Listen for voice-ready before connect.js runs. Its detail exposes start(paragraph, sentence) and stop(). Positions are zero-based sentence indices, independent of line wrapping. The player finishes the paragraph and cancels on restart or page exit. Exam disables playback. Audio, controls and word synchronization are future work.

## Studio · sample first

Run `npm run studio` on your own computer. Open http://127.0.0.1:3000, enter a test name, and select Studio · Beta Preview on Home. Studio runs inside the existing shell. Use it only on your own trusted device.

1. Choose one passage. No other passage JSON is bundled in this local mode. Practice edits are temporary and cannot write learner progress.
2. Adjust layout, Fold, Delete or speech speed. Try the actual selection tools. Listen uses the browser's available speech engine on the first sentence. It may use an online voice. This is a sample, separate from the future recorded voice adapter.
3. Leaving without approval drops the preview. Approve defaults and confirm to update web/config/approved.json for future local readers. Type and passage overrides still win. The shipped file is empty. To revert, restore that file from the previous revision.
4. A separate reviewed build and deployment is required for students. The deployed Worker has no Studio route. New code, new recordings and experimental features still require their own implementation and testing.

## Module contract

The platform loads a selected module on demand. Add an entry such as {id:'tiny',name:'Tiny drill',entry:'/modules/tiny/start.js'} in web/modules/registry.js. Use trusted code only. A separate module may use its own layout and scoring. The API prefix and storage key come from its unique lowercase ID.

    export function mount({menu,el,records,signal}) {
      const done = el('button','submit','Complete');
      menu.replaceChildren(done);
      done.onclick = async () => {
        await records.save('lesson-1',{version:1,score:1});
        if(!signal.aborted) done.textContent='Saved';
      };
    }

Use records.load('lesson-1') to restore. Return a function from mount to flush pending work before leaving. Returning false from that function cancels leaving. Use signal for clean-up. The core handles import and startup failures. It cannot contain arbitrary code, infinite loops or every runtime error.

Reading uses its existing content, scoring and database identifiers. build.mjs wraps its cooperating shell scripts in a single module scope. The existing passage iframe keeps the shared text tools. The main entry no longer loads reading logic on login. Studio, layouts, theme, modes, actions, animations, voice, content and progress have separate owners. See web/config, web/layouts, web/functions, web/voice, web/modules, web/core, worker and studio. The empty dashboard file has no runtime effect.
