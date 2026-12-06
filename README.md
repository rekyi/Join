# Join

Join is a Kanban project management tool. Teams create tasks, assign them to contacts and move them across a board from "To do" to "Done". All users, including guests, share one board, one task list and one contact book.

Join is a group project in the web development course at the Developer Akademie. It is built in sprints, and the mentors review each sprint in this public repository.

## Features

| Page            | Route             | Description                                                                                    | Status  |
| --------------- | ----------------- | ---------------------------------------------------------------------------------------------- | ------- |
| Log in          | `/`               | Log in with email and password, or as a guest                                                  | planned |
| Sign up         | `/sign-up`        | Create an account, only after accepting the privacy policy                                     | planned |
| Summary         | `/summary`        | Key metrics: tasks per status, urgent tasks, next deadline, greeting by time of day            | planned |
| Add Task        | `/add-task`       | Title, description, due date, priority, assigned contacts, category and subtasks               | planned |
| Board           | `/board`          | Columns "To do", "In progress", "Await feedback" and "Done", search, drag and drop, task details | planned |
| Contacts        | `/contacts`       | Alphabetical contact list; add, edit and delete contacts                                       | in progress |
| Help            | `/help`           | Short guide to using Join                                                                      | in progress |
| Legal Notice    | `/legal-notice`   | Legal notice                                                                                   | in progress |
| Privacy Policy  | `/privacy-policy` | Privacy policy                                                                                 | in progress |

The layout includes a header, a sidebar on desktop and a bottom navigation on mobile. On phones in landscape mode, an overlay asks the user to rotate the device.

## Design

The UI follows the Figma file "Join Version 1" provided by the Developer Akademie:

- Desktop frames at 1440 × 1024 px, mobile frames at 428 × 926 px
- Every page works from 320 px upwards, without horizontal scrolling
- Above 1440 px, header and sidebar stretch to the full width while the content stays left-aligned at a maximum width of 1440 px
- On mobile, the board columns stack vertically, and a "Move to" menu replaces drag and drop

## Tech stack

- [Angular 22](https://angular.dev/): standalone components, signals, Reactive Forms, lazy-loaded routes
- TypeScript, SCSS
- [Supabase](https://supabase.com/): Postgres database and authentication via `@supabase/supabase-js`
- [Vitest](https://vitest.dev/) for unit tests, [Prettier](https://prettier.io/) for formatting

## Getting started

Requirements: [Node.js](https://nodejs.org/) and npm.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Copy `src/environments/environment.example.ts` to `src/environments/environment.ts` and enter your Supabase project URL and publishable key. `environment.ts` is excluded from Git. Never use the `service_role` key in the frontend.

3. Start the development server:

   ```bash
   npm start
   ```

   The app opens at `http://localhost:4200/`.

### Supabase

Join expects a `contacts` table with the columns `id`, `name`, `email`, `phone` and `color`. Row Level Security is enabled on every table, and the policies allow all users to read and write all rows, because everyone shares the same data.

## Scripts

| Command         | Description                               |
| --------------- | ----------------------------------------- |
| `npm start`     | Start the development server              |
| `npm run build` | Create a production build in `dist/join/` |
| `npm run watch` | Rebuild on every change                   |
| `npm test`      | Run the unit tests with Vitest            |

## Deployment

1. Run `npm run build`.
2. Upload the contents of `dist/join/browser/` directly into the server root, not inside a wrapping folder.
3. Configure the server to serve `index.html` for every route, for example with an `.htaccess` file on Apache. Otherwise a page reload on `/board` returns a 404.

## Project structure

```
src/
├── app/
│   ├── layout/      # header, navbar, footer, landscape blocker
│   ├── core/        # services: Supabase client, contacts, toast
│   ├── shared/      # reusable components and models
│   └── pages/       # one folder per route
├── environments/    # environment.example.ts (environment.ts is gitignored)
└── styles/          # reset, fonts, variables, mixins
public/              # fonts, icons, images, favicon
```

Pages are lazy-loaded. Components used on only one page live next to it; components used in several places go into `shared/`.

## Contributing

- Formatting follows `.prettierrc` and `.editorconfig` (2 spaces, single quotes, print width 100).
- Every change goes on its own branch (`feature/…`, `fix/…`, `refactor/…`) and into `main` through a pull request.
- Commit messages are in English, lowercase, in the imperative mood, for example `add contact list grouping`.

## Team

- [rekyi](https://github.com/rekyi)
- [onuronanmis](https://github.com/onuronanmis)
- [neelimabhupati](https://github.com/neelimabhupati)
