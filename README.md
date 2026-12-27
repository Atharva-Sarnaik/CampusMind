# CampusMind · a local curriculum desk

Ask questions about [Anna University's B.Tech AI and Data Science syllabus](https://cac.annauniv.edu/aidetails/afug_2021_fu/Revised/IandC/B.Tech.AIDS--.pdf) for non-autonomous affiliated colleges, Regulations 2021. Select a citation to open the original page alongside the answer. Printed numbers restart inside the document, so links use PDF positions. Highlights use text and row matches and may include surrounding material. Refusals hide irrelevant matches.

## Two-minute tour

1. Choose **Compare degree options**, then **Page 19**. The app formats a comparison when the enrollment passage contains the required programme, credit and vertical rules.
2. Choose **New chat** and **Internship duration**. Ask “When is the report due?” The previous question supplies the course code. Follow-ups support the previous course codes or degree topic only. Each model call uses a fresh context.
3. Select **On device** to review privacy. Chat history exists in this tab until cleared or reloaded. All scripts, icons, fonts and PDF rendering assets are served locally. Use a recent Chromium browser.
4. Open **Evaluation** and search for a question. The dashboard uses saved development runs and their fixed review decisions. It does not score live chats. Use a separate copy to run new benchmarks.

Run `node smoke.mjs` with the server running to test streamed replies, follow-ups, comparison, refusals and local assets. The live layer in workspace.mjs adds question resolution and comparison formatting after the benchmark snapshots were collected.

## Current assistant

The primary experiment below isolates retrieval. A subsequent version adds direct extraction for course codes, credit comparisons, institution details and deadlines. Responses distinguish direct PDF lookups, rule-based comparisons and Qwen generations.

On the same 25 development questions, the [follow-up run](hybrid.json) had 25 complete answers or appropriate refusals, 7 direct lookups and 18 Qwen responses. Mean warm time was 0.213 seconds and peak process memory was 2,137 MiB. No unsupported factual claims were observed. These are regression checks after tuning. Do not interpret the result as expected accuracy on unfamiliar questions.

An [additional set](initial-probes.json) exposed four incomplete answers in ten queries. The assistant missed a title, a semester total and a minor rule, and gave the operands without subtracting them. The [retest](probes.json) supplies the missing evidence and arithmetic after further development. The minor answer quotes a rule without explicitly saying yes or no. Other phrasing and complex tables can still fail. Run `node probe.mjs` with the server running to refresh probes.json. Run `node evaluate.mjs hybrid` in a separate copy to repeat the follow-up benchmark. The saved review applies only to the recorded responses.

## Run in Windows

Install **Node.js 24 LTS x64** with npm. Use a current Windows 11 machine with curl, 16 GB RAM recommended and about 5 GB of free space. Extract the ZIP first. Double-click **Start.cmd** and wait for **Open http://127.0.0.1:4173**. Open that address in a browser. Leave the terminal open and use Ctrl+C to stop.

For manual installation on Windows, macOS or Linux with a supported prebuilt llama.cpp binary, run these commands from the project directory (PowerShell can use npm.cmd).

```
npm ci --no-audit --no-fund
npm run setup
npm start
```

Allow up to ten minutes on a fast connection with Node installed. First use downloads native dependencies, the 1.12 GB [Qwen2.5-1.5B-Instruct Q4_K_M model](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) and a 7.35 MB PDF. Internet speed and GPU initialization affect setup. The model transfer here took about eight minutes including a dropped connection. A clean install on another laptop has not been timed. Rerun setup to resume an interrupted .part download. A checksum failure means the downloaded file differs from the tested release. Verify its origin before replacing the affected file. If GPU initialization fails, set `$env:CPU='1'` in PowerShell and run `node server.mjs`. Only the Vulkan path was benchmarked.

After setup, disconnect from the network and start normally. Runtime binds to loopback. No cloud model, API key, telemetry in app code or stored chat history. The app is a single-user prototype. Keep sensitive records out of the demo.

## Try it

- How many weeks does the AD3512 summer internship last? → Four weeks, PDF p. 104.
- If I undergo internship in Semester VII, when will the Semester VII courses be offered? → Semester VIII, p. 8.
- What is the hostel rent in rupees for first-year students in 2026? → Expect a refusal. Retrieved pages on refusals are search candidates only.

## How it works

PDF.js extracts text locally. MiniSearch ranks overlapping passages of up to 200 whitespace-separated words with a 145-word stride. The structured retriever boosts adjacent terms and course codes, parses numeric schedule rows and summary totals, and selects matching records or a relevant section. It falls back to a top passage. Row labels and spacing are normalized. Open the original before relying on a rule. The local model reads the selected text with temperature 0 and a 125-token limit. There is no answer key in the runtime.

## Evaluation

[Question-level comparison](evaluation.csv) · [Original outputs](baseline.json) · [Structured outputs](structured.json) · [University methodology](Campuses.md)

| Metric | Passage search | Structured search |
|---|---:|---:|
| Correct | 14/25 (56%) | 20/25 (80%) |
| Easy | 7/10 | 8/10 |
| Hard | 2/10 | 7/10 |
| Correctly declined | 5/5 | 5/5 |
| Unsupported factual claims, by response | 3/25 (12%) | 0/25 (0%) |
| Mean warm request | 0.438 s | 0.270 s |
| Peak process working set | 1,533 MiB | 1,862 MiB |

The changed variable was **retrieval strategy**. Baseline sends three ranked passages and cover metadata. Structured retrieval uses focused records or sections instead. Same document, questions, generation prompt, model and hardware. An exploratory phrase-only variant was tried during development. The final strategy was tuned after inspecting failures on these questions. These are development results, not independent test accuracy. Zero observed unsupported claims does not guarantee future reliability.

Recorded on Windows, Node 24.11, 16 GB RAM, RTX 4050 Laptop 6 GB, Vulkan. One warm-up before measurement. Timing covers retrieval and generation, excluding load, warm-up, HTTP and display. Peak RSS from Node includes startup and native allocations but excludes dedicated VRAM. Reported runs used separate process peaks. Timing and memory vary by machine.

Review was AI-assisted against the PDF and reference answers. Score 1 for a correct, complete answer or an appropriate refusal on an absent question, else 0. A partial response loses credit. An unsupported assertion counts as fabrication. An unwarranted refusal loses accuracy without adding a fabrication. An equivalent supporting page is allowed.

## Three failures from structured retrieval and how the follow-up addresses them

1. **Q11, reporting deadline.** The right passage reached the model, but it declined to answer. Locate deadline sentences directly and present the exact text for verification. The report is due within ten days of the next semester starting.
2. **Q15, internship comparison.** Both course rows were available. The model still refused to compare two and ten credits. Render side-by-side evidence for multi-code queries before generating prose.
3. **Q17, incomplete identification.** CCS367 was correct, but the model repeated it in place of Storage Technologies. Validate that a request for both code and name returns both fields.

Q1 and Q9 also produced false refusals. Next test on unseen paraphrases written by students and independently graded by faculty.

## Reproduce

Run `npm test` after setup to check the saved evidence and schedule parser. Run `npm run score` to regenerate the evaluation CSV from reviewed outputs. To repeat inference, work in a copy since the commands overwrite raw JSON. Run `node evaluate.mjs baseline` then `node evaluate.mjs structured` in separate processes. Changed answers or evidence invalidate the review fingerprint. Review each response, update the decisions in score.mjs and only then update review.sha256. The script does not grade new text automatically.

University scoring is independent of inference. See [the scored shortlist](universities.csv). The model and syllabus remain with their respective publishers and are downloaded directly. OpenAI Codex assisted with implementation, research, question drafting, evaluation and documentation.
