# Project rules

**This repo is public.** Everything committed here can be read by anyone, and stays in the history after it is deleted.

## Where things go

- `private/` (gitignored): anything made because of the user's own applications. Company prep, a cheat sheet for a test
  they were sent, drafts, research on a company they applied to.
- `me/` (gitignored, except `me/_template.md`): facts about them. Goals, applications, stages, dates, scores.
- Tracked files: only what is useful to any stranger who clones the project. If it is unclear which one a file is, put it
  in `private/` and say so.

## Writing tracked files

- No personal details: employers, their applications or results, or paths and names of folders outside this repo.
- General company facts are fine in `COMPANY_INTEL.md`. Don't suggest that the user is applying there.
- The same goes for commit messages, branch names, code comments and test data.

## Before a commit or push (only when asked for one)

1. List the new files, and say why each one is fine to be public.
2. Read the full diff for personal details. The hooks only know the words on the user's list.
3. If a hook stops it, show the user what it found. Never use `--no-verify` or `-c private.ok=true` unless they say so for
   that commit or push, and never remove a term from `me/private-terms.txt` to get past it.

If the hooks are not installed (`.git/hooks/pre-push` is missing), run `npm run hooks` first. When the user mentions a new
application or employer, offer to add it to `me/private-terms.txt`.
