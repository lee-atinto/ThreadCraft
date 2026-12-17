# ThreadCraft User-Testing Plan: Side-Specific Text

## Objective

Confirm that users can add distinct front and back text, place each independently, and understand that text remains on its intended garment side while the preview rotates.

## Participants and setup

- Recruit at least 5 people who have not used ThreadCraft before.
- Use a desktop browser with the ThreadCraft studio open and a clean design.
- Do not explain where the controls are before each task. Ask participants to think aloud.
- Record task completion, assistance needed, errors, and participant comments. Do not collect account credentials.

## Tasks and acceptance criteria

| ID | Ask the participant to… | Success criteria |
|---|---|---|
| UT-TEXT-01 | Add “HELLO” to the front and “SEE YOU” to the back of a T-shirt. | Both texts are entered independently, and the participant can see the front text on the front and back text on the back. |
| UT-TEXT-02 | Rotate the garment to inspect the front, back, and side. | Text never appears on the opposite side or edge-on view; the participant correctly identifies which text belongs to each side. |
| UT-TEXT-03 | Move the front text to the top and the back text to the bottom. | Each position control changes only its own side's text. |
| UT-TEXT-04 | Save the design, reopen it, and inspect both sides again. | Both texts and their positions are restored to the correct sides. |
| UT-GRAPHIC-01 | Move a selected graphic to the top, then change a text position. | The graphic's independent position remains unchanged by the text-position adjustment. |

## Pass threshold

At least 90% of participants complete UT-TEXT-01 and UT-TEXT-02 without assistance, and all completed save/reopen checks preserve the correct front/back text. Record any cases where text appears on the wrong side as a failed test.

## Results

Participant sessions have not yet been conducted. Record one row per participant after testing; do not treat developer smoke checks as participant results.

| Participant | UT-TEXT-01 | UT-TEXT-02 | UT-TEXT-03 | UT-TEXT-04 | UT-GRAPHIC-01 | Notes |
|---|---|---|---|---|---|---|
| Pending | Pending | Pending | Pending | Pending | Pending | |

## Developer verification

Record browser and automated checks separately from participant results. The implementation is expected to pass the same side-visibility, independent-position, and save/restore checks above.
