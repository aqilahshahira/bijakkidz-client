# BijakKidz (client)

Next.js (App Router) + Tailwind 4. It signs people in with **Supabase Auth** (email and Google) and talks to the
BijakKidz API in `../bijakkidz-server` for everything else (quizzes, hearts, XP and coins, roles).
It is for **elementary school (Year 1-6)**, **middle school (Grade 7-9)** and **high school (Grade 10-12)**.

## Run

1. Start the API first (see `../bijakkidz-server/README.md`).
2. Then:

```bash
cp .env.example .env.local   # API address + Supabase URL and anon key
npm install
npm run dev                  # http://localhost:3000
```

Without the Supabase values the app shows a banner telling you to add them.

## Who can do what

| Role | Can do |
| ---- | ------ |
| Guest (not logged in) | play the official BijakKidz quizzes with 5 hearts; nothing is saved |
| Student (chosen in the welcome form) | also open teachers' quizzes, join by code, and keep hearts, XP and coins |
| Teacher | also create, edit and delete their own quizzes |
| Admin | also manage every quiz and change people's roles on the **People** page |

After signing up (email or Google), a welcome form pops up once: name, **Student or Teacher**, and a school level for students. It cannot be skipped, and it can't be redone, so ask an admin to change a role afterwards (People page). Nobody can choose Admin there.

## Game rules (decided by the server)

- 5 hearts. A wrong answer costs one; one comes back every 15 minutes. At 0 hearts you wait (a countdown is shown).
- XP 10 and coins 5 per correct answer, plus bonuses for finishing and for a perfect score. 100 XP per level.
- The scorecard at the end shows correct answers, accuracy, hearts lost and left, what you earned, and your new totals.
  Guests see what they would have earned, with a button to log in and keep it.

## Pages

| Route                      | Who            | What                                               |
| -------------------------- | -------------- | -------------------------------------------------- |
| `/`                        | everyone       | Home, shortcuts for each level and year            |
| `/subjects?level=&year=`   | everyone       | Subjects for a level and year; teachers' quizzes show a lock for guests |
| `/login`, `/signup`        | everyone       | Email or Google                                    |
| `/quiz/[id]`               | everyone for official quizzes, logged in for the rest | Play a quiz, then the scorecard |
| `/register`                | logged in      | Enter a teacher's quiz code                        |
| `/records`                 | logged in      | XP, coins, level, progress per subject, history    |
| `/submission`              | teacher, admin | List, copy code, edit, delete quizzes              |
| `/submission/new`          | teacher, admin | Create a quiz (pick level, subject, year); "+ Add question" for more |
| `/submission/[id]/results` | teacher, admin | Answer counts per question and the student ranking for that quiz |
| `/submission/[id]/edit`    | teacher, admin | Edit a quiz                                        |
| `/admin/users`             | admin          | People: change roles                               |

Hearts, coins, XP and level are shown in the top bar once you are logged in.

Code layout: `src/services/` holds every call to the API (`http.ts` adds the Supabase token), and
`src/lib/supabase.ts` is used only for login. Role checks in the pages only hide things; the API enforces them.
