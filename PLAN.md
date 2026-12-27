# Villa portfolio review

Branch `review/villa-access-and-evidence` started at `5e4a518`. With approval, main advanced to `274525e` and then to the separately approved phone fix `d7ac899`. Pages runs 52039562828 and 52040365862 succeeded. Page references are the printed footer numbers on the nine supplied pages.

## Follow-up audit on audit/continuous-scroll

The original ticket notes and walkthroughs below are the pre-publication record. The checks here supersede their release, navigation, phone and playback conclusions. This branch starts at `d7ac899` and is awaiting review. No audit deployment.

| Status | Page and scope | Verified behavior, change and acceptance |
| --- | --- | --- |
| Done | 03, 13 · startup and history | Early translation could abort startup. Back could leave a stale dialog or locale. Recheck rapid Contact and language actions during loading, Back and Forward across languages and Back inside a case. The current DOM and history entry control navigation in index.html and navigation.js. |
| Done | 03, 13 · chapter index | Tall screens and later roles could highlight the next chapter. Keep the requested chapter until scrolling resumes. All 432 open, reload and Back outcomes pass in Chromium. |
| Done | 10 · pool gate | An interrupted native seek at 496 could open the dive. Require 497 in index.html. In both languages and directions the largest single-pixel target step is one. Check 641 modeled spans, interrupted seeks, fast reversals and playback to 623. |
| Done | 06, 07, 12–14 · projects and rotation | Rechecked all seven evidence links, localized cases, full list, motion, keyboard, doubled text and both languages. The approved phone return preserved the selection but rotation could hide its action. projects.js now relocates the selected card or action on resize. Repeat portrait to landscape and back from a link and an open case at all five phone widths. |
| Done | 10, 12, 14 · scroll scheduling | Large gaps appeared between drawn samples. index.html and film-frames.js now pace updates from the displayed frame and reuse nearby decoded frames. All 300 tour targets reached on each of five supported tiers. With suitable decoding support, UHD motion can use the aligned 1080p tour range before the native image returns at rest. The automatic source, art and dive stay intact. |
| Blocked | 12, 14 · uninterrupted delivery | Even with smaller steps, fast input can still skip source frames or trail scrolling. Confirm the tradeoff on physical devices and an HEVC-capable browser before release. The test environment cannot prove display cadence, real tab suspension, six LinkedIn destinations or visitor behavior. |
| Skipped | 01–03, 07, 12–14 · exclusions | The original exclusions below still apply. The bell curve stays in place. No new analytics, controls, end screen or content changes. |

## Study and baseline

- **Done · 01–03, 06–07, 10, 12–14.** Reviewed the text and images, the 20 link annotations (16 destinations), all seven pinned evidence files and the five WAI references. Inspected the 199-file tree, verified its Git tree ID and checked media inventories, chunk manifests and MP4 metadata.
- **Done · 02, 10, 12.** Compared `82199fc` with HEAD. Three commits changed index.html and added film-frames.js. HEAD eases to the hold, adds the countdown and nearby-frame worker, revises quality selection, and already has 280 ms / 8 px entrances and a 260 ms replay. Preserve these newer behaviors within scope.
- **Done · 02, 10, 14.** Local Chromium walkthroughs in both languages through the dive and replay. Heights below are CSS pixels in document order, excluding header, gaps and footer. Fonts, scrollbar and browser layout can change the absolute positions relative to the PDF.

| Baseline | About | Capabilities | Work | Leadership | Projects | Skills | Contact |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1363 EN | 847 | 694 | 1148 | 1229 | 2034 | 1249 | 718 |
| 1363 FR | 847 | 694 | 1245 | 1349 | 2034 | 1249 | 718 |
| 390 EN | 738 | 1294 | 1646 | 1904 | 819 | 1745 | 636 |
| 390 FR | 736 | 1308 | 1677 | 1957 | 844 | 1753 | 636 |

## Implementation order

Each ticket has one commit. Tests run before the next ticket begins.

### P0 · 01 — Stable destinations (03, 13)
**Done.** index.html cleared incoming hashes on load and lock, showed five labels and assigned Capabilities to About. content.js led with graduation. Update these files, navigation.js and tour.css for the proposed bilingual introduction, seven chapters, visible wide Contact and stable project identifiers. Keep the bell curve and the original four links. Pass when direct visits, reload and Back work in both languages for Work, Projects and individual cards, including legacy example and role fragments. Verify active state at every stop. Passed the EN/FR 390 and 1363 px link matrix, reloads, Back and all seven active chapters.

### P0 · 02 — Pool continuity (10, 13)
**Done.** update() chooses the interval from measured coordinates. buildTrack() constructs cubic distance curves. frameAt() maps scroll position to a discrete target. At 82199fc an early override jumped from frame 486 to 497 at 7250/7251 in the supplied model and 7285/7286 locally. HEAD already targets the actual hold boundary. Add tests/pool.cjs for the existing production functions. Pass when all 431 positions and 641 span variants are continuous in both directions, fast reversals and interrupted seeks converge, and only settled native frame 497 enables the ending. Passed the model and local Chromium readiness, interruption and reverse checks at 390 and 1363 px. No second curve change needed.

### P0 · 03 — Project evidence and cases (06, 07, 13)
**Done.** Project titles were in cover art and accessible labels. Whole-card GitHub anchors, index-based translations and repeated claims in Capabilities made it easy to misattribute results. Update content.js and index.html. Add bilingual HTML titles, scoped results, a wide client case and chatbot-first grid, sibling case and GitHub controls, a native dialog with problem, decision, evidence and pinned source, and focus return. Pass when all seven sources match the displayed claim, actions are independent, old links still lead to the correct case and closing restores the opener. No changes to employment cards. Passed the bilingual seven-case checks, separate controls, focus restoration, aligned row baselines and source comparisons. Updated the shared claim summaries in Capabilities and the project renderer in projects.js and tour.css.

