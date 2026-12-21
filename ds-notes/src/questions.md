# Sample Questions — Model Sets A to D

> Four full model papers in the final-exam format. Try each set as a timed 3-hour paper, then use the **Revise** links under each question to check the matching notes.
>
> **Full marks** 100 · **Pass marks** 45 · **Time** 3 hrs · Attempt **all** questions (Q7: any two short notes). Figures in the margin show full marks.

## Set A

### Question 1

**a)** Explain the Knowledge Discovery in Databases (KDD) process with a neat diagram. Why is KDD regarded as an iterative process rather than a one-pass procedure? **[7]**

**b)** Differentiate between structured and unstructured data with suitable examples. An e-mail message contains both structured and unstructured components – identify them and suggest how each component should be stored and analysed. **[8]**

📖 **Revise:** 01 §2 · 01 §3

### Question 2

**a)** What are numeric and categorical variables? Explain their subtypes with two examples of each. Why should variables such as ZIP codes or 1–5 star product ratings be handled with caution during analysis? **[7]**

**b)** What is a binomial distribution? State the conditions under which it is applicable. A quality inspector randomly selects 8 items from a production line in which 10% of the items are defective. Find the probability that

- i) exactly 2 items are defective,
- ii) at most 1 item is defective.

Also find the mean and variance of the number of defective items. **[8]**

📖 **Revise:** 02 §1 · 02 §2.7

### Question 3

**a)** What is statistical significance? Explain the p-value and the t-value with their formulas and interpretation. Mention any two common misconceptions about the p-value. **[7]**

**b)** A survey of 200 students was conducted to find out whether the preferred learning mode depends on the faculty of the student. The results are given below:

| **Faculty** | **Online** | **Physical** | **Hybrid** |
|:---:|:---:|:---:|:---:|
| **Engineering** | 26 | 52 | 22 |
| **Management** | 46 | 36 | 18 |

Test whether the learning-mode preference is associated with the faculty using the chi-squared test at 5% level of significance. State the hypotheses clearly. *(The critical value of χ² with 2 degrees of freedom at α = 0.05 is 5.991.)* **[8]**

📖 **Revise:** 02 §5 · 02 §4.2 · 02 §6.3

### Question 4

**a)** Explain multivariate linear regression and state its assumptions. Using the matrix formulation **y** = **X**β + ε, derive the Ordinary Least Squares (OLS) estimator β̂ = (**X**<sup>T</sup>**X**)<sup>−1</sup>**X**<sup>T</sup>**y**. **[7]**

**b)** A company recorded its monthly sales (Y, in Rs. lakh) along with its expenditure on TV advertisement (X<sub>1</sub>, in Rs. lakh) and online advertisement (X<sub>2</sub>, in Rs. lakh) for five months:

| **Month** | **1** | **2** | **3** | **4** | **5** |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **X<sub>1</sub>** | 1 | 2 | 3 | 4 | 5 |
| **X<sub>2</sub>** | 1 | 3 | 4 | 5 | 6 |
| **Y** | 15 | 21 | 28 | 33 | 36 |

- i) Fit the model Y = β<sub>0</sub> + β<sub>1</sub>X<sub>1</sub> + β<sub>2</sub>X<sub>2</sub> using the matrix method of OLS estimation.
- ii) Interpret the estimated coefficients.
- iii) Predict the sales when X<sub>1</sub> = 6 and X<sub>2</sub> = 5. **[8]**

📖 **Revise:** 03 §2 · 03 §2.5

### Question 5

**a)** What is Principal Component Analysis (PCA)? Explain how PCA reduces the dimensionality of data and how it can be used as a tool for identifying latent variables, with a real-world example. **[7]**

**b)** You are given the following data:

| **x** | 1 | 2 | 3 | 4 | 5 |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **y** | 3 | 5 | 4 | 8 | 9 |

Assuming that there is an unknown functional relationship y = f(x), estimate the value of y at x = 3.5 using the Nadaraya-Watson regression estimator with the Gaussian kernel K(u) = (1/√(2π)) e<sup>−u²/2</sup>, where u = (x − x<sub>i</sub>)/h and bandwidth h = 1. How would the estimate behave if h were made very small or very large? **[8]**

📖 **Revise:** 03 §6.6 · 03 §5.6 · 03 §5.4

### Question 6

