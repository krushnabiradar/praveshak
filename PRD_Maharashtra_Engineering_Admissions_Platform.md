# Product Requirements Document (PRD)

## Product Name (working)
TBD — candidates under consideration: CETPath, MeritMap, CAPGuide, Praveshak.
*(To be finalized before public launch; confirm domain/social handle availability first.)*

## Document Status
Draft v0.1 — Discovery stage, Maharashtra DTE-CAP (MHT-CET) scope only.

---

## 1. Problem Statement

Every year, lakhs of Maharashtra students who clear MHT-CET must navigate the state's Centralized Admission Process (CAP) — registration, document verification (ARC), multi-round option-form (choice list) filling, and seat allotment. The process is confusing and high-stakes:

- Students don't know which colleges/branches they're realistically eligible for.
- Choice-list ordering mistakes can permanently cost a student a good seat.
- Existing help comes from private consultants charging ₹5,000–₹25,000+, with inconsistent quality and no data transparency.

There is no affordable, self-service-first platform that combines official cutoff/seat data with human-verified guidance.

## 2. Goal

Let a student enter their CET percentile, category, and basic details, and **automatically see a personalized, data-driven list of colleges and branches they can realistically apply to** — classified by likelihood of admission — with an optional human counselor available for review before the student submits their official CAP option form.

## 3. Target Users

- **Primary:** Maharashtra students (Class 12 / diploma) who have taken MHT-CET and are entering DTE-CAP counseling.
- **Secondary:** Parents guiding the decision.
- **Internal:** Counselors reviewing and advising assigned students.

## 4. Scope (v1)

**In scope:**
- Maharashtra MHT-CET → DTE-CAP engineering admissions only.
- Data sourced from official State CET Cell publications (Seat Matrix, Cutoff Lists, Information Brochure).

**Out of scope (v1, future phases):**
- JEE Main / JoSAA (IITs, NITs, IIITs) — separate exam, separate counseling body, separate cutoff dataset. Same pattern can be replicated later as a parallel engine.
- Other states' CET/DTE processes.
- Non-engineering courses (pharmacy, architecture, etc.) — architecture uses a different exam (NATA) or separate CAP.

---

## 5. Core Feature: Auto-Generated Eligible College/Branch List

### 5.1 Student Input

| Field | Required | Notes |
|---|---|---|
| CET percentile | Yes | Not raw score — percentile is the stable comparator across years |
| Category | Yes | OPEN / SC / ST / VJ / NT1 / NT2 / NT3 / OBC / SEBC / EWS |
| Gender | Yes | General / Ladies (CAP has separate reservation for Ladies) |
| Home university region (domicile) | Yes | Determines Home University vs Other Home University vs State Level seat eligibility |
| PWD status | Optional | Unlocks PWD quota seats |
| Defense (DEF) quota | Optional | Unlocks DEF quota seats |
| Minority status | Optional | Unlocks minority-institute quota seats |
| TFWS eligibility (income-based) | Optional | Separate choice code and merit list |

### 5.2 Matching Logic

