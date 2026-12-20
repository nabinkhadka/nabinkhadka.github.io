# Start Here — Course Map, Formula Sheet & Revision Plan

Data Science & Analytics (PU, BE IT/CE/SE, Semester VI, CMP 360). These notes follow the syllabus unit by unit. Each chapter has theory, diagrams, fully solved numericals and a quick revision sheet at the end.

**Symbols used in all chapters:** ⭐ / ★ = asked in past or model papers · ✅ = fully solved numerical · ⚠️ = common mistake · 📝 = examiner/teacher guidance.

**Exam source labels used in the question tables:**

| Label | Meaning |
|---|---|
| Model Q | PU model question paper |
| PU 2025 Spring / Spring 2025 | PU final exam, Spring 2025 |
| Set A / Set B / Set C | Important-question sets used for exam practice |
| TT / Term test | Term (internal) test |
| Preboard | Pre-board exams held before the final |
| Assignment 1 / 2 | Course assignments (theory and numericals) |
| `02 §6.3` | Chapter 2, section 6.3 of these notes (click to jump) |

---

## 🗺️ Course map

```mermaid
graph LR
  U1["Unit 1<br/>Pipeline / KDD<br/>Preprocessing"] --> U2["Unit 2<br/>Distributions<br/>Correlation<br/>Significance"]
  U2 --> U3["Unit 3<br/>Numeric data:<br/>Regression, N-W, PCA"]
  U2 --> U4["Unit 4<br/>Categorical / mixed:<br/>Trees, Logistic, K-means"]
  U3 --> U5["Unit 5<br/>Time series & Causality"]
  U4 --> U5
  U3 -. "PCA vs K-means" .- U4
  U2 -. "correlation ≠ causation" .- U5
```

```mermaid
flowchart TD
  Q{What is the target / goal?} -->|numeric Y| R{Linear relation?}
  R -->|yes| OLS["Multiple linear regression (OLS)<br/>check R², adj R², VIF"]
  R -->|no / unknown| NW["Nadaraya–Watson kernel regression"]
  Q -->|categorical Y| C{Need interpretability / probabilities?}
  C -->|probabilities, odds| LR[Logistic regression]
  C -->|rules| DT[Decision tree / CART]
  Q -->|no Y: find groups| KM["K-means (K-prototypes for mixed)"]
  Q -->|no Y: reduce many correlated X| PCA[PCA]
  Q -->|data ordered in time| TS["ARMA / ARIMA (stationarity first!)"]
  Q -->|does X cause Y?| CA["RCT / DAG / Granger (predictive only)"]
```

```quiz
Q: Your target Y is a category like Yes/No. Which family do you pick?
- Classification: logistic regression or a decision tree *
- Linear regression, and pray the line bends itself
- Ask the momo shop owner, he always knows
? A **categorical Y** means **classification** (logistic regression, CART). A numeric Y means **regression**; no Y at all means **clustering or PCA**.
```

---

## 🧮 Master formula sheet

Each formula is on its own line. The short note above it says what it is for.

### Unit 1

**Discretization: equal width** (k bins of equal width)

$$w = \frac{\max-\min}{k}$$

**Discretization: equal frequency** (quantile bins): sort the data, then put n/k values in each bin.

**Min-max normalization** (rescale to [new_min, new_max], usually [0, 1])

$$x' = \frac{x-\min}{\max-\min}\,(\text{new}_{\max}-\text{new}_{\min}) + \text{new}_{\min}$$

**Z-score** (mean 0, SD 1; the examiner used **s with n − 1**)

$$z = \frac{x-\bar{x}}{s}$$

**Decimal scaling** (j = smallest integer with max|x'| < 1)

$$x' = \frac{x}{10^{j}}$$

**IQR rule** (outlier detection): a value is an outlier if

$$x < Q_1 - 1.5\,IQR \quad\text{or}\quad x > Q_3 + 1.5\,IQR$$

### Unit 2

**Normal distribution** (bell curve, 68-95-99.7 rule)

$$f(x) = \frac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x-\mu)^2}{2\sigma^2}}$$

