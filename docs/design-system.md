# Design system

IncidentDesk is opened when something is broken, so the first thing a page shows is how bad it is. The coloured band at the top takes the colour of the worst active incident, of the incident on the page, or of the severity chosen in the form. It turns green when nothing is active or an incident is resolved.

Everything is in `client/src/styles.css`: tokens first, then one block per component.

## Rules

1. **Colour means state.** The five tones are used for severity and "all clear" only. Links and errors have their own colours. Everything else is black, white or grey.
2. **Never colour alone.** Every tone comes with its text, such as "SEV1".
3. **Active is loud, resolved is quiet.** Resolved incidents get an outlined badge.
4. **Use tokens.** Components take colours, text sizes and spacing from the variables in `:root`.

## Tokens

| Group | Tokens |
| --- | --- |
| Surfaces and text | `--ground`, `--surface`, `--ink`, `--ink-muted`, `--line`, `--control`, `--link`, `--error`, `--header`, `--on-header` |
| Tones | `--sev1` to `--sev4`, `--clear`, `--neutral`, each with a readable text colour |
| Type (Archivo) | `--text-tiny`, `--text-small`, `--text-body`, `--text-large`, `--text-figure`, `--text-title` |
| Space | `--space-1` to `--space-7`: 4, 8, 12, 16, 24, 40 and 64px |

A class such as `tone--sev1` sets `--tone` and `--on-tone`. Components read those two variables, so a new tone needs no component changes. Dark mode only gives the tokens other values.

## Components

| Component | Use it for | Variants and states |
| --- | --- | --- |
| `Band` | The top of every page | One per tone |
| `SeverityBadge` | Severity in lists | Tone, or quiet when resolved |
| `StatusBadge` | Status in lists | The circle fills up from open to resolved |
| `.button` | Actions and links that act like them | Primary, default, disabled. Takes the band's colours inside a band |
| `Field` | Any labelled input | Default, focus, error with its message |
| `SeverityPicker` | Choosing a severity | Four radio buttons, the chosen one filled with its tone |
| `IncidentBoard` | Active incidents by status | Worst first. Empty column, "View all" when a column is cut |
| `IncidentTable` | Lists of incidents | Rows become blocks below 860px |
| `WorkflowSteps` | Where an incident is | Reached steps are solid, later ones dashed |
| `BarList` | Comparing counts | With a tone, or in the text colour |
| `ErrorMessage`, `Loading` | Failed and pending requests | Error with an optional retry button |

## Accessibility

- Text and controls meet WCAG 2.1 AA contrast in both themes (checked with axe-core).
- Everything works with a keyboard, and focus is always visible.
- Animation stops when the system asks for reduced motion.
- State stays visible in Windows high contrast mode (checked with Chrome's emulation).