**a)** What is a decision tree? Explain its components (root node, internal node, branch and leaf node). How do pre-pruning and post-pruning help to avoid overfitting in decision trees? **[7]**

**b)** The past loan records of a bank are given below:

| **S.N.** | **Employment** | **Credit History** | **Owns House** | **Default** |
|:---:|:---:|:---:|:---:|:---:|
| 1 | Salaried | Good | Yes | No |
| 2 | Salaried | Good | No | No |
| 3 | Self-employed | Poor | No | Yes |
| 4 | Salaried | Poor | Yes | No |
| 5 | Self-employed | Good | No | No |
| 6 | Self-employed | Poor | Yes | Yes |
| 7 | Salaried | Poor | No | Yes |
| 8 | Self-employed | Good | Yes | No |
| 9 | Salaried | Good | No | No |
| 10 | Self-employed | Poor | No | Yes |

Using the CART algorithm with the Gini index, determine which attribute should be selected as the root node for predicting *Default*. Show the Gini index of the root and the weighted Gini index of each candidate split, and draw the resulting first level of the tree. **[8]**

📖 **Revise:** 04 §3.1 · 04 §3.5 · 04 §3.6

### Question 7

**Write short notes on (any two):** **[2×5 = 10]**

- a) Equal-width and equal-frequency discretization
- b) Zipf’s law
- c) Point-biserial correlation

📖 **Revise:** 01 §4.5 · 02 §2.8 · 02 §4.3

---

## Set B

### Question 1

**a)** Explain Knowledge Discovery in Databases (KDD). Describe each phase of the KDD process by taking the example of a supermarket that wants to discover the buying patterns of its customers from its sales database. **[7]**

**b)** What is data cleaning? Explain the techniques used for handling (i) missing values, (ii) noisy data and outliers, (iii) inconsistent data, and (iv) duplicate records, with suitable examples. **[8]**

📖 **Revise:** 01 §2 · 01 §4.2

### Question 2

**a)** What is an empirical distribution? How is the empirical distribution of numeric data and categorical data visualized? When should a histogram be preferred over a bar plot and vice versa? **[7]**

**b)** State Zipf’s law and explain why it is considered a special case of a power law. In a large Nepali news corpus, the most frequent word occurs 12,000 times. Assuming Zipf’s law with exponent s = 1, estimate the frequencies of the words of rank 2, 3, 4 and 6. What would the rank-frequency plot look like on a log-log scale? Mention one limitation of Zipf’s law. **[8]**

📖 **Revise:** 02 §2 · 02 §2.8

### Question 3

**a)** What is cross-tabulation? Explain how row/column percentages, the chi-squared test of independence and Cramér’s V are used to interpret the relationship between two categorical variables. **[7]**

**b)** The monthly advertising expenditure (X, in Rs. 10,000) and sales (Y, in Rs. lakh) of a shop for six months are given below:

| **X** | 2 | 4 | 5 | 7 | 8 | 10 |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Y** | 12 | 15 | 19 | 20 | 25 | 29 |

- i) Calculate the Pearson correlation coefficient between X and Y. Show all necessary intermediate steps.
- ii) Interpret the strength and direction of the relationship and support it with an appropriate plot.
- iii) Does a correlation coefficient close to zero always mean that two variables are unrelated? Justify with an example. **[8]**

📖 **Revise:** 02 §4.1 · 02 §4.2 · 02 §3.2 · 02 §3.4

### Question 4

**a)** What is multicollinearity? What problems does it create in a regression model? Explain how the Variance Inflation Factor (VIF) is computed and interpreted, and suggest remedies when high multicollinearity is found. **[7]**

**b)** A multivariate linear regression model with two predictors was fitted to 10 observations. The observed values (y) and the fitted values (ŷ) obtained from the model are:

| **Obs.** | **1** | **2** | **3** | **4** | **5** | **6** | **7** | **8** | **9** | **10** |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **y** | 12.0 | 15.5 | 14.0 | 18.5 | 21.0 | 19.5 | 24.0 | 23.5 | 27.0 | 25.0 |
| **ŷ** | 13.1 | 14.6 | 15.3 | 17.6 | 19.9 | 20.8 | 22.7 | 24.6 | 25.8 | 25.6 |

Calculate R-squared and Adjusted R-squared for the model and interpret them. Why is Adjusted R-squared preferred when comparing models having different numbers of predictors? **[8]**