**Exponential distribution** (waiting times, memoryless)

$$
\begin{aligned}
f(x) &= \lambda e^{-\lambda x} \\
\text{mean} &= \text{SD} = \frac{1}{\lambda} \\
P(X>x) &= e^{-\lambda x}
\end{aligned}
$$

**Power law** (heavy tail; a straight line on a log–log plot)

$$p(x) = \frac{\alpha-1}{x_{\min}}\left(\frac{x}{x_{\min}}\right)^{-\alpha}$$

**Binomial distribution** (number of successes in n trials)

$$
\begin{aligned}
P(k) &= \binom{n}{k} p^k (1-p)^{n-k} \\
\text{mean} &= np \\
\text{variance} &= np(1-p)
\end{aligned}
$$

**Poisson distribution** (counts per interval)

$$
\begin{aligned}
P(k) &= \frac{e^{-\lambda}\lambda^k}{k!} \\
\text{mean} &= \text{variance} = \lambda
\end{aligned}
$$

**Zipf's law** (rank–frequency, s ≈ 1)

$$f(r) \propto \frac{1}{r^{s}}$$

**Pearson correlation** (linear association)

$$
\begin{aligned}
r &= \frac{\sum(x-\bar{x})(y-\bar{y})}{\sqrt{\sum(x-\bar{x})^2\,\sum(y-\bar{y})^2}} \\[4pt]
  &= \frac{n\sum xy-\sum x\sum y}{\sqrt{\left[n\sum x^2-(\sum x)^2\right]\left[n\sum y^2-(\sum y)^2\right]}}
\end{aligned}
$$

**Spearman rank correlation** (monotonic association)

$$\rho = 1-\frac{6\sum d^2}{n(n^2-1)}$$

**Test of r** (is r significant?)

$$t = r\sqrt{\frac{n-2}{1-r^2}}$$

**χ² test of independence**

$$
\begin{aligned}
E_{ij} &= \frac{R_i\,C_j}{N} \\[4pt]
\chi^2 &= \sum\frac{(O-E)^2}{E} \\[4pt]
df &= (r-1)(c-1)
\end{aligned}
$$

**Cramér's V** (strength of association, 0 to 1)

$$V = \sqrt{\frac{\chi^2}{n\cdot\min(r-1,\;c-1)}}$$

**One-sample t-test** (test a mean)

$$t = \frac{\bar{x}-\mu_0}{s/\sqrt{n}}, \qquad df = n-1$$

**Two-sample (pooled) t-test** (compare 2 means)

$$t = \frac{\bar{x}_1-\bar{x}_2}{s_p\sqrt{\frac{1}{n_1}+\frac{1}{n_2}}}$$

**Point-biserial correlation** (numeric × binary)

$$r_{pb} = \frac{M_1-M_0}{s_n}\sqrt{pq}$$

**One-way ANOVA** (numeric × 3 or more groups)

$$F = \frac{SSB/(k-1)}{SSW/(N-k)}$$

### Unit 3

**OLS in matrix form** (X has a column of 1s)

$$
\begin{aligned}
\mathbf{y} &= X\boldsymbol\beta + \boldsymbol\varepsilon \\
\hat{\boldsymbol\beta} &= (X^TX)^{-1}X^T\mathbf{y}
\end{aligned}
$$

**2×2 inverse** (hand inversion)

$$\begin{bmatrix}a&b\\c&d\end{bmatrix}^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$$

**Simple linear regression** (shortcut)

$$
\begin{aligned}
\beta_1 &= \frac{S_{xy}}{S_{xx}} \\[4pt]
\beta_0 &= \bar{y}-\beta_1\bar{x}
\end{aligned}
$$

**R²** (goodness of fit)

