# System Usability Scale (SUS)

Give this to each participant right after the tasks. Ask them to mark one answer per statement, going with their
first reaction. If they feel a statement doesn't apply, they should still pick the middle (3).

Scale: **1 = Strongly disagree, 2, 3, 4, 5 = Strongly agree**

| # | Statement | 1 | 2 | 3 | 4 | 5 |
|---|-----------|---|---|---|---|---|
| 1 | I think that I would like to use this system frequently. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 2 | I found the system unnecessarily complex. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 3 | I thought the system was easy to use. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 4 | I think that I would need the support of a technical person to be able to use this system. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 5 | I found the various functions in this system were well integrated. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 6 | I thought there was too much inconsistency in this system. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 7 | I would imagine that most people would learn to use this system very quickly. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 8 | I found the system very cumbersome to use. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 9 | I felt very confident using the system. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 10 | I needed to learn a lot of things before I could get going with this system. | ☐ | ☐ | ☐ | ☐ | ☐ |

(Wording is the standard SUS statements by John Brooke, 1986. "System" can be replaced by "app".)

## How the score is worked out

Write the participant's answers into `sus.csv` as `q1` to `q10`, exactly as marked. The script does the maths:

- Odd statements (1, 3, 5, 7, 9) are positive: each contributes **answer − 1**.
- Even statements (2, 4, 6, 8, 10) are negative: each contributes **5 − answer**.
- Add the ten contributions (0 to 40) and **multiply by 2.5** to get a score from 0 to 100.

Example: someone who answers 4, 2, 4, 2, 4, 2, 4, 2, 4, 2 scores (3×5 + 3×5) × 2.5 = **75**.

A score around **68** is the commonly cited average across products. It is not a percentage. Report the mean and the
range, and be clear that 5 people is a small sample.
