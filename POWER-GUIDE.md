# Grove power calculator · demo guide

[Open the calculator](https://khaledismail-sandbox.github.io/grove-retail-demo/power.html) or click **Power calculator** in [Grove](https://khaledismail-sandbox.github.io/grove-retail-demo/). No shopper ID is needed. All numbers are examples. The page runs in your browser, with no Statsig connection, event logging or saved settings.

## Run the demo

1. Click **Reset example**. Look for 10% baseline conversion and 10% relative lift. The target conversion is 11%.
2. Check **Required sample**. You should see **29,502 shoppers**, split equally into 14,751 per group, and **15 days** at 2,000 eligible shoppers a day.
3. Change **Target relative lift** from 10 to **20**. The new target is 12%. The estimate drops to **7,682 shoppers and 4 days**.
4. Click **Reset example**. Change **Eligible users per day** to **4000**. The sample stays at **29,502**, but enrollment drops to **8 days**.
5. Click **Reset example**. Move **Traffic split** to **75% control · 25% treatment**. Check for **29,250 control**, **9,750 treatment** and **20 days**.
6. Click **Reset example**. In **Minimum detectable lift**, find **+10.27%** for 14 days. Change **Planning window** to **28**. The detectable lift gets smaller. The number of shoppers required for the original target stays the same.
7. Increase **Statistical power** to **90%** and then **Confidence** to **99%**. Each change increases the required sample.
8. Click **Reset example** for the next demo. **Back to store** returns to Grove.

## Reading the two results

- **Required sample** answers “How many shoppers do I need to detect my target lift?”
- **Minimum detectable lift** answers “How small a change could I detect with the available traffic and time?”
- A 10% relative lift on a 10% baseline adds one percentage point. Enter 10 for this example.
- Enter unique eligible shoppers across both groups per day. The slider divides that traffic between control and treatment.

Estimates use a two-sided, fixed-horizon normal approximation for two independent proportions, with pooled variance under the null hypothesis and separate variances under the alternative. Each arm rounds up. The time estimate covers enrollment only. Small counts, delayed conversions, multiple comparisons and sequential testing require additional planning. This is a standalone planning example, independent of Statsig scorecards.