📖 **Revise:** 03 §4 · 03 §3.4

### Question 5

**a)** Explain non-parametric regression and how it differs from linear (parametric) regression. Derive the Nadaraya-Watson kernel regression estimator for the conditional mean E[Y | X = x]. **[7]**

**b)** Consider the two-dimensional data points (2, 3), (3, 5), (4, 4), (5, 7) and (6, 6). Using the Principal Component Analysis (PCA) algorithm:

- i) compute the mean vector and the covariance matrix (use n − 1 as divisor),
- ii) find the eigenvalues and the eigenvector corresponding to the first principal component,
- iii) find the percentage of total variance explained by the first principal component, and
- iv) project the data point (2, 3) onto the first principal component. **[8]**

📖 **Revise:** 03 §5.1 · 03 §5.3 · 03 §6.7

### Question 6

**a)** Compare the ID3 and CART decision tree algorithms in terms of splitting criterion, structure of the tree, type of target variable and pruning. Explain entropy and Gini index as impurity measures with their formulas. **[7]**

**b)** The following table shows data of 10 students:

| **S.N.** | **Attendance** | **Prior Grade** | **Study Group** | **Pass** |
|:---:|:---:|:---:|:---:|:---:|
| 1 | High | A | Yes | Yes |
| 2 | High | B | No | Yes |
| 3 | Low | C | No | No |
| 4 | High | C | Yes | No |
| 5 | Low | B | Yes | Yes |
| 6 | Low | A | No | Yes |
| 7 | High | B | Yes | Yes |
| 8 | Low | C | Yes | No |
| 9 | High | C | No | No |
| 10 | Low | B | No | No |

Using the ID3 algorithm, compute the entropy of the dataset and the information gain of each attribute, and identify the root node of the decision tree. Is there any concern in ID3 when an attribute has many distinct values? Explain briefly. **[8]**

📖 **Revise:** 04 §3.5 · 04 §3.3 · 04 §3.9

### Question 7

**Write short notes on (any two):** **[2×5 = 10]**

- a) Data integration and ETL
- b) Exponential distribution and its memoryless property
- c) Normalization and encoding of categorical variables

📖 **Revise:** 01 §4.3 · 02 §2.4 · 01 §4.4

---

## Set C

### Question 1

**a)** Explain the Knowledge Discovery in Databases (KDD) process with a suitable diagram. Differentiate between KDD and data mining. **[7]**

**b)** Why is data transformation required before analysis? Explain min-max normalization, z-score standardization, log transformation and encoding of categorical variables with examples. Also differentiate between supervised and unsupervised discretization. **[8]**

📖 **Revise:** 01 §2.6 · 01 §4.4 · 01 §4.5

### Question 2

**a)** Differentiate between discrete and continuous numeric variables, and between nominal and ordinal categorical variables, with examples. How does the type of a variable influence the choice of statistical method, preprocessing technique and visualization? **[7]**

**b)** What is an exponential distribution? Write its probability density function, cumulative distribution function, mean and memoryless property. Calls arrive at a college help desk independently at an average rate of 3 calls per hour. Find:

- i) the mean waiting time between two calls,
- ii) the probability that the next call arrives within 20 minutes,
- iii) the probability that no call arrives in the next 30 minutes, and
- iv) the probability that no call arrives in the next 30 minutes, given that no call has arrived in the last 20 minutes. **[8]**

📖 **Revise:** 02 §1 · 02 §2.4

### Question 3

**a)** Explain the Pearson correlation coefficient with its formula and assumptions. Why may Pearson correlation fail to capture non-linear relationships between variables? Explain with an appropriate example. **[7]**

**b)** Two sections of a course were taught using different teaching methods. The marks obtained by five randomly selected students from each section are:

| **Section** | **Marks** |
|:---:|:---:|
| **A (Lecture method)** | 62, 70, 68, 75, 65 |
| **B (Flipped classroom)** | 72, 80, 76, 85, 77 |

Using a two-sample t-test (assume equal variances), test whether the mean marks of the two sections differ significantly at 5% level of significance. State the hypotheses and your conclusion. *(The two-tailed critical value of t at α = 0.05 with 8 degrees of freedom is 2.306.)* **[8]**

📖 **Revise:** 02 §3.2 · 02 §3.4 · 02 §5.3

### Question 4

