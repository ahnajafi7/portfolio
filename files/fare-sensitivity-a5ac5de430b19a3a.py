# Figure 15 | Run directly after Demand Sensitivity Analysis in notebook 02.
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter, StrMethodFormatter

navy, blue, orange, gray = "#19324D", "#3978A8", "#E87932", "#8795A1"
scenarios = demand_sensitivity_summary_df.sort_values("Demand_Reduction")
base = scenarios.loc[scenarios["Demand_Reduction"] == 0].iloc[0]
# When total cost stays fixed, a 1% fall in orders removes 1% of fee revenue.
break_even = 100 * base["Contribution_Fixed"] / base["New_Revenue"]
before = base["Contribution_Fixed"] - price_increase * base["New_Orders"]

fig, ax = plt.subplots(figsize=(12, 5.4))
x = scenarios["Demand_Reduction"]
for column, label, color, marker in [
    ("Contribution_Variable", "Constant cost per order", blue, "o"),
    ("Contribution_Fixed", "Constant total cost", orange, "s"),
]:
    y = scenarios[column]
    ax.plot(x, y, marker=marker, color=color, label=label, linewidth=2.8,
            markersize=9, markeredgecolor="white", zorder=3)
    for drop, value in zip(x, y):
        if drop == 0 and column == "Contribution_Fixed":
            continue
        offset = (0, 11) if value >= 0 else (12, 4)
        ax.annotate(f"{value:+,.0f}".replace("-", "−"), (drop, value),
                    xytext=offset, textcoords="offset points", color=navy,
                    ha="center" if value >= 0 else "left", weight="bold", fontsize=11)

ax.axhline(0, color=navy, linewidth=1)
ax.scatter(break_even, 0, s=90, color=navy, edgecolor="white", zorder=4)
ax.annotate(f"Break-even at {break_even:.2f}%\nwith constant total cost",
            xy=(break_even, 0), xytext=(0.2, -73000), color=navy,
            fontsize=11, weight="bold", linespacing=1.35,
            arrowprops=dict(arrowstyle="-", color=gray, shrinkB=6))
ax.axhline(before, linestyle="--", color=gray, lw=1.4)
ax.annotate(f"Before the increase: {before:,.0f} BRL".replace("-", "−"),
            (0, before), xytext=(0, 8), textcoords="offset points", color=navy, fontsize=11)

ax.set_title(f"Demand Sensitivity After a {price_increase:g} BRL Fee Increase (2–5 km)",
             loc="left", fontsize=14, fontweight="bold", color=navy, pad=15)
ax.set_xlabel("Decline in order volume", labelpad=7)
ax.set_ylabel("Total contribution (BRL)")
ax.set_xticks(x)
ax.xaxis.set_major_formatter(PercentFormatter(100, decimals=0))
ax.yaxis.set_major_formatter(StrMethodFormatter("{x:,.0f}"))
ax.set_xlim(-1, 22.7)
ax.set_ylim(-250000, 70000)
ax.set_axisbelow(True)
ax.grid(axis="y", alpha=0.16)
ax.spines[["top", "left", "right"]].set_visible(False)
ax.spines["bottom"].set_color("#CED6DF")
ax.tick_params(length=0, pad=8)
ax.legend(frameon=False, loc="lower left", bbox_to_anchor=(0.023, 0.19), fontsize=11)
fig.tight_layout()
plt.savefig("12_Demand_Sensitivity.png", dpi=300, bbox_inches="tight", facecolor="white")
plt.show()
