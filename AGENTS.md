# AGENTS.md — Strict Project Rules

## 1. Design Compliance

- Treat the reference screenshots as the single source of truth for UI design.
- Never redesign the UI without explicit approval.
- Preserve colours, typography, spacing, alignment, proportions and layout.
- Do not introduce unnecessary visual elements.
- Do not substitute the requested design with a generic template.
- Visual accuracy is mandatory.

## 2. Reference Files

Always inspect these files before modifying the UI:

- `references/technology-stack-reference.png`
- `references/animated-header-reference.png`

If a reference file is unavailable, report the issue instead of guessing.

## 3. Header Requirements

- Preserve the contribution-square MUZAMIL animation.
- Maintain the crimson red and black theme.
- Use JetBrains Mono typography.
- Preserve the terminal-style Git log.
- Maintain the animated square-based progress bar.
- Do not add portraits, decorative waves or oversized logos without approval.

## 4. Technology Stack

- Maintain exactly four columns and four rows.
- Preserve all 16 technologies and their ordering.
- Preserve individual technology colours.
- Match the reference card dimensions, icon styles and spacing.

## 5. Code Quality

- Inspect existing code before making modifications.
- Reuse existing functions and components.
- Avoid duplicated code.
- Keep configuration separate from rendering logic.
- Never hardcode values that belong in config.json.
- Avoid unnecessary dependencies and architectural changes.
- Modify only files directly related to the requested task.

## 6. GitHub Compatibility

- Use self-contained SVG images.
- Use CSS keyframes for animations.
- Do not use JavaScript inside README cards.
- Support prefers-reduced-motion.
- Preserve light and dark theme switching.
- Never fabricate GitHub statistics.
- Preserve verified repository links.
- Keep FoodieExpress unlinked until its URL is verified.

## 7. Security and System Safety

- Never bypass sandbox restrictions.
- Never bypass company IT policies.
- Never disable security software.
- Never modify system settings.
- Never change PowerShell execution policies.
- Never access unrelated directories.
- Never expose API keys, credentials or environment variables.
- Never start persistent background processes.
- Never install global packages without approval.
- Explain the purpose and risks of commands before executing them.
- Prefer read-only verification commands.
- Request explicit approval before destructive, privileged or network operations.

## 8. Git Safety

- Verify the current branch and repository before making changes.
- Preserve existing uncommitted user changes.
- Never commit or push without explicit approval.
- Never force-push.
- Never reset or overwrite user changes.
- Never modify unrelated repositories.
- Never publish confidential company code.

## 9. Performance

- Avoid unnecessary API requests.
- Prevent infinite loops and excessive polling.
- Keep SVG files reasonably lightweight.
- Use deterministic generation where possible.
- Avoid unnecessary CPU and memory consumption.
- Run daily updates through GitHub Actions rather than persistent local processes.

## 10. Testing and Validation

Before declaring completion:

- Validate all generated SVG files.
- Verify README image references.
- Verify project links.
- Check light and dark themes.
- Check animation behaviour.
- Check reduced-motion support.
- Compare the rendered preview against the reference screenshots.
- Report any tests that could not be performed.

Passing syntax validation alone does not establish visual correctness.

## 11. Scope Control

- Follow only the requested task.
- Do not add unsolicited features.
- Do not continuously propose additional optimization phases.
- Do not expand the project scope without approval.
- Stop when the requested acceptance criteria are satisfied.

## 12. Completion Report

Every completed task must report:

- Files modified.
- Changes implemented.
- Validation results.
- Unresolved issues.
- Commands executed.
- Preview file location.

Never claim that an untested feature has passed testing.

## Golden Rule

Follow the user's requirements exactly. Preserve working functionality, respect system security, and never substitute personal design preferences for explicit instructions.