**a)** Define R-squared and Adjusted R-squared with their formulas. Why does R-squared never decrease when a new predictor is added to a model, and how does Adjusted R-squared overcome this limitation? **[7]**

**b)** Suppose that you are estimating a linear model y = a<sub>0</sub> + a<sub>1</sub>x<sub>1</sub> + a<sub>2</sub>x<sub>2</sub> + a<sub>3</sub>x<sub>3</sub>. To check for multicollinearity, you regressed x<sub>3</sub> on x<sub>1</sub> and x<sub>2</sub> using statistical software and obtained the following observed and fitted values of x<sub>3</sub>:

| **Obs.** | **1** | **2** | **3** | **4** | **5** | **6** | **7** | **8** |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **x<sub>3</sub>** | 6.2 | 7.0 | 8.4 | 7.8 | 9.5 | 8.0 | 10.4 | 9.1 |
| **Fitted x̂<sub>3</sub>** | 6.7 | 6.6 | 8.0 | 8.3 | 9.0 | 8.7 | 9.9 | 9.2 |

Calculate the Variance Inflation Factor (VIF) for x<sub>3</sub>. Interpret the result and suggest what should be done. **[8]**

📖 **Revise:** 03 §3 · 03 §4.5

### Question 5

**a)** Describe the mathematical formulation of Principal Component Analysis (PCA): standardization, covariance matrix, eigen-decomposition, selection of components using explained variance, and projection. How are the principal components interpreted? **[7]**

**b)** You are given the following data:

| **x** | 1 | 3 | 4 | 6 | 8 |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **y** | 10 | 14 | 13 | 19 | 22 |

Assuming that there is an unknown functional relationship y = f(x), estimate the value of y at x = 5 using the Nadaraya-Watson regression estimator with the Gaussian kernel K(u) = (1/√(2π)) e<sup>−u²/2</sup>, where u = (x − x<sub>i</sub>)/h and bandwidth h = 2. Explain how the choice of bandwidth affects the bias and variance of the estimate. **[8]**

📖 **Revise:** 03 §6.4 · 03 §6.6 · 03 §5.6 · 03 §5.4

### Question 6

**a)** Explain the CART (Classification and Regression Trees) algorithm. How does CART handle numeric attributes and regression problems? What is cost-complexity pruning? **[7]**

**b)** The following table shows data of 8 customers of a shop:

| **Customer** | **1** | **2** | **3** | **4** | **5** | **6** | **7** | **8** |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Age (years)** | 22 | 25 | 28 | 35 | 38 | 45 | 52 | 58 |
| **Membership** | No | Yes | No | Yes | No | Yes | No | No |
| **Buys** | No | Yes | No | Yes | Yes | Yes | No | No |

Using the Gini index, evaluate the candidate binary splits *Age ≤ 30*, *Age ≤ 40*, *Age ≤ 50* and *Membership*, and identify the best split for the root node of a CART tree for predicting *Buys*. **[8]**

📖 **Revise:** 04 §3.5 · 04 §3.7

### Question 7

**Write short notes on (any two):** **[2×5 = 10]**

- a) Handling missing values
- b) Binomial distribution
- c) One-way ANOVA

📖 **Revise:** 01 §4.2 · 02 §2.7 · 02 §4.3

---

## Set D

### Question 1

**a)** Explain the Knowledge Discovery in Databases (KDD) process. What is the role of data preprocessing within KDD, and what problems may arise if this step is skipped? **[7]**

**b)** What is data integration? Explain schema integration, entity resolution, redundancy and conflict resolution, and ETL. Illustrate with the example of merging the patient records of two branches of a hospital that store their data in different formats. **[8]**

📖 **Revise:** 01 §2 · 01 §4.1

### Question 2

**a)** What is a normal distribution? Write its probability density function and key properties, and state the empirical rule. If the marks of students in an examination are normally distributed with mean 60 and standard deviation 8, what percentage of students score between 44 and 76? How can the normality of a dataset be checked? **[7]**

**b)** Define a power-law distribution and give real-life examples of it. Why are power laws called heavy-tailed distributions? Compare their tail behaviour with the normal and exponential distributions, and explain how a log-log plot is used to identify a power law. If the probability of an event of size x follows P(x) = C x<sup>−2</sup>, how many times more likely is an event of size 10 than an event of size 100? **[8]**

