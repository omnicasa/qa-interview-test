# QA Interview — Email to Candidate

> Copy-paste the email below and fill in the `{{placeholders}}`.

---

**Subject:** QA Engineer Technical Test — Omnicasa

---

Hi {{candidate_name}},

Thank you for your interest in the QA Engineer position at Omnicasa. As part of the interview process, we'd like you to complete a hands-on testing exercise.

## The Test

You'll be testing a **property management web application** — a simplified version of our real product that real estate agents use daily to manage listings across Belgium.

**Application URL:** {{url}}

The application includes:
- **Dashboard** — overview with property statistics
- **Property List** (`/property`) — data table with search, filters, sorting, and pagination
- **Property Detail** (`/property/[id]`) — detailed view of a single property
- **Add / Edit Property** (`/property/new`, `/property/edit/[id]`) — form to create or modify a property
- **Multi-language support** — English, Dutch, and French (switch via the globe icon in the header)

The application also has a REST API that powers the frontend:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/properties` | List, search, filter, sort, paginate properties |
| `GET` | `/api/properties/:id` | Get a single property |
| `POST` | `/api/properties` | Create a new property |
| `PATCH` | `/api/properties/:id` | Update a property |
| `DELETE` | `/api/properties/:id` | Delete a property |

The `GET /api/properties` endpoint accepts the following query parameters: `search`, `status`, `propertyType`, `purpose`, `priceMin`, `priceMax`, `sortBy`, `sortDirection`, `page`, `pageSize`.

## What We Ask You to Do

**Time:** Please spend approximately **45–60 minutes** on this exercise.

### Part 1 — Bug Report Exercise

Explore the application as a QA engineer would. Test the features, try edge cases, check different scenarios. Then write **5–10 bug reports** for any issues you find — these can be functional bugs, UX problems, accessibility issues, API inconsistencies, responsive/layout problems, or anything else you consider worth reporting.

**For each bug, please include:**
- **Title** — short, descriptive summary
- **Severity** — Critical / High / Medium / Low
- **Environment** — browser, OS, screen size
- **Steps to reproduce** — numbered steps someone else can follow
- **Expected result** — what should happen
- **Actual result** — what actually happens
- **Screenshot or additional notes** (optional but appreciated)

**Example:**

```
Title: Property filter resets when changing page

Severity: High
Environment: Chrome 131, macOS, 1920x1080

Steps to reproduce:
1. Go to /property
2. Set status filter to "Sold"
3. Observe table shows filtered results (3 properties)
4. Click "Next" to go to page 2

Expected: Page 2 shows next batch of "Sold" properties
Actual: Filter resets to "All Statuses", page 2 shows unfiltered results

Note: The filter dropdown visually resets as well.
```

### Part 2 — Test Case Design

Choose ONE of the following features and write a set of test cases (no need to automate — just list them):

**Option A — Property Search:**
> The search bar searches properties by title, address, city, or reference number. It should have a debounce, show results in the table, and handle edge cases gracefully.

**Option B — Add Property Form:**
> The form creates a new property with fields: title (required), price (number), address, city, rooms, property type (dropdown), status (dropdown), purpose (dropdown), description, and image URL.

For your chosen feature, write the test cases you would create. Include happy path, validation, edge cases, error handling, and any other scenarios you think are important.

### Part 3 — API Testing (Bonus)

If you have experience with API testing, test the `GET /api/properties` endpoint directly (using Postman, cURL, or any tool you prefer). Document any issues you find in the API responses — incorrect data, missing validation, error handling problems, etc.

This part is optional but will strengthen your application.

## How to Submit

Please send your results as a **single document** (PDF, Google Doc link, or Notion page) to **{{email}}** by **{{deadline}}**.

Structure your submission as:
1. Bug reports (Part 1)
2. Test cases (Part 2)
3. API testing notes (Part 3, if applicable)

## What We're Evaluating

- **Bug variety** — Do you find different types of issues (functional, UX, edge cases, accessibility), not just obvious ones?
- **Report quality** — Can a developer reproduce the bug from your report alone?
- **Testing approach** — Do you test boundaries and edge cases, or only the happy path?
- **Prioritization** — Can you tell which bugs matter most?
- **Technical depth** — Do you go beyond the UI (API, DevTools, responsive, accessibility)?

## A Few Notes

- You can use **any tools** you want — browser DevTools, screen readers, responsive testing tools, Postman, etc.
- There's no trick question — just test the application as you normally would in a real job.
- We'd rather see 5 well-written bug reports than 15 vague ones.
- If you have questions about the exercise, feel free to reply to this email.

Good luck, and we look forward to reading your findings!

Best regards,
{{interviewer_name}}
Omnicasa