### P1 · 04 — Phone layout (06, 12, 13)
**Done.** The narrow gallery used pixel offsets, generic arrows and a numeric live output. Update index.html for slug restoration, named pager, centered native snap and overflow-safe controls. Pass at 320 px and 200% text, short and tall viewports, rotation during a case, language changes, swipe, keyboard and one announcement after settling. Preserve contact artwork, destinations and control order. Passed the EN/FR layout matrix, 200% text simulation, Chromium touch swipe, arrow keys, a single live-region update, and portrait–landscape case and language restoration. Shared code lives in projects.js, navigation.js and tour.css.

### P1 · 05 — Reading and motion (03, 12, 13)
**Done.** The 640 ms arrival affected the whole header and introduction, reduced motion still scrubbed the film and the fixed header could hide focus. Update index.html for a name-only 260 ms fade, interruptible 3.6 s cue, immediate jumps, short entrances, 150 ms / 2 px hover, 80 ms press, fixed keyboard focus and a still reduced-motion camera. Pass when destinations are immediately actionable, focus stays in view in both directions, and ordinary scrolling and the unbroken dive remain usable. Passed the 54 px desktop cue and interruption, measured CSS timings, 300 Tab and Shift+Tab steps across EN/FR at 320 and 1363 px, immediate case opens with one seek, reduced-motion changes and real pool readiness. Updated tour.css and navigation.js alongside the player.

### P1 · 06 — Plain list (06, 13)
**Done.** No direct list was available. Add a plain “All 7 projects” list and French equivalent in projects.js and tour.css. Pass when a phone user can select any case without swiping or scrolling back to the card, including after rotation and language changes. All seven cases opened and restored focus from the list at 320, 390 and 640 px in both languages, including rotation and language changes.

## Verification and scope

- **Done · 14.** Automated checks below cover both languages, the full tours, matched Leadership frames, layout, interaction, reduced motion and media conditions. No instrumented tracking was added.
- **Done · 14, tasks.** In both languages, navigated to the completed FPT Software entry, opened the chatbot result and verified the judge counts, then followed Contact and checked the email destination against About. No messages were sent. These checks verify the paths and displayed facts only.
- **Done · 14, layout.** Local Chromium at 320×568, 375×667, 390×844, 430×932, 640×800, 760×1024, 1024×768 and 1363×936. Verified normal and doubled text using computed font sizes on text-bearing elements. Checked a touch swipe, key repeat, horizontal arrows, rotation while a dialog was open and switching languages after closing. With the list added, 304 forward and reverse keyboard steps passed at 320 and 1363 px across EN and FR.
- **Done · 14, player.** A 1.44 Mbps, 140 ms simulated cellular connection selected 360p. With MP4 requests blocked, choosing the static fallback preserved the chosen case and email. Delaying a frame worker reply by 1.05 s exercised the native fallback at 1080p. The 5.2 s hidden-tab check simulated document visibility because headless freezing alone did not emit a visibility change. Repeated keydown, pool reversal, interruption, the dive and Replay passed locally. Kept the original automatic quality ladder.
- **Done · 13–14, Leadership.** Matched section entry, section top, frame 320 and frame 341 at both tour sizes and in both languages. All 16 pairs had equal video pixel hashes, settled camera bounds and native frame indices. Heading, card order, artwork paths, URLs, section heights and relative card rectangles matched. The new header and fractional text placement make full screenshots different. The largest change in the fractional section origin was 0.328125 CSS px. The neighboring section heights can move the first scroll pixel assigned to a frame.
- **Skipped · 14, measurement.** No events, visitor counts, analytics, email delivery claims, manual quality menu or separate master playback mode. Permission would be needed for tracking.
- **Skipped · 01–03, 07, 13–14.** Per scope, keep the bell curve in place. No fictional search demo, work redesign, skill shortcuts, Contact rewrite, explicit quality selector or analytics.
- **Skipped · 12–13.** P1 · 07, P2 · 08 and the secret ending and replay redesign rows are excluded. Keep the current controls and flow.
- **Blocked · 14.** Physical iOS, Android, tablet and cross-browser checks and observed first-time visitor tasks require actual hardware and participants. Automated task checks are separate from visitor outcomes.


## Final walkthroughs

Heights are in CSS pixels. Frame numbers in the last column are settled requests in the same section order, starting after the cue. The pool was also checked separately at 497.

| View | About | Capabilities | Work | Leadership | Projects | Skills | Contact | Frames |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1363 EN | 847 | 716 | 1148 | 1229 | 1854 | 1249 | 718 | 206, 246, 274, 314, 361, 440, 497 |
| 1363 FR | 847 | 726 | 1245 | 1349 | 1878 | 1249 | 718 | 206, 246, 273, 312, 360, 440, 497 |
| 390 EN | 738 | 1315 | 1646 | 1904 | 913 | 1745 | 636 | 207, 237, 267, 305, 374, 437, 497 |
| 390 FR | 736 | 1344 | 1677 | 1957 | 914 | 1753 | 636 | 207, 237, 267, 305, 374, 437, 497 |

Run `node tests/pool.cjs` to repeat the model test. The companion review archive contains the browser captures, measurement records and comparison checks. Project evidence links are pinned in content.js. These are documented evaluations, with no independent retraining or clinical or security validation.