1. **Build the student's applicable category codes.**
   Based on gender + category + seat-type eligibility (e.g., a female OBC student with Pune domicile maps to `LOBCS`, `LOBCH`, and possibly `LOBCO` codes depending on each college's home-university region). A student is eligible under **multiple seat types simultaneously** — the engine must check all applicable codes per college-branch, not just one.

2. **Query cutoff data** for all matching category codes, most recent year, filtered by round (start with Round I; layer in Round II/III as they publish).

3. **Classify each eligible college-branch:**
   - **Safe** — student's percentile ≥ cutoff percentile + buffer (e.g., 5–10 pts)
   - **Moderate** — within ±2–3 percentile of cutoff
   - **Ambitious** — below cutoff but within a reasonable stretch
   - **Not eligible** — well below cutoff (shown low-priority, not hidden, since Round II/III may open up)

4. **Cross-check against seat matrix** to confirm seats actually exist for that category/seat-type in the current year (a cutoff row can exist historically with zero current seats).

5. **Enrich results** with college/branch metadata: location, institute type, fees, placement stats (if available).

6. **Return a sorted, filterable list** — default sort by percentile-gap (closest realistic match first), with filters for branch, location, fees, institute type, Safe/Moderate/Ambitious.

### 5.3 Important Rules / Edge Cases

- **Percentile, not rank** — rank is not comparable year to year (total candidates varies); percentile is.
- **Round dependency** — Round I cutoffs are strictest. Where Round II/III data is available, show cutoff-by-round (e.g., "R1: 91.2 | R2: 87.4") so students understand odds improve in later rounds. Never present a student as flatly "ineligible" using Round I data alone.
- **Missing data ≠ ineligible** — some college-branch-category combinations have no historical cutoff (low/no demand in that category). Distinguish "no data" from "cutoff too high" in the UI.
- **Multi-year smoothing** — once 2+ years of data exist, weight the classification using the trend rather than a single year's cutoff (a single year can be noisy).

### 5.4 Output Display

- List/grid view: College name, branch, category-matched cutoff percentile, classification tag (Safe/Moderate/Ambitious), location, fees, placement snapshot.
- Detail view per college-branch: multi-year cutoff trend, seat count, all applicable seat types for the student, document requirements specific to that college (if any extra).
- Compare view: side-by-side of shortlisted colleges.
- Explicit disclaimer: "Based on last year's official cutoff data. Actual cutoffs may shift depending on this year's candidates and paper difficulty."

---

## 6. Data Requirements

| Source | Published by | Frequency | Used for |
|---|---|---|---|
| Information Brochure | State CET Cell | Annually | Eligibility rules, category/seat-type definitions, document checklist |
| Seat Matrix (per round) | State CET Cell | Per round, per year | Seats available per college/branch/category |
| Cutoff List (per round) | State CET Cell | Per round, per year | Historical closing rank/percentile per category |
| College & Course Master List | State CET Cell / compiled | Annually | Canonical college/branch codes |
| Placement data | Compiled (not centrally published) | Annually | College websites, NIRF, manual collection |

### Core Tables (see full schema in platform plan doc)
- `seat_matrix` — year, round, college_code, choice_code, branch, category-wise seat counts
- `cutoff_data` — year, round, college_code, choice_code, category_code, cutoff_rank, cutoff_percentile
- `colleges` — college_code, name, institute_type, home_university_region, location
- `placements` — college_code, branch, year, avg/median package, placement %

**Pipeline note:** This data must be re-ingested every year and every round — not a one-time import. Parser should be reusable; expect a manual QA pass each cycle since category/seat-type codes occasionally change.

---

## 7. Non-Functional Requirements

- **Accuracy is safety-critical** — a wrong category-code mapping or cutoff match could lead a student to make a bad choice-list decision. Requires validation against the official brochure before launch, ideally with a domain expert review.
- **Data privacy** — student percentile/category data is sensitive; handle per India's DPDP Act, 2023, with clear retention/deletion policy once document upload features are added.
- **Performance** — matching query should return results in well under a second for a good UX (dataset is a few thousand college-branch-category rows per year, easily indexable).
- **Transparency** — always show the underlying cutoff numbers, not just the Safe/Moderate/Ambitious label, so students can verify the logic themselves.

---

## 8. Success Metrics (v1)

- Number of students who complete a profile and view a personalized list.
- % of students who return to check results after each CAP round.
- Conversion rate from free list-view to paid counselor-assisted tier (if monetization is layered in early).
- Accuracy feedback loop: track any reported mismatches between platform classification and actual allotment results, to validate/tune the buffer thresholds each year.

---

## 9. Open Questions

- Where should default sort/priority be — closest-match percentile, or Safe-first (to build user confidence early)?
- Should "Not eligible" results be hidden by default or shown greyed-out for transparency?
- What buffer values (percentile points) should define Safe vs Moderate vs Ambitious — needs calibration against real allotment outcomes, not just guessed.
- How to handle a student who has both CET and JEE scores (future, once JEE/JoSAA engine is added) — show both lists separately, clearly labeled by counseling body.

---

## 10. Next Steps

1. Finalize category-code lookup table against the official current-year Information Brochure.
2. Build and validate the PDF parser against real Seat Matrix + Cutoff data (already collected: 2025 Round I).
3. Build the matching engine and test against sample student profiles.
4. Design UI for the eligibility list, detail, and compare views.
5. Calibrate Safe/Moderate/Ambitious thresholds once enough historical data/outcomes exist.
