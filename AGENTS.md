<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project decisions

- Public dashboard previews contain no private data or privileged actions; operational mentor and institute tools remain authenticated and permission-scoped.

- Keep feed content behind typed local data modules until backend APIs are connected, so UI work stays decoupled from persistence.
- Keep mood check-ins behind a typed local data module until persistence is connected, so the monthly overview never invents user history.