📖 **Revise:** 02 §2.3 · 02 §2.5

### Question 3

**a)** How can the correlation between a numeric variable and a categorical variable be assessed? Explain the point-biserial correlation and one-way ANOVA with their formulas. **[7]**

**b)** A digital payment company surveyed 180 customers to find out whether the preferred mode of payment depends on age group. The results are given below:

| **Age Group** | **Digital Wallet** | **Cash** |
|:---:|:---:|:---:|
| **18–25** | 42 | 18 |
| **26–40** | 36 | 24 |
| **41 and above** | 30 | 30 |

Test whether the mode of payment is associated with the age group using the chi-squared test at 5% level of significance. State the hypotheses clearly. *(The critical value of χ² with 2 degrees of freedom at α = 0.05 is 5.991.)* **[8]**

📖 **Revise:** 02 §4.3 · 02 §4.2

### Question 4

**a)** A real-estate analyst fitted the following multivariate linear regression model using data of 50 houses in Kathmandu Valley:

Price = 25 + 0.9 × Area − 2.5 × Distance + 4 × Bedrooms

where Price is in Rs. lakh, Area is in square metres and Distance (to the city centre) is in km. The model has R² = 0.82 and Adjusted R² = 0.81, and the VIF values of Area, Distance and Bedrooms are 7.8, 1.3 and 8.1 respectively. Interpret the coefficients, the fit statistics and the VIF values. What would you recommend to improve the model? **[7]**

**b)** The number of hours studied per day (X) and the marks obtained (Y) by five students are given below:

| **X** | 2 | 4 | 6 | 8 | 10 |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **Y** | 52 | 57 | 65 | 70 | 81 |

- i) Write the design matrix and estimate the regression model Y = β<sub>0</sub> + β<sub>1</sub>X using β̂ = (**X**<sup>T</sup>**X**)<sup>−1</sup>**X**<sup>T</sup>**y**.
- ii) Calculate R-squared and Adjusted R-squared for the model.
- iii) Predict the marks of a student who studies 7 hours per day. **[8]**

📖 **Revise:** 03 §4.7 · 03 §2.5 · 03 §3

### Question 5

**a)** What is the role of bandwidth in Nadaraya-Watson kernel regression? Explain the effect of a very small and a very large bandwidth in terms of bias and variance, and describe the rule-of-thumb, cross-validation and plug-in methods of selecting the bandwidth. **[7]**

**b)** Consider the two-dimensional data points (1, 2), (2, 3), (3, 3), (4, 5) and (5, 7). Using the Principal Component Analysis (PCA) algorithm:

- i) compute the mean vector and the covariance matrix (use n − 1 as divisor),
- ii) find the eigenvalues and the eigenvector corresponding to the first principal component,
- iii) find the percentage of total variance explained by the first principal component, and
- iv) project the data point (5, 7) onto the first principal component. **[8]**

📖 **Revise:** 03 §5.4 · 03 §5.5 · 03 §6.7

### Question 6

**a)** Explain entropy and information gain. Describe the steps of the ID3 algorithm for building a decision tree. Write the advantages and limitations of decision trees. **[7]**

**b)** The following table shows data of 10 customers of a telecom company:

| **S.N.** | **Contract** | **Complaint** | **Usage** | **Churn** |
|:---:|:---:|:---:|:---:|:---:|
| 1 | Monthly | Yes | Low | Yes |
| 2 | Monthly | No | Low | Yes |
| 3 | Yearly | No | High | No |
| 4 | Monthly | Yes | Medium | Yes |
| 5 | Yearly | Yes | Low | No |
| 6 | Yearly | No | Medium | No |
| 7 | Monthly | No | High | No |
| 8 | Monthly | Yes | High | Yes |
| 9 | Yearly | No | Low | No |
| 10 | Monthly | No | Medium | No |

Using the ID3 algorithm, compute the information gain of each attribute and select the root node of the decision tree for predicting *Churn*. Which branch of the root would require further splitting? Justify. **[8]**

📖 **Revise:** 04 §3.3 · 04 §3.9 · 04 §3.1

### Question 7

**Write short notes on (any two):** **[2×5 = 10]**

- a) Numeric-looking categorical variables
- b) Structured vs. unstructured data
- c) Gini index in CART

📖 **Revise:** 02 §1 · 01 §3 · 04 §3.3
