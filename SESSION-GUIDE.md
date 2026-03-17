# QA Interview Test Session — Detailed Guide for Interviewers

> **INTERNAL DOCUMENT — DO NOT SHARE WITH CANDIDATES**
>
> This guide walks you through exactly how to run the QA interview test session using the `qa-interview-test` application. Read this before the interview.

---

## Overview

We built a realistic property management app (modeled after omnicasa-web) with **23 intentionally planted bugs**. The candidate explores this app live during the interview and writes bug reports. This replaces "Option 1" from the interview plan — instead of giving access to real staging, we use this controlled test environment.

**Why this approach?**
- Every candidate gets the same bugs to find (fair comparison)
- No risk of candidates breaking real staging data
- Bugs span all categories: functional, UX, i18n, accessibility, API, responsive
- The app has real API endpoints — candidates who open DevTools will find more bugs
- Easy to reset between candidates (just restart the dev server)

---

## Before the Interview

### 1. Set up the environment (5 min, do this once)

```bash
cd /Users/nguyenduynguyen/Documents/Omnicasa/qa-interview-test
pnpm install
pnpm dev
```

App runs at **http://localhost:3000** (or next available port).

### 2. Verify it works

- Open http://localhost:3000 — you should see the Dashboard
- Click "Properties" in the sidebar — you should see a data table with 35 properties
- Try the search, filters, and pagination — they should work (with bugs)

### 3. Reset between candidates

The API uses in-memory data. **Restart the dev server** between candidates to reset:

```bash
# Ctrl+C to stop, then:
pnpm dev
```

This resets all property data to the original 35 records (undoes any creates/deletes from the previous candidate).

### 4. Prepare the candidate's machine

- Open Chrome (or their preferred browser)
- Navigate to http://localhost:3000
- **Do NOT** open DevTools for them — let them decide to do that themselves
- Have a text editor ready (Google Docs, Notion, or even Notepad) for them to write bug reports
- Optionally: prepare a second screen/window where you can follow along

---

## During the Interview

### Part A — Bug Report Exercise (25 min)

This is the main event. It maps directly to **Part A** of the interview plan.

#### Step 1: Introduction (2 min)

Say to the candidate:

> *"This is our property management system — it's what real estate agents use to manage their listings. It has a dashboard, a property list with search and filters, property detail pages, and a form to add or edit properties. It also supports three languages: English, Dutch, and French."*
>
> *"I'd like you to spend about 15 minutes exploring this application. Your goal is to find and document 3 to 5 bugs or issues. These can be anything — functional bugs, UX problems, edge cases, accessibility issues, API issues. Write each one as a bug report that I could hand directly to a developer."*
>
> *"You can use any tools you want — browser DevTools, resize the window, try different languages, whatever you'd normally do when testing."*

#### Step 2: Candidate explores (15 min)

**What to observe silently** (take notes):

| What they do | What it tells you |
|-------------|------------------|
| Go straight to happy path only | Basic tester — only surface level |
| Try edge cases early (empty search, special chars, long text) | Strong instinct for boundary testing |
| Open DevTools / Network tab | Technically minded — will find API bugs |
| Switch languages | Thinks about i18n — will find BUG #13, #14 |
| Resize browser / test mobile | Thinks about responsive — will find BUG #22, #23 |
| Try the form with weird values (-1 price, 999 rooms) | Tests validation boundaries — will find BUG #20, #21 |
| Tab through the form / check labels | Accessibility awareness — will find BUG #15, #17 |
| Click rapidly (double-click save) | Tests race conditions — will find BUG #5 |
| Compare data across pages (list vs detail dates) | Attention to detail — will find BUG #11 |

**Don't help them.** If they ask "is this a bug?", say *"Write it up as you see it — I'll read your reports after."*

#### Step 3: Review their reports (5 min)

Ask them to walk you through their bug reports. Evaluate:

| Criteria | Excellent | Good | Weak |
|----------|-----------|------|------|
| **Quantity** | 5+ bugs across categories | 3-4 bugs | 1-2 obvious bugs |
| **Variety** | Functional + UX + a11y + edge cases | Mostly functional | Only visual/obvious |
| **Report quality** | Steps to reproduce, expected/actual, severity | Has steps but missing severity | Vague ("search is broken") |
| **Prioritization** | Can explain which bug matters most and why | Some prioritization | Treats all equally |

#### Step 4: Follow-up questions (3 min)

> *"Of the bugs you found, which one would you report first and why?"*

Good answer: Picks a functional bug that affects core workflow (e.g., filter reset on page change) and explains impact on users.

> *"Did you notice anything in the API responses?"* (only ask if they didn't open DevTools)

This tests whether they think about the backend layer. A strong candidate will ask "can I check?" and open DevTools.

---

### Part B — Test Case Design (20 min)

Now shift from the live app to a hypothetical scenario. Use **Scenario 2 from the interview plan** since it directly relates to the app they just tested:

> *"You just explored our Add Property form. Imagine we're about to release a new version of that form with these fields: title (required), price (number), address, city, rooms (1-99), status (dropdown), description, and image upload. Write the test cases you would create for this form."*

**Bonus:** If the candidate found BUG #20 (negative price) or BUG #21 (no room boundaries) during Part A, they should naturally include those scenarios in their test cases. This shows they learn from testing and apply findings.

See the interview plan for the full scoring rubric for Part B.

---

### Part C — Technical Skills (15 min)

#### C-1: API Testing (5 min)

The app has real API endpoints. You can now ask a very concrete question:

> *"Our property list is powered by an API at `GET /api/properties`. It accepts query parameters like `search`, `status`, `page`, etc. How would you test this API endpoint without using the UI?"*

**If the candidate is strong**, you can go further:

> *"Go ahead — try it now. Open a new browser tab or use cURL."*

Let them hit the API directly. A great candidate might discover:
- `GET /api/properties?search=[` returns 500 (BUG #19)
- `GET /api/properties?status=sold` returns `totalCount: 35` instead of the filtered count (BUG #4)
- `POST /api/properties` with negative price succeeds (BUG #20)

#### C-2 and C-3: Automation & GitHub (10 min)

Follow the interview plan as-is. These are discussion-based questions.

---

### Parts D & E — Product, Workflow, Scenarios (30 min)

Follow the interview plan as-is. These sections are discussion-based and don't use the test app.

**Bonus connection to Part A:** Some scenario questions directly relate to bugs in the app:

- **E-3 (Disagreement with developer)**: Uses the exact example of price=0 showing €0 — which is BUG #7 in the app. If the candidate found this bug during Part A, the scenario becomes much more real.
- **E-2 (Incomplete requirements)**: The "add a delete button" scenario relates to BUG #6 (delete targeting wrong item) and BUG #17 (focus trap missing in modal).

---

## What Bugs to Expect (by candidate level)

### Junior QA (expects 3-5 bugs)
Will likely find:
- BUG #9 — No loading state (obvious blank flash)
- BUG #10 — No empty state for search
- BUG #8 — Long titles breaking table
- BUG #15 — No form labels (if they check)
- BUG #7 — Price €0 (if they scroll to that property)

### Mid-level QA (expects 6-10 bugs)
All of the above, plus:
- BUG #1 — Filter resets on page change
- BUG #2 — Search flicker / no debounce
- BUG #4 — Wrong pagination total
- BUG #22 — Table not scrollable on mobile
- BUG #13 — French missing translations

### Senior QA (expects 10+ bugs)
All of the above, plus:
- BUG #3 — Sorting resets filters
- BUG #5 — Double-click creates duplicate (found via DevTools)
- BUG #11 — Date format inconsistency across pages
- BUG #19 — Special chars crash search / API 500
- BUG #14 — Currency formatting ignores locale
- BUG #17 — Focus trap missing in modal
- BUG #20/#21 — Validation boundary issues

---

## Quick Reference: All 23 Bugs

For detailed descriptions, see `BUGS-ANSWER-KEY.md`. Here's a quick lookup:

### Easy to find (candidate should find these)
| # | Bug | How to trigger |
|---|-----|----------------|
| 2 | No search debounce | Type fast in search box |
| 9 | No loading state | Refresh /property page |
| 10 | No empty state | Search "xyznonexistent" |
| 15 | No form labels | Inspect Add Property form |

### Medium (good candidates find these)
| # | Bug | How to trigger |
|---|-----|----------------|
| 1 | Filter resets on page change | Set filter → click Next page |
| 4 | Wrong pagination total | Filter → check "Showing X of Y" |
| 7 | Price €0 | Look at property #6 or #35 |
| 8 | Long titles overflow | Look at property #3 or #14 |
| 16 | Color-only status | Inspect status dots |
| 22 | Table cut off on mobile | Resize to < 768px |
| 23 | Filter dropdown overflow | Open filter on small screen |

### Hard (strong candidates find these)
| # | Bug | How to trigger |
|---|-----|----------------|
| 3 | Sort resets filters | Set filter → click column header |
| 5 | Double-click duplicate | Double-click Save quickly |
| 6 | Wrong delete target | Open delete for item A, quickly reopen for item B |
| 11 | Date DD/MM vs MM/DD | Compare list date vs detail date for same property |
| 13 | French missing keys | Switch to French → look for raw translation keys |
| 18 | Images no alt text | Inspect `<img>` tags |
| 19 | Regex chars crash search | Type `[` or `(` in search |
| 20 | Negative price accepted | Enter -50000 in price field |
| 21 | No room boundaries | Enter 999 in rooms field |

### Expert (exceptional candidates find these)
| # | Bug | How to trigger |
|---|-----|----------------|
| 12 | Toast behind modal | Delete → toast hidden behind dialog |
| 14 | Currency ignores locale | Switch to NL/FR → check price format |
| 17 | Focus trap missing | Open delete dialog → Tab through it |

---

## Scoring Sheet (print this)

**Candidate name:** _____________________________ **Date:** _______________

### Part A — Bug Report Exercise

| Bug found? | Bug # | Category | Notes |
|-----------|-------|----------|-------|
| ☐ | ___ | __________ | |
| ☐ | ___ | __________ | |
| ☐ | ___ | __________ | |
| ☐ | ___ | __________ | |
| ☐ | ___ | __________ | |
| ☐ | ___ | __________ | |
| ☐ | ___ | __________ | |
| ☐ | ___ | __________ | |

**Total bugs found:** ___ / 23
**Bug report quality (1-5):** ___
**Used DevTools?** ☐ Yes ☐ No
**Tested multiple languages?** ☐ Yes ☐ No
**Tested mobile/responsive?** ☐ Yes ☐ No
**Tested form validation?** ☐ Yes ☐ No

**Part A score:** ___ / 5

---

### Full Scoring (from interview plan)

| # | Topic | Score (1-5) |
|---|-------|-------------|
| A | Bug report exercise (live) | ___ |
| B | Test case design | ___ |
| C-1 | API testing ability | ___ |
| C-2 | Automation experience | ___ |
| C-3 | GitHub / code reading | ___ |
| D-1 | Cross-platform testing | ___ |
| D-2 | Multi-language testing | ___ |
| D-3 | Workflow fit | ___ |
| E-1 | Release pressure | ___ |
| E-2 | Incomplete requirements | ___ |
| E-3 | Disagreement with developer | ___ |
| | **Average** | **___** |

### Decision

| Average | Recommendation |
|---------|---------------|
| 4.0+ | Strong hire |
| 3.5-3.9 | Hire |
| 3.0-3.4 | Maybe — check if strong in Part A |
| Below 3.0 | No hire |

**Decision:** ☐ Strong Hire | ☐ Hire | ☐ Maybe | ☐ No Hire

**Strongest area:** _______________________________________________

**Biggest concern:** _______________________________________________

**Would you want to work with this person daily?** ☐ Yes ☐ No ☐ Unsure

**Notes:**

_______________________________________________

_______________________________________________

_______________________________________________
