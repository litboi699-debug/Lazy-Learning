# Lazy Learning

Private beta for Cambridge 15 Academic Reading, Tests 1 and 3. Each test has three separate passage files and 40 questions. Listening, Speaking and Writing have reserved folders and inactive cards.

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

For another test, follow the test-01 group structure, add all three passage files and register the number in books in navigation.js. Confirm the 40 keys and ranges before enabling it. The test-03 data preserves the original format to keep annotation indices stable. For another module, create a folder under web/modules, load its script in web/index.html and register a card with an open callback in registry.js. Give new types of practice their own storage design before enabling them.

## Hosting

Uploading source does not deploy the application. GitHub Pages cannot serve the progress API. For a private Cloudflare Worker deployment, run npm run build, use dist/server/index.js as the Worker entry and bind a D1 database as DB. On a new database run both SQL files in numerical order. For an existing Test 3 database back it up first and apply only 0001_tests.sql. The original progress table stays unchanged. The package contains no remote database, credentials or student records. Local and hosted databases are independent.

Restrict access before hosting. Anyone who knows a username can load or overwrite that learner's records. The answer keys are visible in the content files. Keep this beta private.

## Content

Test 1 text and questions come from the supplied saved pages. Their saved responses were omitted. Answers and accepted variants follow Cambridge IELTS 15 Academic, Test 1 Reading, printed page 120, including either order for 23–24 and 25–26. Test 3 comes from the existing site source. See MASTER_FRAMEWORK.md for the original specification and the package addendum.
