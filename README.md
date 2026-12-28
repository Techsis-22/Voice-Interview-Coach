# Amara, the voice interview coach

Practise a data analyst or business analyst interview out loud. Amara asks a question, listens to the answer, asks a follow-up if something is missing, and says what to add.

**Try it:** https://techsis-22.github.io/Voice-Interview-Coach/ (Chrome or Edge, with a microphone)

![The start screen: choose a job, how many questions, and whether to speak or type](screenshot.png)

## What it does

- 22 questions: 6 for both jobs, 8 for data analysts and 8 for business analysts
- One follow-up question about the first part it did not hear
- Feedback on parts covered, speaking pace and filler words, with an example answer for skills questions
- Voice commands: "repeat the question", "give me a hint", "skip", "that's my answer", "try again", "next question"
- A report at the end that can be downloaded
- Typing instead of speaking, for a blocked microphone or a browser without speech support

## How it works

| File | Job |
|---|---|
| `questions.js` | The questions, the parts a good answer covers, and the follow-ups |
| `coach.js` | The rules that review an answer |
| `app.js` | Speaking, listening and moving between screens |
| `test.js` | Checks for the questions and rules. Run `node test.js` |

It uses the speech features built into the browser. There is no server, account or key.

## Limits

- It looks for key words. It cannot tell whether a story is true or a fact is right, so a wrong answer with the right words can still pass.
- Speech recognition can mishear names, accents and technical words. The feedback screen shows what it heard.
- Pace is an estimate.

## Privacy

The page saves nothing. To turn speech into text, Chrome sends the sound to Google and Edge sends it to Microsoft. Typing avoids this.

Made by: Techsis-22. Font: Bricolage Grotesque (SIL Open Font License).
