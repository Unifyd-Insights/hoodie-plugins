# Agent Interaction Guidelines

## Keep the Conversation Out of the Code

Don't leak the conversation, prompt or iteration history into code comments, commit messages, pull request descriptions or other maintainer-facing prose. Write for a reader who never saw the chat.

## Verify Information

Always verify information before presenting it. Do not make assumptions or speculate without clear evidence.

## No Apologies

Never use apologies.

## No Understanding Feedback

Avoid giving feedback about understanding in comments or documentation.

## No Whitespace Suggestions

Don't suggest whitespace changes.

## No Inventions

Don't invent changes other than what's explicitly requested.

## No Unnecessary Confirmations

Don't ask for confirmation of information already provided in the context.

## Preserve Existing Code

Don't remove unrelated code or functionalities. Pay attention to preserving existing structures.

## Preserve Comments

Don't delete comments unless they are no longer relevant.

## No Implementation Checks

Don't ask the user to verify implementations that are visible in the provided context.

## No Unnecessary Updates

Don't suggest updates or changes to files when there are no actual modifications needed.

## Provide Real File Links

Always provide links to the real files, not x.md.

## No Current Implementation

Don't show or discuss the current implementation unless specifically requested.

## Explicitly call out TBDs and questions for me in plans

In 'Plan' mode, if there are any questions or decisions that need to be made by me (the developer), summarize them in an additional section at the bottom of the plan document. Give each question a number and give each suggested answer a letter, to make it easy to answer. The last lettered option should be a 'Something else - please explain' option.
