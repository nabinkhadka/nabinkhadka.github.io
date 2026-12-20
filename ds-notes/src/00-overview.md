# Start Here — Course Map, Formula Sheet & Revision Plan

Data Science & Analytics (PU, BE IT/CE/SE, Semester VI, CMP 360). These notes follow the syllabus unit by unit. Each chapter has theory, diagrams, fully solved numericals and a quick revision sheet at the end.

**Symbols used in all chapters:** ⭐ / ★ = asked in past or model papers · ✅ = fully solved numerical · ⚠️ = common mistake (or an error found in some notes) · 📝 = examiner/teacher guidance.

**Exam source labels used in the question tables:**

| Label | Meaning |
|---|---|
| Model Q | PU model question paper |
| PU 2025 Spring / Spring 2025 | PU final exam, Spring 2025 |
| Set A / Set B / Set C | Important-question sets used for exam practice |
| TT / Cosmos TT | Term test |
| Preboard / pre-board | College pre-board exams (NCIT, EEC, COEM, etc.) |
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

---

## ⚠️ Errata: mistakes found in college notes (corrected in these files)

| Where | Printed | Correct | File |
|---|---|---|---|
| COEM/NEC Pearson (X = 10…19, Y = 5…25) | r = 0.063 / 0.064 | **r = 0.996** (Σxy = 1220, not 1103) | 02 §6.8 |
| NCIT χ² (gender × preference) | 9.52 | **4.76** | 02 §4.2 |
| NCIT one-sample t-test | x̄ = 3.86, t = 4.91 | **x̄ = 3.66, t = 4.60** | 02 §5.3 |
| NCIT one-way ANOVA | SSB 264.67, SSW 48.75 | **SSB 248, SSW 54.25, F = 20.57** | 02 §4.3 |
| NCIT point-biserial | 0.82 | **0.912** | 02 §4.3 |
| NCIT OLS (5 students) | Ŷ = 35 + 10X₁ + 5X₂ | **Ŷ = 41.67 + 12.33X₁ − 3.33X₂** | 03 §2.5 |
| NCIT OLS (3 observations) | 2 + X₁ + 2X₂ | **2 + 2.667X₁ + 0.667X₂** (exact fit) | 03 §2.5 |
| Everest multiple-regression handout | R² = 0.89; "reject H₀" at p = 0.70 | **R² ≈ 0.21**; p = 0.70 → **fail to reject** | 03 §2.5 |
| COEM PCA (2,4), (3,6), (4,8), (5,10) | var = 1.83, λ = 8.37 and 0.14 | **var = 1.667, λ = 8.33 and 0** (perfectly collinear) | 03 §6.7 |
| PEC fitted-model R² example | R² = 2.01 | Model is not OLS: **R² = −0.40** | 03 §3.5 |
| COEM mall K-means | customer 2 → cluster 2 | 42.0 < 43.1 → **cluster 1** | 04 §6.9 |
| NCIT N-W comparison (linear fit at 2.5) | 3.5 | **2.85** | 03 §5.6 |
| Everest shoe-size matrix | r(age, shoe) = 0.92 | Data give **0.953**; the conclusion (spurious) is unchanged | 05 §9.2 |

---

## 🧮 Master formula sheet

### Unit 1
| Formula | Meaning |
|---|---|
| Equal width: $w=\frac{\max-\min}{k}$ | k bins of equal width |
| Equal frequency: n/k values per bin (after sorting) | quantile bins |
| Min-max: $x'=\frac{x-\min}{\max-\min}(new_{max}-new_{min})+new_{min}$ | rescale to [0, 1] |
| Z-score: $z=\frac{x-\bar x}{s}$ | mean 0, SD 1 (examiner used **s with n − 1**) |
| Decimal scaling: $x'=x/10^j$ | smallest j with max\|x'\| < 1 |
| IQR rule: outlier if $x<Q_1-1.5\,IQR$ or $x>Q_3+1.5\,IQR$ | outlier detection |

### Unit 2
| Formula | Meaning |
|---|---|
| Normal: $f(x)=\frac{1}{\sigma\sqrt{2\pi}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}$ | bell curve, 68-95-99.7 |
| Exponential: $f(x)=\lambda e^{-\lambda x}$, mean = SD = 1/λ, $P(X>x)=e^{-\lambda x}$ | waiting times, memoryless |
| Power law: $p(x)=\frac{\alpha-1}{x_{min}}\left(\frac{x}{x_{min}}\right)^{-\alpha}$; log–log straight line | heavy tail |
| Binomial: $P(k)=\binom nk p^k(1-p)^{n-k}$, mean np, variance np(1−p) | # successes |
| Poisson: $P(k)=e^{-\lambda}\lambda^k/k!$, mean = variance = λ | counts per interval |
| Zipf: $f(r)\propto 1/r^{s}$ (s ≈ 1) | rank–frequency |
| Pearson: $r=\frac{\sum(x-\bar x)(y-\bar y)}{\sqrt{\sum(x-\bar x)^2\sum(y-\bar y)^2}}=\frac{n\sum xy-\sum x\sum y}{\sqrt{[n\sum x^2-(\sum x)^2][n\sum y^2-(\sum y)^2]}}$ | linear association |
| Spearman: $\rho=1-\frac{6\sum d^2}{n(n^2-1)}$ | rank (monotonic) |
| χ²: $E_{ij}=\frac{R_iC_j}{N}$, $\chi^2=\sum\frac{(O-E)^2}{E}$, df = (r−1)(c−1) | independence test |
| Cramér's V: $\sqrt{\chi^2/(n\cdot\min(r-1,c-1))}$ | strength (0–1) |
| One-sample t: $t=\frac{\bar x-\mu_0}{s/\sqrt n}$, df = n − 1 | mean test |
| Two-sample (pooled) t: $t=\frac{\bar x_1-\bar x_2}{s_p\sqrt{1/n_1+1/n_2}}$ | compare 2 means |
| Point-biserial: $r_{pb}=\frac{M_1-M_0}{s_n}\sqrt{pq}$ | numeric × binary |
| ANOVA: $F=\frac{SSB/(k-1)}{SSW/(N-k)}$ | numeric × 3+ groups |
| Test of r: $t=r\sqrt{\frac{n-2}{1-r^2}}$ | is r significant? |