$$
\begin{aligned}
SST &= SSR + SSE \\[4pt]
R^2 &= 1-\frac{SSE}{SST}
\end{aligned}
$$

**Adjusted R²** (penalised fit; p = number of predictors)

$$\bar{R}^2 = 1-(1-R^2)\,\frac{n-1}{n-p-1}$$

**VIF** (multicollinearity; > 5 is a concern, > 10 is severe)

$$VIF_j = \frac{1}{1-R_j^2}$$

**Nadaraya–Watson estimator** (Gaussian kernel; its constant cancels)

$$
\begin{aligned}
\hat{m}(x) &= \frac{\sum K\left(\frac{x-x_i}{h}\right)y_i}{\sum K\left(\frac{x-x_i}{h}\right)} \\[4pt]
K(u) &= e^{-u^2/2}
\end{aligned}
$$

**Silverman's rule** (rule-of-thumb bandwidth)

$$
\begin{aligned}
h &= 1.06\,\hat\sigma\,n^{-1/5} \\
\text{or}\quad h &= 0.9\,\min\!\left(\hat\sigma,\ \frac{IQR}{1.34}\right) n^{-1/5}
\end{aligned}
$$

**LOOCV** (data-driven bandwidth)

$$CV(h) = \frac{1}{n}\sum\left(y_i-\hat{m}_{-i}(x_i)\right)^2$$

**PCA** (principal components)

$$
\begin{aligned}
\Sigma\mathbf{v} &= \lambda\mathbf{v} \\
2\times 2\text{ case:}\quad \lambda^2-(\text{tr})\,\lambda+\det &= 0 \\
\text{variance explained by PC}_k &= \frac{\lambda_k}{\sum\lambda}
\end{aligned}
$$

### Unit 4

**Impurity measures**

$$
\begin{aligned}
\text{Entropy} &= -\sum p_i\log_2 p_i \\
\text{Gini} &= 1-\sum p_i^2 \\
\text{Error} &= 1-\max p_i
\end{aligned}
$$

**Split choice**

$$
\begin{aligned}
\text{Gain} &= I(\text{parent})-\sum\frac{N_j}{N}\,I(\text{child}_j) \\[4pt]
\text{Gain ratio} &= \frac{\text{Gain}}{\text{SplitInfo}}
\end{aligned}
$$

**Logistic regression**

$$
\begin{aligned}
\ln\frac{p}{1-p} &= \beta_0+\beta^Tx \\[4pt]
p &= \frac{1}{1+e^{-(\beta_0+\beta^Tx)}} \\[4pt]
\text{odds ratio} &= e^{\beta_j}
\end{aligned}
$$

**Classification metrics** (accuracy, precision, recall, F1)

$$
\begin{aligned}
\text{Accuracy} &= \frac{TP+TN}{TP+TN+FP+FN} \\[4pt]
\text{Precision} &= \frac{TP}{TP+FP} \\[4pt]
\text{Recall} &= \frac{TP}{TP+FN} \\[4pt]
F_1 &= \frac{2PR}{P+R}
\end{aligned}
$$

**Permutation importance** (variable importance)

$$\text{Importance}_j = \text{error}(\text{permuted } X_j)-\text{error}(\text{original})$$

**Partial dependence (PDP)**

$$\hat{f}_j(v) = \frac{1}{n}\sum_i \hat{f}(v,\ x_{i,-j})$$

**Minkowski distance** (p = 1 Manhattan, p = 2 Euclidean)

$$d = \left(\sum|x_i-y_i|^p\right)^{1/p}$$

**Gower distance** (mixed data; numeric $d_j = |x-y|/\text{range}$, categorical $d_j$ = 0 or 1)

$$d = \frac{1}{p}\sum d_j$$

**K-means objective**

$$SSE = \sum_k\sum_{x\in C_k}\|x-\mu_k\|^2$$

### Unit 5

**Autocorrelation at lag k**

