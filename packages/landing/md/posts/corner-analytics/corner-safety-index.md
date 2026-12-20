---
title: 'Premier League corner safety index'
description: >
  A five-season Premier League corner study ranking the historically safest
  total and team-corner angles using hit rates, Wilson confidence bounds and
  season consistency.
author: hieudoan
date: '2026-12-20T12:00'
order: 1
tags: [football, analysis, corners, premier-league, betting]
---

# Premier League corner safety index

> **Bottom line:** the safest historical corner positions are the extreme lines
> — **under 14.5 total corners (89.0%)** and **over 6.5 total corners (87.1%)**.
> Those lines are usually priced accordingly. Among more meaningful team
> markets, **Man City home over 3.5 team corners** is the strongest safety
> profile in this sample: 89.3% historical hit rate, 80.9% Wilson lower bound,
> and no season in the window below 84.2%.

## What this analysis covers

This study uses the latest five Premier League seasons linked from
[football-data.co.uk](https://football-data.co.uk/englandm.php):
**2022/23–2026/27**. The sample contains **1670 completed matches** and **27
teams**. The newest season is partial, so season-to-date figures are labelled as
current.

"Safest" here means **historical hit rate plus sample robustness**. It does
**not** mean profitable. football-data.co.uk publishes corner counts but not
corner odds, so expected value cannot be calculated. A 95% hit-rate bet can
still lose money if the available price is shorter than the true probability.

## Direct answer

| Question                       | Best historical answer                                           | Hit rate      | Wilson floor  | Interpretation                                                             |
| ------------------------------ | ---------------------------------------------------------------- | ------------- | ------------- | -------------------------------------------------------------------------- |
| Safest ultra-short team angle  | Arsenal over 1.5 team corners and Man City over 1.5 team corners | 97.6% / 97.6% | 94.0% / 94.0% | Highest floor, but the line is very low and normally heavily odds-on       |
| Best realistic team angle      | Man City home over 3.5 team corners                              | 89.3%         | 80.9%         | Best balance of hit rate, sample size and a line that is not trivially low |
| Higher-priced version          | Man City home over 4.5 team corners                              | 82.1%         | 72.6%         | Still strong, but materially less safe than the 3.5 line                   |
| Safest total-corners low line  | Over 6.5 match corners                                           | 87.1%         | 85.4%         | Very safe historically, but rarely useful without knowing the price        |
| Safest total-corners high line | Under 14.5 match corners                                         | 89.0%         | 87.4%         | The strongest match-total hit rate in the sample                           |
| Most balanced low-line total   | Over 7.5 match corners                                           | 77.7%         | 75.7%         | Closer to commonly quoted totals than the extreme 6.5 line                 |
| Most balanced high-line total  | Under 12.5 match corners                                         | 75.0%         | 72.9%         | A useful high-line benchmark, not an automatic bet                         |

## Match-total ladder

The full combined-totals ladder from over 5.5 to over 14.5. **Fair odds** are
the break-even decimal price implied by the historical hit rate (`1 / hit rate`)
before any bookmaker margin — if the available price is shorter than the fair
price, the bet is negative value no matter how safe it feels.

| Line | Over hit rate | Over Wilson floor | Fair over odds | Under hit rate | Under Wilson floor | Fair under odds |
| ---- | ------------- | ----------------- | -------------- | -------------- | ------------------ | --------------- |
| 5.5  | 92.9%         | 91.5%             | 1.08           | 7.1%           | 6.0%               | 14.03           |
| 6.5  | 87.1%         | 85.4%             | 1.15           | 12.9%          | 11.4%              | 7.73            |
| 7.5  | 77.7%         | 75.7%             | 1.29           | 22.3%          | 20.3%              | 4.49            |
| 8.5  | 68.3%         | 66.0%             | 1.46           | 31.7%          | 29.5%              | 3.15            |
| 9.5  | 57.2%         | 54.9%             | 1.75           | 42.8%          | 40.4%              | 2.34            |
| 10.5 | 46.0%         | 43.6%             | 2.17           | 54.0%          | 51.6%              | 1.85            |
| 11.5 | 33.4%         | 31.1%             | 3.00           | 66.6%          | 64.3%              | 1.50            |
| 12.5 | 25.0%         | 23.0%             | 4.00           | 75.0%          | 72.9%              | 1.33            |
| 13.5 | 16.9%         | 15.2%             | 5.90           | 83.1%          | 81.2%              | 1.20            |
| 14.5 | 11.0%         | 9.6%              | 9.08           | 89.0%          | 87.4%              | 1.12            |

The extreme low line illustrates why safety and value are different questions.
Over 5.5 total corners hit 92.9% of the time — the safest position in the entire
study — but its fair price is only 1.08 decimal (roughly 1/13.0 fractional). A
bookmaker offering 1/20 (1.05) implies a 95.2% break-even probability,
comfortably above the historical hit rate, so even this near-certainty is a
negative-value bet at the prices typically available. The same logic applies in
reverse at the top of the ladder: under 14.5 is the mirror-image extreme.

The centre of the market is exactly where it should be: over 10.5 landed only
46.0%, while under 10.5 landed 54.0%. The lesson is not "always bet unders"; it
is that **the widely quoted pivot line is close to efficient**. The historically
safer positions sit farther away from the mean and should normally carry worse
prices — which is why the usable sweet spot is the middle rungs (over 7.5 to
over 9.5), where hit rates of 57.2% to 77.7% leave the most room for the price
to be wrong.

## Team-corner candidates

This table is deliberately dominated by low lines: that is what "safe" means
when price is ignored. The Wilson floor is the conservative lower end of a 95%
confidence interval and punishes small samples.

| Candidate                         | Matches | Hits | Hit rate | Wilson floor | Worst season | Seasons ≥80% |
| --------------------------------- | ------- | ---- | -------- | ------------ | ------------ | ------------ |
| Arsenal over 1.5 team corners     | 167     | 163  | 97.6%    | 94.0%        | 92.1%        | 5            |
| Man City over 1.5 team corners    | 167     | 163  | 97.6%    | 94.0%        | 94.7%        | 5            |
| Liverpool over 1.5 team corners   | 167     | 160  | 95.8%    | 91.6%        | 92.1%        | 5            |
| Chelsea over 1.5 team corners     | 167     | 160  | 95.8%    | 91.6%        | 89.5%        | 5            |
| Tottenham over 1.5 team corners   | 167     | 159  | 95.2%    | 90.8%        | 86.8%        | 5            |
| Newcastle over 1.5 team corners   | 167     | 158  | 94.6%    | 90.1%        | 89.5%        | 5            |
| Man United over 1.5 team corners  | 167     | 156  | 93.4%    | 88.6%        | 89.5%        | 5            |
| Fulham over 1.5 team corners      | 167     | 155  | 92.8%    | 87.9%        | 89.5%        | 5            |
| Brighton over 1.5 team corners    | 167     | 155  | 92.8%    | 87.9%        | 89.5%        | 5            |
| Aston Villa over 1.5 team corners | 167     | 154  | 92.2%    | 87.1%        | 84.2%        | 5            |
| Brentford over 1.5 team corners   | 167     | 154  | 92.2%    | 87.1%        | 81.6%        | 5            |
| Arsenal over 2.5 team corners     | 167     | 153  | 91.6%    | 86.4%        | 84.2%        | 5            |

## More realistic home-team lines

| Candidate                              | Matches | Hit rate | Wilson floor | Worst season | Season pattern                                                                      |
| -------------------------------------- | ------- | -------- | ------------ | ------------ | ----------------------------------------------------------------------------------- |
| Man City home over 3.5 team corners    | 84      | 89.3%    | 80.9%        | 84.2%        | 2022/23: 94.7% · 2023/24: 84.2% · 2024/25: 84.2% · 2025/26: 94.7% · 2026/27: 87.5%  |
| Newcastle home over 3.5 team corners   | 84      | 86.9%    | 78.1%        | 78.9%        | 2022/23: 94.7% · 2023/24: 78.9% · 2024/25: 89.5% · 2025/26: 84.2% · 2026/27: 87.5%  |
| Liverpool home over 3.5 team corners   | 84      | 85.7%    | 76.7%        | 73.7%        | 2022/23: 94.7% · 2023/24: 94.7% · 2024/25: 73.7% · 2025/26: 78.9% · 2026/27: 87.5%  |
| Arsenal home over 3.5 team corners     | 83      | 81.9%    | 72.3%        | 73.7%        | 2022/23: 94.7% · 2023/24: 84.2% · 2024/25: 73.7% · 2025/26: 73.7% · 2026/27: 85.7%  |
| Tottenham home over 3.5 team corners   | 84      | 81.0%    | 71.3%        | 68.4%        | 2022/23: 89.5% · 2023/24: 73.7% · 2024/25: 89.5% · 2025/26: 68.4% · 2026/27: 87.5%  |
| Man United home over 3.5 team corners  | 83      | 80.7%    | 71.0%        | 63.2%        | 2022/23: 78.9% · 2023/24: 94.7% · 2024/25: 78.9% · 2025/26: 63.2% · 2026/27: 100.0% |
| Chelsea home over 3.5 team corners     | 84      | 79.8%    | 70.0%        | 73.7%        | 2022/23: 73.7% · 2023/24: 84.2% · 2024/25: 78.9% · 2025/26: 84.2% · 2026/27: 75.0%  |
| Brighton home over 3.5 team corners    | 83      | 78.3%    | 68.3%        | 57.9%        | 2022/23: 89.5% · 2023/24: 94.7% · 2024/25: 57.9% · 2025/26: 73.7% · 2026/27: 71.4%  |
| Aston Villa home over 3.5 team corners | 84      | 77.4%    | 67.4%        | 57.9%        | 2022/23: 57.9% · 2023/24: 78.9% · 2024/25: 94.7% · 2025/26: 78.9% · 2026/27: 75.0%  |
| Bournemouth home over 3.5 team corners | 84      | 75.0%    | 64.8%        | 57.9%        | 2022/23: 57.9% · 2023/24: 78.9% · 2024/25: 84.2% · 2025/26: 84.2% · 2026/27: 62.5%  |

The home edge is real. Across the whole sample, home teams averaged **5.62
corners** against **4.64** for away teams. Home sides won the corner count in
54.7% of matches, lost it in 36.3%, and tied in 9.0%.

## Season drift

| Season                    | Matches | Avg total | Avg home | Avg away | Over 9.5 | Under 14.5 |
| ------------------------- | ------- | --------- | -------- | -------- | -------- | ---------- |
| 2022/23                   | 380     | 10.11     | 5.64     | 4.47     | 53.9%    | 90.5%      |
| 2023/24                   | 380     | 10.84     | 6.12     | 4.71     | 61.6%    | 86.1%      |
| 2024/25                   | 380     | 10.30     | 5.43     | 4.87     | 59.7%    | 87.9%      |
| 2025/26                   | 380     | 10.00     | 5.39     | 4.60     | 56.3%    | 90.8%      |
| 2026/27 (current/partial) | 150     | 9.73      | 5.34     | 4.39     | 50.7%    | 90.7%      |

The five-season average is **10.26 total corners per match**, but the season
averages move enough that a single static line should not be treated as
permanent truth. Team personnel, tactics and the partial current season all
matter.

## Practical conclusion

If forced to separate the findings into usable tiers:

1. **Maximum historical safety:** Arsenal over 1.5 team corners and Man City
   over 1.5 team corners; or under 14.5 / over 6.5 in match totals.
2. **Best realistic team-corner profile:** Man City home over 3.5 team corners.
3. **Higher-risk price-seeking version:** Man City home over 4.5 team corners.
4. **Avoid blind pivot-line betting:** over or under 10.5 total corners is close
   to a coin flip before price.

Before using any angle, compare the bookmaker price with the historical
probability. Safety without price is only half of the betting decision.