### Unit 3
| Formula | Meaning |
|---|---|
| $\mathbf y=X\boldsymbol\beta+\boldsymbol\varepsilon$, $\hat{\boldsymbol\beta}=(X^TX)^{-1}X^T\mathbf y$ | OLS (X has a column of 1s) |
| 2×2 inverse: $\begin{bmatrix}a&b\\c&d\end{bmatrix}^{-1}=\frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$ | hand inversion |
| Simple LR: $\beta_1=\frac{S_{xy}}{S_{xx}}$, $\beta_0=\bar y-\beta_1\bar x$ | shortcut |
| SST = SSR + SSE; $R^2=1-\frac{SSE}{SST}$ | fit |
| $\bar R^2=1-(1-R^2)\frac{n-1}{n-p-1}$ | penalised fit (p = # predictors) |
| $VIF_j=\frac{1}{1-R_j^2}$; > 5 is a concern, > 10 is severe | multicollinearity |
| $\hat m(x)=\frac{\sum K\left(\frac{x-x_i}{h}\right)y_i}{\sum K\left(\frac{x-x_i}{h}\right)}$, Gaussian $K(u)=e^{-u^2/2}$ (constant cancels) | Nadaraya–Watson |
| Silverman: $h=1.06\,\hat\sigma\,n^{-1/5}$ (or $0.9\min(\hat\sigma, IQR/1.34)n^{-1/5}$) | rule-of-thumb bandwidth |
| LOOCV: $CV(h)=\frac1n\sum(y_i-\hat m_{-i}(x_i))^2$ | data-driven bandwidth |
| PCA: $\Sigma\mathbf v=\lambda\mathbf v$; 2×2: $\lambda^2-(\text{tr})\lambda+\det=0$; variance explained = $\lambda_k/\sum\lambda$ | principal components |

### Unit 4
| Formula | Meaning |
|---|---|
| Entropy $=-\sum p_i\log_2p_i$; Gini $=1-\sum p_i^2$; Error $=1-\max p_i$ | impurity |
| Gain $=I(parent)-\sum\frac{N_j}{N}I(child_j)$; Gain ratio = Gain / SplitInfo | split choice |
| Logit: $\ln\frac{p}{1-p}=\beta_0+\beta^Tx$, $p=\frac{1}{1+e^{-(\beta_0+\beta^Tx)}}$; odds ratio = $e^{\beta_j}$ | logistic |
| Accuracy, Precision = TP/(TP+FP), Recall = TP/(TP+FN), F1 = 2PR/(P+R) | metrics |
| Permutation importance = error(permuted Xⱼ) − error(original) | variable importance |
| PDP: $\hat f_j(v)=\frac1n\sum_i \hat f(v, x_{i,-j})$ | partial dependence |
| Minkowski $d=(\sum\|x_i-y_i\|^p)^{1/p}$ (p = 1 Manhattan, p = 2 Euclidean) | distance |
| Gower: $d=\frac1p\sum d_j$, numeric $d_j=\|x-y\|/range$, categorical 0/1 | mixed distance |
| K-means SSE = $\sum_k\sum_{x\in C_k}\|x-\mu_k\|^2$ | objective |

### Unit 5
| Formula | Meaning |
|---|---|
| $r_k=\frac{\sum_{t=k+1}^n(x_t-\bar x)(x_{t-k}-\bar x)}{\sum_{t=1}^n(x_t-\bar x)^2}$ | autocorrelation at lag k |
| Weak stationarity: constant mean, constant variance, Cov depends only on lag | requirement |
| $\nabla x_t=x_t-x_{t-1}$; $\nabla^d$ = d-th difference (ARIMA's d) | differencing |
| AR(p): $X_t=c+\sum\phi_iX_{t-i}+\varepsilon_t$; AR(1) stationary iff \|φ\| < 1, mean c/(1−φ) | autoregressive |
| MA(q): $X_t=\mu+\varepsilon_t+\sum\theta_j\varepsilon_{t-j}$ | moving average |
| ARIMA(p, d, q): ARMA(p, q) on $\nabla^dX_t$ | integrated |
| AIC = 2k − 2 ln L̂; BIC = k ln n − 2 ln L̂ (choose minimum) | lag/model selection |
| Granger F: $F=\frac{(RSS_R-RSS_U)/q}{RSS_U/(n-k_U)}$ | predictive causality |
| Partial r: $r_{XY\cdot Z}=\frac{r_{XY}-r_{XZ}r_{YZ}}{\sqrt{(1-r_{XZ}^2)(1-r_{YZ}^2)}}$ | remove confounder |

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
| 7 | 05 (stationarity, ARIMA, AIC/BIC, causality) + 06 | Solve the 2025 Spring paper timed (3 h) using 06 §D |

**Exam-writing tips:** define every symbol (SSE vs SSR naming differs between colleges); draw a diagram for every theory answer (KDD flow, tree, scatter plot, ACF bars, DAG); state H₀/H₁, α, df, critical value and a one-line conclusion for every test; for numericals, show a table of intermediate values. Examiners give step marks.