$$r_k = \frac{\sum_{t=k+1}^{n}(x_t-\bar{x})(x_{t-k}-\bar{x})}{\sum_{t=1}^{n}(x_t-\bar{x})^2}$$

**Weak stationarity** (requirement): constant mean, constant variance, and covariance that depends only on the lag.

**Differencing** ($\nabla^d$ = d-th difference, the d of ARIMA)

$$\nabla x_t = x_t-x_{t-1}$$

**AR(p)** (autoregressive)

$$X_t = c+\sum\phi_i X_{t-i}+\varepsilon_t$$

AR(1) is stationary iff |φ| < 1, and then

$$\text{mean} = \frac{c}{1-\phi}$$

**MA(q)** (moving average)

$$X_t = \mu+\varepsilon_t+\sum\theta_j\varepsilon_{t-j}$$

**ARIMA(p, d, q)** (integrated): ARMA(p, q) fitted on $\nabla^d X_t$.

**AIC and BIC** (lag / model selection; choose the minimum)

$$
\begin{aligned}
AIC &= 2k-2\ln\hat{L} \\
BIC &= k\ln n-2\ln\hat{L}
\end{aligned}
$$

**Granger F-test** (predictive causality)

$$F = \frac{(RSS_R-RSS_U)/q}{RSS_U/(n-k_U)}$$

**Partial correlation** (remove a confounder Z)

$$r_{XY\cdot Z} = \frac{r_{XY}-r_{XZ}\,r_{YZ}}{\sqrt{(1-r_{XZ}^2)(1-r_{YZ}^2)}}$$

```quiz
Q: In R² = 1 − SSE/SST, what does an R² of 0.90 mean?
- The model is 90% sure it will pass the exam
- 90% of the variation in Y is explained by the model *
- 90% of the data points sit exactly on the line
? **R²** is the **share of variance in Y explained** by the model. Adjusted R² adds a penalty for useless extra predictors.

Q: VIF_j = 1/(1 − R_j²) comes out as 43. What is it warning you about?
- Your laptop battery is at 43%, charge before load-shedding
- Very high load on Pulchowk road today
- Severe multicollinearity: X_j is almost explained by the other predictors *
? **VIF > 10** means **severe multicollinearity**. The predictor is nearly a copy of the others, so its β becomes unstable.
```

---

## 🗓️ Suggested 7-day revision plan

| Day | Do | Then practise |
|---|---|---|
| 1 | 01 fully (KDD, data types, preprocessing) | 01 §5 numericals; Set B 1b strategy |
| 2 | 02 §1–3 (types, distributions, Pearson) | 02 §6.1–6.6 |
| 3 | 02 §4–5 (χ², t, p-value) | 02 §6.3, §6.7; Assignment 1 theory |
| 4 | 03 §1–4 (OLS, R², VIF) | 03 §2.5, §3.4, §4.5 |
| 5 | 03 §5–6 (N-W, PCA) | all N-W numericals; 2-D PCA |
| 6 | 04 (trees, logistic, importance, K-means) | 04 §3.6–3.8, §4.7, §6.6–6.9 |
| 7 | 05 (stationarity, ARIMA, AIC/BIC, causality) + 06 | Solve the 2025 Spring paper timed (3 h) using 06 §3 |

**Exam-writing tips:** define every symbol (SSE vs SSR naming differs between books); draw a diagram for every theory answer (KDD flow, tree, scatter plot, ACF bars, DAG); state H₀/H₁, α, df, critical value and a one-line conclusion for every test; for numericals, show a table of intermediate values. Examiners give step marks.
```quiz
Q: What is the best final step of the 7-day revision plan?
- Sleep for 7 days and revise on exam morning
- Solve a full past paper timed (3 hours) *
- Read only the course map, five times, very slowly
? Finish with a **timed past paper** (2025 Spring, 3 h). Examiners give **step marks**, so practise showing formula → table → answer.
```
