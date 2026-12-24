# Subs
Subject notes, quizzes and interview practice. React, Vite, Tailwind CSS, React Router, Lucide icons.

## Run it
    npm install
    npm run dev        # open the address it prints
    npm run build      # creates dist/index.html
    npm test           # checks the notes and runs every Python example (needs Python and the libraries used in the notes)
    npm run trace      # records every Python example again after you change code

Deploy: push to GitHub and import the repository in Vercel. The framework preset is Vite.

## Where things are
- `src/content/*.txt`  the notes, one file per subject or section
- `src/lib`            parser, saved progress, optional sync, search
- `src/components`     sidebar and top bar, quiz, diagrams, code blocks, flowcharts
- `src/traces.json`    recorded runs for the step-by-step view (made by `npm run trace`)
- `src/pages`          dashboard, code practice, subject, reader, interview, revision, progress

## Add or edit a chapter
    === Title | B | 10 | Optional group
    ~def One-line definition with a **key term**.
    ~how
    Step one :: what happens
    Step two :: what happens
    ~iq
    Question? :: Answer.
    ~quiz
    Question? :: correct option :: wrong :: wrong :: wrong :: why

In `~code` for Python, write `code   ## why` to explain that line in the step-by-step view.

Levels: B, I, A. Section keys: def, why, detail, how, fig, world, code, out, pro, con, table, mis, iq, try, rev, quiz.
Interview pages can also use p, list, flow, prob, guess and pull.

`questions.txt` (Question Bank) uses: say, dia, easy, eg, mis, iq. `~dia` types: chain, loop, split, versus, nest, fit, fig.

Progress is saved in localStorage under `subs-v1`.
