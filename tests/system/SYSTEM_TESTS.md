# System test checklist

Run these checks against the deployed site or a local server in a supported browser. Use a fresh account where noted. Record what you actually observe; do not mark a test as passed until you perform it.

| ID | Scenario and steps | Expected result | Actual result | Pass / Fail |
| --- | --- | --- | --- | --- |
| ST-01 | Register a fresh account, create a task, start and complete a focus session, then refresh the page. | The account remains signed in; the task and completed session are still present after refresh. |Pass|Pass|
| ST-02 | In Settings, set focus, short-break and long-break durations to valid values. Run four focus sessions, completing each break in between. | The first three focus sessions lead to short breaks; the fourth leads to a long break. |Pass|Pass|
| ST-03 | Earn enough points through focus sessions to purchase one paid sound, then try to purchase it again. | The first purchase is saved and available; the duplicate purchase is rejected without charging again. |Pass|Pass|
| ST-04 | On two devices or two separate browser origins, make a different task or focus session on each. Pair/sync, then retry sync. | Both devices contain the union of the new data; retrying does not create duplicates. |Pass|Pass|
