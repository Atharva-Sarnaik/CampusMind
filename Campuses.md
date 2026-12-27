# Where to pilot CampusMind

**Start with VIT.** Ask the academic office for one faculty-approved syllabus and the placement team for a list of recurring internship questions. Run the pilot with one section before considering a wider deployment. This is a proposed outreach plan. No institutions were contacted.

## What the score measures

[The 25-row sheet](universities.csv) ranks the potential reach of a Coding Pro academic and career-readiness pilot. The sample covers privately managed universities in India, including private deemed-to-be universities. It is a screened shortlist, not an exhaustive census or a legal classification of state private universities. An engineering school's figures represent its reporting unit. They may span campuses.

The [Avanti Fellows public extract](https://raw.githubusercontent.com/avantifellows/India-education-data/main/extractions/nirf_2025_top_institutes_placement.csv) of [NIRF 2025](https://www.nirfindia.org/Rankings/2025/EngineeringRanking.html) provides the four-year engineering UG records for 2023–24. [Dataset notes](https://github.com/avantifellows/India-education-data/blob/main/extractions/nirf_2025_NOTES.md). Original names and ranking keys stay in the CSV. Amrita uses its engineering school record. PDEU retains the original PDPU label in the source column.

| Input | Weight | Why use it |
|---|---:|---|
| Graduated on time | 45 | A recent graduating cohort approximates the number of students who could need curriculum and internship guidance annually. |
| Students placed | 35 | Placement volume approximates the potential audience for interview preparation and employer-specific FAQs. |
| Engineering score | 20 | A broad proxy for an institution's capacity to support a faculty-led pilot. It gives a smaller campus some credit for institutional strength. |

For each column divide the university's value by the sample maximum (5,964 graduates, 4,210 placed, 67.02 engineering score), multiply by its weight and round to two decimals. Sum the three parts. Run `python rank.py` to reproduce the sorted sheet with Python 3. It downloads the public CSV if absent.

## Why the first five

| Priority | Decision and proposed starting point |
|---|---|
| 1 · VIT · 97.98 | The largest graduating cohort and 4,031 placements combine high advising volume with a substantial career office audience. Start with comparisons of internship and project requirements. |
| 2 · Amrita · 89.63 | Its 5,268 graduates give it a reach advantage over SRM. Validate campus-specific regulations with one programme coordinator before sharing answers across sites. |
| 3 · SRM IST · 88.99 | Leads with 4,210 placements. If the pilot focuses on interview preparation, this is the first call. Start with an approved placement handbook. |
| 4 · LPU · 68.97 | 3,891 graduates and 2,754 placements provide a large second-region pilot in Punjab. Test whether students can verify elective rules without staff intervention. |
| 5 · Kalasalingam · 62.49 | Its 2,718 placements almost match LPU despite a smaller cohort. Its placement and graduate volumes outweigh BITS Pilani's higher engineering score by just 1.24 fit points. Test placement eligibility queries. |

**Sensitivity.** Moving ten points from reach to interview volume puts SRM ahead of Amrita. Treat those two as close alternatives. The model favours scale twice because the two volumes are correlated. NIRF scores also incorporate outcomes. None of these measures establishes procurement interest, available devices, existing AI tools or unmet need. Before a pilot, verify the current syllabus, privacy policy, decision maker, student demand and willingness to participate. Never interpret unplaced counts as unemployment.
