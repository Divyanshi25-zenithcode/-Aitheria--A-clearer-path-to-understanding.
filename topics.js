/**
 * Reviewed introductory Machine Learning curriculum data for Aitheria.
 * Every video title and YouTube ID is explicitly verified; if video.youtubeId is null,
 * the UI renders a clearly labeled developer placeholder rather than inventing a link.
 */

export const FLOW_STEPS = [
  { id: 'topic', label: 'Topic' },
  { id: 'checkin', label: 'Check-in' },
  { id: 'lesson', label: 'Lesson' },
  { id: 'video', label: 'Video' },
  { id: 'visualizer', label: 'Visualizer' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'results', label: 'Results' },
];

export const TOPICS = [
  {
    id: 'linear-regression',
    title: 'Linear Regression',
    shortDesc: 'Fit a straight line to predict a continuous number, such as exam score from study hours.',
    level: 'Foundations',
    estimatedMinutes: '8 min',
    icon: '📈',
    keywords: ['linear', 'regression', 'line', 'slope', 'intercept', 'ols', 'mse', 'predict', 'continuous'],
    diagnostic: {
      intro: 'Three quick questions help Aitheria adapt the explanation and examples to what you already know.',
      questions: [
        {
          id: 'lr-d1',
          prompt: 'How comfortable are you with straight-line equations like y = mx + b?',
          type: 'confidence',
          options: [
            { id: 'new', label: 'Brand new — I could use a gentle refresher from scratch.', level: 'beginner' },
            { id: 'some', label: 'Somewhat familiar — I remember y = mx + b, but not how ML fits it.', level: 'intermediate' },
            { id: 'ready', label: 'Comfortable — show me how residuals and best fit work.', level: 'advanced' },
          ],
        },
        {
          id: 'lr-d2',
          prompt: 'In the prediction formula ŷ = 5x + 40 (where x = study hours and ŷ = predicted exam score), what does the 5 represent?',
          type: 'concept',
          targetMisconception: 'slope-intercept',
          options: [
            { id: 'a', label: 'The predicted score when you study 0 hours.', isCorrect: false, flag: 'slope-intercept' },
            { id: 'b', label: 'How many extra points the predicted score rises for each additional study hour.', isCorrect: true },
            { id: 'c', label: 'The total number of students in the dataset.', isCorrect: false, flag: 'slope-intercept' },
          ],
        },
        {
          id: 'lr-d3',
          prompt: 'How does linear regression decide which straight line is the "best" fit for scattered data points?',
          type: 'concept',
          targetMisconception: 'residuals-mse',
          options: [
            { id: 'a', label: 'It connects only the first point and the last point.', isCorrect: false, flag: 'residuals-mse' },
            { id: 'b', label: 'It minimizes the squared vertical distances (errors) between the actual points and the line.', isCorrect: true },
            { id: 'c', label: 'It picks whichever line passes through the origin (0, 0).', isCorrect: false, flag: 'residuals-mse' },
          ],
        },
      ],
    },
    lesson: {
      summaryByLevel: {
        beginner: 'We will build from everyday intuition: turning a scatter of examples into a single straight trend line, unpacking slope and intercept step by step.',
        intermediate: 'Since you know y = mx + b, we will focus on how machine learning learns m and b from data by shrinking prediction errors.',
        advanced: 'We will move briskly through the line equation and spend more focus on residual errors, Mean Squared Error (MSE), and sensitivity to outliers.',
      },
      misconceptionCallouts: {
        'slope-intercept': {
          title: 'Targeted Clarifier: Slope vs. Intercept',
          body: 'It is very common to swap these two! In ŷ = mx + b: the intercept (b) is your starting value when x = 0 (where the line crosses the vertical axis). The slope (m) is the rate of change—how much ŷ changes every time x increases by 1.',
          quickCheck: {
            prompt: 'Quick check: If predicted price (in $k) is ŷ = 120x + 50 where x is bedrooms, what is 50?',
            options: [
              'The base price ($50k) before counting bedrooms (the intercept).',
              'The extra price added per bedroom (the slope).',
            ],
            correctIndex: 0,
            explanation: 'Yes! 50 is the intercept (when x = 0), while 120 is the slope—each additional bedroom adds $120k in this simple model.',
          },
        },
        'residuals-mse': {
          title: 'Targeted Clarifier: Why Squared Residuals Matter',
          body: 'A best-fit line rarely hits every point exactly, and it does not have to pass through (0, 0). Instead, we measure each vertical miss—called a residual (actual y − predicted ŷ)—square it so positive and negative misses do not cancel out, and pick the line with the smallest average squared error.',
          quickCheck: {
            prompt: 'Quick check: If one point is 3 units above the line (+3) and another is 3 units below (-3), what happens if we just add raw errors without squaring?',
            options: [
              'They cancel out to 0, making a bad line look error-free.',
              'The total error becomes 18.',
            ],
            correctIndex: 0,
            explanation: 'Exactly! Squaring (+3)² + (−3)² = 9 + 9 = 18 ensures misses in either direction count.',
          },
        },
      },
      sections: [
        {
          heading: '1. The Core Idea',
          body: 'Linear regression predicts a continuous number (like temperature, house price, or test score) by finding the straight line that best summarizes the relationship between an input feature (x) and an output target (y).',
        },
        {
          heading: '2. Anatomy of the Prediction Line',
          body: 'We write the model as ŷ = m·x + b (often written in ML as ŷ = w·x + b). Here ŷ ("y-hat") is the model’s prediction, x is the input, m (or w) is the slope (weight), and b is the intercept (bias).',
          definitions: [
            { term: 'Slope (m or w)', meaning: 'How much the predicted output changes when input x increases by 1 unit.' },
            { term: 'Intercept (b)', meaning: 'The baseline prediction when x equals 0.' },
            { term: 'Residual (e)', meaning: 'Actual value minus predicted value: y − ŷ (the vertical gap to the line).' },
            { term: 'Mean Squared Error (MSE)', meaning: 'The average of all squared residuals—our scorecard for how well the line fits.' },
          ],
        },
        {
          heading: '3. Concrete Everyday Example',
          body: 'Imagine tracking 5 students’ weekly study hours and quiz scores. As hours go up, scores tend to rise. Instead of memorizing every student, linear regression learns one line—say ŷ = 6x + 52—so you can estimate a reasonable score for any new number of study hours.',
        },
      ],
      workedExample: {
        title: 'Worked Example: Predicting a Quiz Score',
        intro: 'Suppose our fitted model for study hours (x) to quiz score (ŷ) is:',
        formula: 'ŷ = 6x + 52',
        steps: [
          'Pick an input: A student studies x = 4 hours.',
          'Multiply by the slope: 6 × 4 = 24 points gained from studying.',
          'Add the intercept: 24 + 52 = 76 predicted score (ŷ = 76).',
          'Compare with reality: Suppose the student actually scored y = 80.',
          'Compute the residual: y − ŷ = 80 − 76 = +4 points (the actual score was 4 points above the line).',
          'Square the residual for MSE: 4² = 16. Averaging squared residuals across all students gives the MSE.',
        ],
      },
    },
    video: {
      title: 'Linear Regression, Clearly Explained!!!',
      channel: 'StatQuest with Josh Starmer',
      youtubeId: 'nk2CQITm_eo',
      url: 'https://www.youtube.com/watch?v=nk2CQITm_eo',
      watchFor: [
        'Notice how the vertical distance from each data point to the line is squared before summing.',
        'Pay attention to how R² compares our fitted line against simply predicting the average y.',
      ],
    },
    visualizer: {
      type: 'linear-regression',
      title: 'Interactive Best-Fit Line Explorer',
      instructions: 'Click anywhere on the chart to add a point, drag existing points to move them, or load a sample dataset. Watch how the slope, intercept, and MSE update instantly.',
    },
    quiz: [
      {
        id: 'lr-q1',
        kind: 'mcq',
        concept: 'Slope & Intercept',
        prompt: 'A café models daily iced-coffee sales (cups) from outside temperature (°C) as ŷ = 4x + 20. What does the number 4 tell us?',
        hint: 'Look at what multiplies the input x—each +1°C changes ŷ by that amount.',
        options: [
          'The café sells 4 cups when the temperature is 0°C.',
          'For every 1°C increase in temperature, predicted sales rise by 4 cups.',
          'Temperature increases by 4°C for every cup sold.',
          'The maximum prediction error is 4 cups.',
        ],
        correctIndex: 1,
        criteria: 'Identifies 4 as the slope (rate of change in ŷ per +1 unit of x).',
        feedback: {
          correct: 'Spot on! The coefficient multiplying x is the slope: each +1°C adds 4 predicted cups.',
          incorrect: 'Not quite—20 is the baseline at x = 0 (intercept). The number multiplying x (4) is the slope: +4 predicted cups for each +1°C.',
        },
      },
      {
        id: 'lr-q2',
        kind: 'mcq',
        concept: 'Residuals & MSE',
        prompt: 'For a data point where the actual score is 72 and the model predicts 78, what is the residual (y − ŷ) and its squared error?',
        hint: 'Subtract predicted from actual first: 72 − 78, then square that result.',
        options: [
          'Residual = +6, squared error = 36',
          'Residual = −6, squared error = −36',
          'Residual = −6, squared error = 36',
          'Residual = 6, squared error = 12',
        ],
        correctIndex: 2,
        criteria: 'Computes y − ŷ = −6 and (−6)² = +36.',
        feedback: {
          correct: 'Nicely done! 72 − 78 = −6, and squaring a negative number gives +36.',
          incorrect: 'Remember: residual = actual − predicted = 72 − 78 = −6, and (−6) × (−6) = +36 (squares are always non-negative).',
        },
      },
      {
        id: 'lr-q3',
        kind: 'mcq',
        concept: 'Outliers & Sensitivity',
        prompt: 'Why can a single extreme outlier far above the trend strongly pull a standard linear regression line toward it?',
        hint: 'Think about what happens to a large residual when you square it.',
        options: [
          'Because squaring residuals makes large errors grow quadratically, giving outliers heavy weight.',
          'Because linear regression ignores all points near the middle.',
          'Because outliers automatically change the intercept to 0.',
          'Because R² becomes negative whenever an outlier exists.',
        ],
        correctIndex: 0,
        criteria: 'Recognizes that squaring residuals amplifies large errors quadratically.',
        feedback: {
          correct: 'Exactly right! A residual that is 10× larger produces a squared error that is 100× larger, pulling the line to reduce that huge penalty.',
          incorrect: 'Think about the MSE formula: errors are squared. An error of 10 becomes 100, so the model tilts noticeably to shrink that big squared penalty.',
        },
      },
      {
        id: 'lr-q4',
        kind: 'mcq',
        concept: 'When Linear Regression Fits',
        prompt: 'Which prediction task is the best match for simple linear regression?',
        hint: 'Linear regression predicts a continuous numerical value from a linear trend.',
        options: [
          'Sorting incoming emails into Spam vs. Not Spam.',
          'Estimating a person’s height from their shoe size when the scatter follows a roughly straight trend.',
          'Grouping unlabeled music tracks into 5 mood clusters.',
          'Fitting a tight U-shaped parabola where values go down then back up.',
        ],
        correctIndex: 1,
        criteria: 'Matches linear regression to continuous numerical output with an approximately linear relationship.',
        feedback: {
          correct: 'Yes! Predicting a continuous measurement (height) from a roughly straight-line trend is classic linear regression.',
          incorrect: 'Spam vs. Not Spam is classification, grouping unlabeled tracks is clustering, and a U-shape is non-linear. Height from shoe size is a continuous linear trend.',
        },
      },
      {
        id: 'lr-q5',
        kind: 'short',
        concept: 'Explaining Best Fit',
        prompt: 'In your own words (1–3 sentences), explain what "best fit" means in linear regression and why we square the residuals instead of just adding them up.',
        hint: 'Mention minimizing the vertical errors (residuals) and why positive and negative errors would otherwise cancel out.',
        placeholder: 'Write your explanation here...',
        rubric: {
          summary: 'Must mention (1) choosing a line that minimizes distance/error/residuals to the points, and (2) squaring prevents positive/negative misses from canceling (and penalizes large misses).',
          criteriaGroups: [
            {
              label: 'Mentions minimizing distance, error, or residuals between points and the line',
              keywords: ['minimiz', 'smallest', 'error', 'residual', 'distance', 'gap', 'close', 'mse'],
            },
            {
              label: 'Explains why squaring is used (prevents +/− canceling or keeps errors positive)',
              keywords: ['cancel', 'positive', 'negative', 'sign', 'penaliz', 'square'],
            },
          ],
          sampleAnswer: 'A best-fit line is the straight line that minimizes the overall vertical prediction errors (residuals) across all data points. We square the residuals so points above (+) and below (−) the line do not cancel each other out, and so larger misses are penalized more strongly.',
        },
      },
    ],
    nextTopicId: 'gradient-descent',
    teacherData: {
      cohortSize: 42,
      completionRate: 88,
      avgScorePct: 78,
      avgMinutes: 9.4,
      stickingPoints: [
        { concept: 'Slope vs. Intercept', missRate: 36, note: 'Learners frequently swap the baseline value (b) and the per-unit rate (m) in word problems.' },
        { concept: 'Outliers & Squared Error', missRate: 31, note: 'Some learners assume outliers are ignored automatically by OLS.' },
        { concept: 'Residual Sign', missRate: 22, note: 'Confusion between y − ŷ and ŷ − y when the point lies below the line.' },
      ],
    },
  },

  {
    id: 'gradient-descent',
    title: 'Gradient Descent',
    shortDesc: 'Take smart downhill steps along a loss curve to find the model parameters with the lowest error.',
    level: 'Optimization',
    estimatedMinutes: '9 min',
    icon: '⛰️',
    keywords: ['gradient', 'descent', 'learning rate', 'alpha', 'loss', 'cost', 'derivative', 'minimum', 'optimize'],
    diagnostic: {
      intro: 'Let’s check your current intuition about loss curves and step sizes so we pitch the lesson just right.',
      questions: [
        {
          id: 'gd-d1',
          prompt: 'How familiar are you with the idea of a slope (or derivative) on a curved graph?',
          type: 'confidence',
          options: [
            { id: 'new', label: 'New to me — explain slope on a curve without heavy calculus.', level: 'beginner' },
            { id: 'some', label: 'I know slope means steepness, and want to see how ML uses it.', level: 'intermediate' },
            { id: 'ready', label: 'Comfortable with derivatives — focus on learning rate behavior.', level: 'advanced' },
          ],
        },
        {
          id: 'gd-d2',
          prompt: 'Imagine standing on a foggy hill trying to reach the lowest valley. If the ground slopes upward to your right (positive slope), which way should you step to go downhill?',
          type: 'concept',
          targetMisconception: 'step-direction',
          options: [
            { id: 'a', label: 'Step to the right (in the same direction as the positive slope).', isCorrect: false, flag: 'step-direction' },
            { id: 'b', label: 'Step to the left (opposite the positive slope).', isCorrect: true },
            { id: 'c', label: 'Stay still — positive slope means you are already at the bottom.', isCorrect: false, flag: 'step-direction' },
          ],
        },
        {
          id: 'gd-d3',
          prompt: 'What usually happens if your step size (learning rate) is set way too high?',
          type: 'concept',
          targetMisconception: 'learning-rate',
          options: [
            { id: 'a', label: 'You reach the exact bottom in 1 step every time.', isCorrect: false, flag: 'learning-rate' },
            { id: 'b', label: 'You jump past the bottom to the opposite wall, bouncing or even climbing higher.', isCorrect: true },
            { id: 'c', label: 'The curve turns into a straight horizontal line.', isCorrect: false, flag: 'learning-rate' },
          ],
        },
      ],
    },
    lesson: {
      summaryByLevel: {
        beginner: 'We will use the foggy-hill analogy and plain numbers—no calculus proofs needed—to show how models improve step by step.',
        intermediate: 'We will connect steepness on the loss curve directly to the parameter update rule and watch how step size controls convergence.',
        advanced: 'We will keep intuition tight and emphasize update magnitude, vanishing slopes near the minimum, and oscillation when α is too large.',
      },
      misconceptionCallouts: {
        'step-direction': {
          title: 'Targeted Clarifier: Why We Subtract the Slope',
          body: 'Slope points uphill! If the slope is +6 (rising to the right), going right takes you higher, so downhill is to the left (−). That is why the update rule has a minus sign: w_new = w − α · slope.',
          quickCheck: {
            prompt: 'Quick check: At your current weight w, the slope of the loss curve is −4 (sloping down toward the right). Should w increase or decrease?',
            options: [
              'Increase w (subtracting a negative slope moves right, downhill).',
              'Decrease w (move left).',
            ],
            correctIndex: 0,
            explanation: 'Yes! w − α·(−4) = w + 4α, so w moves right toward the valley floor.',
          },
        },
        'learning-rate': {
          title: 'Targeted Clarifier: The Goldilocks Learning Rate (α)',
          body: 'The learning rate α scales how bold each step is. Too small means creeping along painfully slowly; too large means leaping right over the minimum and zig-zagging higher.',
          quickCheck: {
            prompt: 'Quick check: Your loss bounces wildly from 4 → 9 → 25 after each update. What should you adjust first?',
            options: [
              'Lower the learning rate α so steps stop overshooting.',
              'Increase the learning rate α.',
            ],
            correctIndex: 0,
            explanation: 'Right! Rising, oscillating loss is the classic sign that α is too large.',
          },
        },
      },
      sections: [
        {
          heading: '1. Why Models Need Gradient Descent',
          body: 'When a model starts, its weights are rough guesses with high prediction error (loss). Gradient descent is an iterative recipe that nudges each weight slightly in the direction that reduces the loss.',
        },
        {
          heading: '2. The Update Rule in Plain English',
          body: 'At the current parameter w, we check the slope (gradient) of the loss curve. Then we take a step opposite the slope, scaled by a small positive number called the learning rate (α).',
          definitions: [
            { term: 'Loss / Cost J(w)', meaning: 'A single score measuring how wrong the model currently is—lower is better.' },
            { term: 'Gradient (slope)', meaning: 'How steep the loss curve is at w, and which direction slopes uphill.' },
            { term: 'Learning Rate (α)', meaning: 'Step-size multiplier controlling how far you move on each iteration.' },
            { term: 'Minimum', meaning: 'The bottom of the valley where the slope hits 0 and loss is smallest.' },
          ],
        },
        {
          heading: '3. Why Steps Shrink Naturally Near the Bottom',
          body: 'Notice a neat built-in feature: far up the hill, the slope is steep, so updates are larger. As you get close to the flat bottom of the valley, the slope approaches 0, so steps automatically become tiny and gentle.',
        },
      ],
      workedExample: {
        title: 'Worked Example: Two Steps Down a Simple Valley',
        intro: 'Consider the loss curve J(w) = (w − 3)² + 1. Its lowest point is at w = 3, and its slope at any w is 2·(w − 3). Let’s start at w = 7 with learning rate α = 0.2.',
        formula: 'w_new = w − α · 2(w − 3)',
        steps: [
          'Start at w₀ = 7. Loss J(7) = (7 − 3)² + 1 = 17.',
          'Compute slope at w₀ = 7: slope = 2·(7 − 3) = +8 (steeply uphill to the right).',
          'Step 1 update: w₁ = 7 − 0.2 × 8 = 7 − 1.6 = 5.4. New loss J(5.4) = (2.4)² + 1 = 6.76 (big drop!).',
          'Compute slope at w₁ = 5.4: slope = 2·(5.4 − 3) = +4.8 (gentler now).',
          'Step 2 update: w₂ = 5.4 − 0.2 × 4.8 = 5.4 − 0.96 = 4.44. New loss J(4.44) = 3.07.',
          'Each step moves smoothly closer to w = 3 without overshooting!',
        ],
      },
    },
    video: {
      title: 'Gradient Descent, Step-by-Step',
      channel: 'StatQuest with Josh Starmer',
      youtubeId: 'sDv4f4s2SB8',
      url: 'https://www.youtube.com/watch?v=sDv4f4s2SB8',
      watchFor: [
        'Watch how step size equals slope × learning rate, shrinking as the point nears the minimum.',
        'Notice what happens when the slope reaches zero at the bottom of the curve.',
      ],
    },
    visualizer: {
      type: 'gradient-descent',
      title: 'Interactive Loss Valley & Learning Rate Simulator',
      instructions: 'Adjust the learning rate (α) and starting weight, then click "Take 1 Step" or "Auto-Run" to watch the ball descend—or overshoot if α is too high!',
    },
    quiz: [
      {
        id: 'gd-q1',
        kind: 'mcq',
        concept: 'Update Direction',
        prompt: 'At weight w = 1, the loss curve has a slope of −6. With learning rate α = 0.1, what is the updated weight w_new = w − α · slope?',
        hint: 'Be careful with the double negative: 1 − 0.1 × (−6).',
        options: [
          '0.4',
          '1.6',
          '−0.6',
          '7.0',
        ],
        correctIndex: 1,
        criteria: 'Applies w − α·slope = 1 − (0.1)(−6) = 1.6.',
        feedback: {
          correct: 'Great calculation! Subtracting a negative slope moves w up from 1 to 1.6, heading downhill toward the right.',
          incorrect: 'Watch the double negative: w_new = 1 − 0.1 × (−6) = 1 + 0.6 = 1.6.',
        },
      },
      {
        id: 'gd-q2',
        kind: 'mcq',
        concept: 'Learning Rate Effects',
        prompt: 'During training, you notice the loss drops at first, then starts oscillating back and forth and climbing higher. What is the most likely cause?',
        hint: 'Compare what happens when steps are too tiny vs. too huge.',
        options: [
          'The learning rate α is too small.',
          'The learning rate α is too large, causing overshooting.',
          'The gradient reached zero.',
          'There is no intercept in the model.',
        ],
        correctIndex: 1,
        criteria: 'Identifies oscillating/diverging loss as an oversized learning rate.',
        feedback: {
          correct: 'Exactly! When α is too large, each step leaps past the minimum to a steeper spot on the opposite side.',
          incorrect: 'If α were too small, the loss would creep down slowly without jumping higher. Oscillating and climbing loss signals α is too large.',
        },
      },
      {
        id: 'gd-q3',
        kind: 'mcq',
        concept: 'Behavior Near Minimum',
        prompt: 'If you keep α fixed at a sensible value (like 0.1), why do steps naturally become smaller as you approach the bottom of a smooth U-shaped loss curve?',
        hint: 'Remember the step size is α × slope.',
        options: [
          'Because the curve becomes flatter near the bottom, so the slope shrinks toward zero.',
          'Because gradient descent automatically divides α by 2 every step.',
          'Because the loss becomes negative at the bottom.',
          'Because weights are rounded to whole numbers.',
        ],
        correctIndex: 0,
        criteria: 'Understands that step size = α × gradient, and gradient approaches 0 near a smooth minimum.',
        feedback: {
          correct: 'Yes! Because step size equals α times the local slope, a flatter slope near the bottom naturally produces smaller steps.',
          incorrect: 'Standard gradient descent keeps α constant—it is the slope (gradient) that gets flatter near the valley floor, shrinking α × slope.',
        },
      },
      {
        id: 'gd-q4',
        kind: 'mcq',
        concept: 'Goal of Gradient Descent',
        prompt: 'What does gradient descent actually adjust at every iteration?',
        hint: 'Think about what parameters sit on the horizontal axis of the loss curve J(w).',
        options: [
          'The training data labels y.',
          'The model’s weights/parameters (w and b) to reduce the loss.',
          'The size of the test dataset.',
          'The number of features in the CSV file.',
        ],
        correctIndex: 1,
        criteria: 'Knows gradient descent updates model parameters (weights/biases), not the data.',
        feedback: {
          correct: 'Spot on! Data stays fixed while gradient descent tunes the model’s parameters.',
          incorrect: 'Gradient descent never edits the dataset; it updates the model’s learnable parameters (weights and biases) to lower the loss.',
        },
      },
      {
        id: 'gd-q5',
        kind: 'short',
        concept: 'Explaining Learning Rate Tradeoff',
        prompt: 'In 1–3 sentences, explain the tradeoff when choosing the learning rate α: what happens if α is too small versus too large?',
        hint: 'Compare speed/convergence time when α is tiny against overshooting/divergence when α is huge.',
        placeholder: 'Write your explanation here...',
        rubric: {
          summary: 'Must clearly state both sides: (1) too small = slow progress / many steps needed, and (2) too large = overshoots the minimum / oscillates or diverges.',
          criteriaGroups: [
            {
              label: 'Explains too small α (slow, tiny steps, takes too long)',
              keywords: ['slow', 'tiny', 'small', 'many step', 'long time', 'crawl', 'barely'],
            },
            {
              label: 'Explains too large α (overshoots, bounces, oscillates, diverges)',
              keywords: ['overshoot', 'bounce', 'oscillat', 'diverg', 'past', 'miss', 'unstable', 'climb', 'jump'],
            },
          ],
          sampleAnswer: 'If the learning rate α is too small, gradient descent takes tiny steps and converges very slowly. If α is too large, it can overshoot the minimum, bounce back and forth across the valley, or even diverge to higher loss.',
        },
      },
    ],
    nextTopicId: 'overfitting',
    teacherData: {
      cohortSize: 38,
      completionRate: 84,
      avgScorePct: 74,
      avgMinutes: 10.1,
      stickingPoints: [
        { concept: 'Double Negative Update', missRate: 41, note: 'Students often subtract a negative slope as subtraction instead of addition.' },
        { concept: 'Why Steps Shrink', missRate: 29, note: 'Many assume α changes automatically rather than noticing the slope flattens.' },
        { concept: 'Divergence vs. Slow Convergence', missRate: 18, note: 'Occasional confusion on whether α=1.05 in J(w)=(w-3)² diverges.' },
      ],
    },
  },

  {
    id: 'classification',
    title: 'Classification',
    shortDesc: 'Assign inputs into distinct categories (like Spam vs. Inbox) using probabilities and decision boundaries.',
    level: 'Foundations',
    estimatedMinutes: '8 min',
    icon: '🧭',
    keywords: ['classification', 'logistic', 'sigmoid', 'probability', 'threshold', 'boundary', 'binary', 'category'],
    diagnostic: {
      intro: 'Let’s see how you currently think about predicting categories instead of continuous numbers.',
      questions: [
        {
          id: 'cl-d1',
          prompt: 'How familiar are you with classification models like logistic regression?',
          type: 'confidence',
          options: [
            { id: 'new', label: 'New to me — start with how it differs from regression.', level: 'beginner' },
            { id: 'some', label: 'I know it predicts categories, want clarity on probabilities & thresholds.', level: 'intermediate' },
            { id: 'ready', label: 'Familiar — show me decision boundaries and threshold tradeoffs.', level: 'advanced' },
          ],
        },
        {
          id: 'cl-d2',
          prompt: 'Which task is a classification problem rather than a regression problem?',
          type: 'concept',
          targetMisconception: 'cat-vs-cont',
          options: [
            { id: 'a', label: 'Predicting tomorrow’s exact rainfall in millimeters.', isCorrect: false, flag: 'cat-vs-cont' },
            { id: 'b', label: 'Predicting whether an email is Spam or Not Spam.', isCorrect: true },
            { id: 'c', label: 'Estimating a used car’s resale price in dollars.', isCorrect: false, flag: 'cat-vs-cont' },
          ],
        },
        {
          id: 'cl-d3',
          prompt: 'If a classifier outputs a 0.72 probability of "Pass", what does changing the decision threshold from 0.50 to 0.80 do?',
          type: 'concept',
          targetMisconception: 'threshold',
          options: [
            { id: 'a', label: 'The example is now classified as "Not Pass" because 0.72 < 0.80.', isCorrect: true },
            { id: 'b', label: 'It changes the underlying probability from 0.72 to 0.80.', isCorrect: false, flag: 'threshold' },
          ],
        },
      ],
    },
    lesson: {
      summaryByLevel: {
        beginner: 'We will contrast predicting numbers vs. picking categories, then see how probabilities get turned into clean yes/no decisions.',
        intermediate: 'We will focus on how an S-curve (sigmoid) turns linear scores into probabilities between 0 and 1, plus how thresholds draw boundaries.',
        advanced: 'We will emphasize decision boundaries in feature space and why shifting the probability threshold trades false positives against false negatives.',
      },
      misconceptionCallouts: {
        'cat-vs-cont': {
          title: 'Targeted Clarifier: Categories vs. Continuous Numbers',
          body: 'Regression outputs a number on a continuous scale (price, millimeters, age). Classification outputs a discrete label or class (Spam/Inbox, Cat/Dog, Pass/Review).',
        },
        'threshold': {
          title: 'Targeted Clarifier: Thresholds Filter Probabilities',
          body: 'Raising a threshold (say from 0.50 to 0.80) does not alter the model’s probability score (0.72)—it raises the bar required before we label an item positive.',
        },
      },
      sections: [
        {
          heading: '1. Predicting Labels via Probability',
          body: 'Instead of predicting unbounded numbers like −12 or 450, binary classifiers (such as Logistic Regression) first compute a score and squash it through a sigmoid S-curve so the output is always a probability between 0 and 1.',
          definitions: [
            { term: 'Class / Label', meaning: 'A discrete category we want to predict (e.g., 0 = Review, 1 = Pass).' },
            { term: 'Decision Boundary', meaning: 'The dividing line or curve separating points predicted as one class from the other.' },
            { term: 'Threshold', meaning: 'The probability cutoff (often 0.50) used to convert a probability into a hard label.' },
          ],
        },
        {
          heading: '2. Why Accuracy Alone Needs Context',
          body: 'Moving the decision boundary or threshold shifts two kinds of mistakes: False Positives (flagging a safe email as spam) and False Negatives (missing an actual spam email).',
        },
      ],
      workedExample: {
        title: 'Worked Example: Pass / Review Study Classifier',
        intro: 'A simple classifier predicts probability P(Pass) from practice score (x₁) and hours studied (x₂).',
        formula: 'Decision Rule: Predict Pass if P(Pass) ≥ Threshold',
        steps: [
          'Student A gets P(Pass) = 0.78; Student B gets P(Pass) = 0.58.',
          'At standard threshold 0.50, both 0.78 and 0.58 are ≥ 0.50 → both predicted Pass.',
          'If a tutor wants high confidence before advancing students, they raise the threshold to 0.70.',
          'Now Student A (0.78 ≥ 0.70) is Pass, while Student B (0.58 < 0.70) is routed to Review.',
        ],
      },
    },
    video: {
      title: 'StatQuest: Logistic Regression',
      channel: 'StatQuest with Josh Starmer',
      youtubeId: 'yIYKR4sgzI8',
      url: 'https://www.youtube.com/watch?v=yIYKR4sgzI8',
      watchFor: [
        'Notice why a straight line fails for yes/no outcomes and why an S-shaped curve is used instead.',
        'Watch how probabilities near 0.5 sit right on the decision boundary.',
      ],
    },
    visualizer: {
      type: 'classification',
      title: 'Interactive Decision Boundary Explorer',
      instructions: 'Adjust the boundary slope and vertical threshold to separate the Mint (Pass) and Coral (Review) student points. Watch accuracy and misclassified counts update live.',
    },
    quiz: [
      {
        id: 'cl-q1',
        kind: 'mcq',
        concept: 'Probability Range',
        prompt: 'Why does logistic regression pass its linear score through a sigmoid function?',
        hint: 'Think about valid values for a probability.',
        options: [
          'To squash any score smoothly into a probability between 0 and 1.',
          'To make the output grow exponentially past 100.',
          'To delete outlier points automatically.',
          'To convert categories into continuous house prices.',
        ],
        correctIndex: 0,
        criteria: 'Knows sigmoid maps real numbers to (0, 1) probabilities.',
        feedback: {
          correct: 'Yes! The sigmoid S-curve guarantees outputs lie strictly between 0 and 1, making them interpretable as probabilities.',
          incorrect: 'The sigmoid function’s job is to map any raw score onto the 0-to-1 probability range.',
        },
      },
      {
        id: 'cl-q2',
        kind: 'mcq',
        concept: 'Decision Boundary',
        prompt: 'What is a decision boundary in a 2-feature classifier?',
        hint: 'Imagine drawing a fence between two groups on a scatter plot.',
        options: [
          'The dividing line/surface where the model is equally torn between classes (e.g., P = 0.5).',
          'The largest feature value in the dataset.',
          'The number of epochs used during training.',
          'A graph of training loss over time.',
        ],
        correctIndex: 0,
        criteria: 'Defines decision boundary as the separator between predicted classes.',
        feedback: {
          correct: 'Spot on! Points on one side get classified as Class A, and points on the other side as Class B.',
          incorrect: 'A decision boundary is the geometric line or surface in feature space that separates the regions assigned to each class.',
        },
      },
      {
        id: 'cl-q3',
        kind: 'mcq',
        concept: 'Threshold Tradeoffs',
        prompt: 'A medical screening model flags patients for follow-up if P(Condition) ≥ Threshold. If you LOWER the threshold from 0.50 to 0.25, what happens?',
        hint: 'More patients will cross a lower bar.',
        options: [
          'More patients get flagged (fewer missed cases, potentially more false alarms).',
          'Fewer patients get flagged.',
          'No predictions change.',
          'All probabilities automatically drop by 0.25.',
        ],
        correctIndex: 0,
        criteria: 'Understands lowering the threshold increases positive predictions (higher recall, potential more false positives).',
        feedback: {
          correct: 'Exactly! Lowering the cutoff catches more positive cases at the expense of flagging more borderline negatives.',
          incorrect: 'Lowering the bar from 0.50 to 0.25 means anyone scoring 0.25–0.49 now gets flagged too—so positive flags increase.',
        },
      },
      {
        id: 'cl-q4',
        kind: 'mcq',
        concept: 'Linear vs. Logistic',
        prompt: 'Why is plain linear regression usually a poor choice for binary classification (0 or 1)?',
        hint: 'What can a straight line output for extreme x values?',
        options: [
          'A straight line can predict values below 0 or above 1 and gets pulled by extreme points.',
          'Linear regression cannot accept numerical inputs.',
          'Linear regression only works when there are 3 or more classes.',
          'Linear regression always predicts exactly 0.5.',
        ],
        correctIndex: 0,
        criteria: 'Recognizes unbounded straight-line outputs violate [0, 1] probability bounds.',
        feedback: {
          correct: 'Right! Straight lines extend to −∞ and +∞, whereas probabilities must stay inside [0, 1].',
          incorrect: 'The main issue is that an unbounded line easily predicts impossible probabilities like −0.4 or 1.7.',
        },
      },
      {
        id: 'cl-q5',
        kind: 'short',
        concept: 'Choosing a Threshold',
        prompt: 'In 1–2 sentences, give an example where you would set a classification threshold DIFFERENT from 0.50 (higher or lower) and explain why.',
        hint: 'Think of spam filtering (hating false alarms) vs. medical screening or fraud alerts (hating missed positives).',
        placeholder: 'Write your example here...',
        rubric: {
          summary: 'Must pick a concrete scenario, state higher or lower threshold, and tie it to the cost of false positives vs. false negatives.',
          criteriaGroups: [
            {
              label: 'States whether threshold goes higher or lower',
              keywords: ['higher', 'lower', 'raise', 'drop', '0.7', '0.8', '0.9', '0.2', '0.3', 'above', 'below', 'strict'],
            },
            {
              label: 'Connects to real-world mistake cost (false positive / false alarm / missed case)',
              keywords: ['miss', 'false', 'alarm', 'spam', 'medic', 'cancer', 'fraud', 'safe', 'risk', 'cost', 'harm'],
            },
          ],
          sampleAnswer: 'For medical screening, I would use a lower threshold like 0.25 so fewer real illnesses are missed (avoiding false negatives), even if it means a few extra follow-up tests.',
        },
      },
    ],
    nextTopicId: 'overfitting',
    teacherData: {
      cohortSize: 35,
      completionRate: 86,
      avgScorePct: 81,
      avgMinutes: 8.2,
      stickingPoints: [
        { concept: 'Threshold vs. Model Probability', missRate: 28, note: 'Some learners think raising the threshold alters predicted probabilities rather than the cutoff.' },
        { concept: 'False Positive / Negative Tradeoff', missRate: 24, note: 'Direction of error shift when lowering threshold.' },
      ],
    },
  },

  {
    id: 'overfitting',
    title: 'Overfitting',
    shortDesc: 'Understand why a model that memorizes training noise performs poorly on brand-new data.',
    level: 'Generalization',
    estimatedMinutes: '8 min',
    icon: '🎯',
    keywords: ['overfitting', 'underfitting', 'bias', 'variance', 'generalization', 'train', 'test', 'complexity'],
    diagnostic: {
      intro: 'Let’s check your intuition on memorization vs. genuine pattern learning.',
      questions: [
        {
          id: 'of-d1',
          prompt: 'How familiar are you with training vs. testing splits in machine learning?',
          type: 'confidence',
          options: [
            { id: 'new', label: 'New to me — explain why we hold out a test set.', level: 'beginner' },
            { id: 'some', label: 'I know train/test split, want clarity on underfitting vs. overfitting.', level: 'intermediate' },
            { id: 'ready', label: 'Ready for bias–variance intuition and complexity curves.', level: 'advanced' },
          ],
        },
        {
          id: 'of-d2',
          prompt: 'A model gets 99% accuracy on its training examples, but only 58% accuracy on new unseen examples. What is happening?',
          type: 'concept',
          targetMisconception: 'train-vs-test',
          options: [
            { id: 'a', label: 'Overfitting — it memorized quirks and noise in the training set.', isCorrect: true },
            { id: 'b', label: 'Underfitting — the model is too simple to learn anything.', isCorrect: false, flag: 'train-vs-test' },
          ],
        },
      ],
    },
    lesson: {
      summaryByLevel: {
        beginner: 'Imagine memorizing exact practice-test answers instead of learning the underlying concept. We will use that analogy to separate underfitting, good fit, and overfitting.',
        intermediate: 'We will compare training error vs. unseen test error as model flexibility increases.',
        advanced: 'We will tie complexity directly to the bias–variance tradeoff using polynomial curve fitting.',
      },
      misconceptionCallouts: {
        'train-vs-test': {
          title: 'Targeted Clarifier: Underfitting vs. Overfitting',
          body: 'Underfitting means the model is too rigid and does poorly on BOTH training and test data. Overfitting means it looks stellar on training data (memorizing noise!) but stumbles on unseen test data.',
        },
      },
      sections: [
        {
          heading: '1. Signal vs. Noise',
          body: 'Real-world data combines an underlying pattern (signal) with random fluctuations (noise). A great ML model captures the signal and ignores the noise so it generalizes to new examples.',
          definitions: [
            { term: 'Underfitting (High Bias)', meaning: 'Model is too simple (e.g., a straight line for a curved trend); misses real patterns.' },
            { term: 'Overfitting (High Variance)', meaning: 'Model is overly flexible; wiggles through random noise in training data and fails on new points.' },
            { term: 'Generalization', meaning: 'How accurately a trained model performs on brand-new, unseen data.' },
          ],
        },
        {
          heading: '2. Why We Split Data',
          body: 'We hide a test set during training so we have an honest exam for generalization. Watching training error drop while test error starts rising is the classic warning sign of overfitting.',
        },
      ],
      workedExample: {
        title: 'Worked Example: Choosing Curve Complexity',
        intro: 'Suppose 8 noisy measurements roughly follow a gentle arc.',
        formula: 'Goal: Low Test Error (not just 0 Training Error)',
        steps: [
          'Degree 1 (straight line): Training error = high, Test error = high → Underfitting.',
          'Degree 2 (smooth arc): Training error = low, Test error = low → Good Generalization.',
          'Degree 8 (wiggly curve): Training error ≈ 0 (hits every point), Test error = very high → Overfitting!',
        ],
      },
    },
    video: {
      title: 'Machine Learning Fundamentals: Bias and Variance',
      channel: 'StatQuest with Josh Starmer',
      youtubeId: 'EuBBz3bI-aA',
      url: 'https://www.youtube.com/watch?v=EuBBz3bI-aA',
      watchFor: [
        'Watch how a squiggly line hits every training dot perfectly yet misses the testing dots badly.',
        'Note the sweet spot between too rigid (high bias) and too squiggly (high variance).',
      ],
    },
    visualizer: {
      type: 'overfitting',
      title: 'Interactive Polynomial Complexity Slider',
      instructions: 'Slide the polynomial degree from 1 (straight line) up to 8 (wiggly curve). Compare how well the curve fits the training dots vs. the unseen test dots!',
    },
    quiz: [
      {
        id: 'of-q1',
        kind: 'mcq',
        concept: 'Recognizing Overfitting',
        prompt: 'Which pair of scores most clearly indicates overfitting?',
        hint: 'Overfitting excels on practice data and drops sharply on unseen data.',
        options: [
          'Training accuracy: 60%, Test accuracy: 59%',
          'Training accuracy: 99%, Test accuracy: 62%',
          'Training accuracy: 88%, Test accuracy: 86%',
          'Training accuracy: 50%, Test accuracy: 95%',
        ],
        correctIndex: 1,
        criteria: 'Identifies large train-vs-test performance gap as overfitting.',
        feedback: {
          correct: 'Yes! 99% train vs. 62% test is a classic memorization gap.',
          incorrect: 'Look for a model that looks nearly perfect on training data (99%) but drops sharply on unseen test data (62%).',
        },
      },
      {
        id: 'of-q2',
        kind: 'mcq',
        concept: 'Underfitting',
        prompt: 'A straight-line model is fitted to data shaped like a clear parabola, yielding high error on both training and test sets. What is this called?',
        hint: 'The model is too simple to capture the shape.',
        options: [
          'Underfitting',
          'Overfitting',
          'Zero variance',
          'Perfect generalization',
        ],
        correctIndex: 0,
        criteria: 'Recognizes high train + high test error from an overly simple model as underfitting.',
        feedback: {
          correct: 'Spot on! A straight line lacks the flexibility to follow a curve, so it underfits.',
          incorrect: 'When a model is too simple to capture even the training trend, both train and test errors stay high—that is underfitting.',
        },
      },
      {
        id: 'of-q3',
        kind: 'mcq',
        concept: 'Preventing Overfitting',
        prompt: 'Which action generally helps REDUCE overfitting?',
        hint: 'Think about limiting wild wiggles or giving the model more genuine examples.',
        options: [
          'Gathering more diverse training data or simplifying/regularizing the model.',
          'Increasing the polynomial degree from 3 to 15 on a tiny dataset.',
          'Training directly on the test set.',
          'Removing half of the training set.',
        ],
        correctIndex: 0,
        criteria: 'Knows more data or simpler/regularized models curb overfitting.',
        feedback: {
          correct: 'Right! More data makes noise harder to memorize, and simpler/regularized models stay smoother.',
          incorrect: 'Adding degree complexity or shrinking data worsens overfitting, and training on the test set ruins evaluation.',
        },
      },
      {
        id: 'of-q4',
        kind: 'mcq',
        concept: 'Why Test Sets Stay Hidden',
        prompt: 'Why must the test set stay completely untouched until final evaluation?',
        hint: 'What happens if a student peeks at the final exam questions while studying?',
        options: [
          'So it gives an honest measure of how the model performs on truly unseen data.',
          'Because test sets cannot be read by computers during training.',
          'To increase the training error artificially.',
          'To delete noisy features.',
        ],
        correctIndex: 0,
        criteria: 'Understands test isolation preserves unbiased generalization measurement.',
        feedback: {
          correct: 'Exactly! Keeping the test set separate prevents data leakage and keeps your score honest.',
          incorrect: 'If a model tunes itself on the test set, the test score no longer reflects real-world unseen performance.',
        },
      },
      {
        id: 'of-q5',
        kind: 'short',
        concept: 'Explaining Generalization',
        prompt: 'In 1–3 sentences, explain why achieving 0 error on the training data is often a bad sign rather than a victory.',
        hint: 'Mention noise vs. true pattern and what happens on new unseen data.',
        placeholder: 'Write your explanation here...',
        rubric: {
          summary: 'Explains that hitting 0 training error usually means fitting random noise (overfitting) and hurting performance on new/unseen data.',
          criteriaGroups: [
            {
              label: 'Mentions fitting noise / memorizing training quirks',
              keywords: ['noise', 'memoriz', 'quirk', 'overfit', 'exact', 'random'],
            },
            {
              label: 'Connects to worse performance on new/unseen/test data',
              keywords: ['new', 'unseen', 'test', 'generaliz', 'future', 'real'],
            },
          ],
          sampleAnswer: 'Zero training error on real, noisy data usually means the model memorized random fluctuations (overfitting) instead of the general trend, so it will make larger errors on new unseen examples.',
        },
      },
    ],
    nextTopicId: 'neural-networks',
    teacherData: {
      cohortSize: 31,
      completionRate: 82,
      avgScorePct: 80,
      avgMinutes: 8.7,
      stickingPoints: [
        { concept: 'Underfitting vs. Overfitting', missRate: 26, note: 'Occasional confusion when both train and test scores are low.' },
        { concept: 'Data Leakage', missRate: 21, note: 'Why tuning hyperparameters on the test set invalidates it.' },
      ],
    },
  },

  {
    id: 'neural-networks',
    title: 'Neural Networks',
    shortDesc: 'Combine layers of weighted neurons and activations to learn rich, non-linear patterns.',
    level: 'Deep Learning Intro',
    estimatedMinutes: '9 min',
    icon: '🧠',
    keywords: ['neural', 'network', 'neuron', 'weights', 'bias', 'activation', 'relu', 'layer', 'deep learning'],
    diagnostic: {
      intro: 'Three quick questions to tailor how we introduce neurons, weights, and activations.',
      questions: [
        {
          id: 'nn-d1',
          prompt: 'Have you seen how a single neuron computes its output yet?',
          type: 'confidence',
          options: [
            { id: 'new', label: 'No — walk me through a single neuron first.', level: 'beginner' },
            { id: 'some', label: 'I know weights & inputs, want clarity on activation functions.', level: 'intermediate' },
            { id: 'ready', label: 'Familiar — show how layers combine non-linearities.', level: 'advanced' },
          ],
        },
        {
          id: 'nn-d2',
          prompt: 'In a single neuron, what role do the weights (w₁, w₂) play?',
          type: 'concept',
          targetMisconception: 'weights-role',
          options: [
            { id: 'a', label: 'They control how strongly each input matters to that neuron’s decision.', isCorrect: true },
            { id: 'b', label: 'They count how many layers are in the network.', isCorrect: false, flag: 'weights-role' },
          ],
        },
      ],
    },
    lesson: {
      summaryByLevel: {
        beginner: 'A neural network is built from many tiny calculators called neurons. Each one takes weighted inputs, adds a bias, and passes the result through a simple switch.',
        intermediate: 'Notice how one neuron looks just like linear regression followed by an activation function—and stacking them unlocks curves!',
        advanced: 'We will focus on why non-linear activations (like ReLU and Sigmoid) are essential so stacked layers do not collapse into a single linear equation.',
      },
      misconceptionCallouts: {
        'weights-role': {
          title: 'Targeted Clarifier: Weights = Importance Dials',
          body: 'Each weight acts like an adjustable volume knob for its input: large positive weights amplify helpful signals, negative weights inhibit them, and 0 ignores an input.',
        },
      },
      sections: [
        {
          heading: '1. Inside a Single Neuron',
          body: 'A neuron computes a weighted sum z = w₁x₁ + w₂x₂ + b, then applies an activation function a = f(z). Without that activation step, a neuron would only ever draw straight lines.',
          definitions: [
            { term: 'Weight (w)', meaning: 'Importance multiplier on an incoming connection, learned via gradient descent.' },
            { term: 'Bias (b)', meaning: 'A baseline offset that shifts how easily the neuron fires.' },
            { term: 'Activation Function', meaning: 'A non-linear step (e.g., ReLU: max(0, z), or Sigmoid) enabling complex curved patterns.' },
          ],
        },
        {
          heading: '2. Why Layers Work Together',
          body: 'Hidden layers act like feature builders: early neurons detect simple combinations (edges or thresholds), and later layers combine those signals into higher-level concepts.',
        },
      ],
      workedExample: {
        title: 'Worked Example: One Neuron Deciding "Study Alert"',
        intro: 'Inputs: x₁ = missed quizzes (2), x₂ = study hours (1). Weights: w₁ = 1.5, w₂ = −1.0, bias b = −0.5, using ReLU(z) = max(0, z).',
        formula: 'z = (1.5)(2) + (−1.0)(1) − 0.5',
        steps: [
          'Multiply inputs by weights: 1.5 × 2 = 3.0, and −1.0 × 1 = −1.0.',
          'Add them together with bias: z = 3.0 − 1.0 − 0.5 = 1.5.',
          'Apply ReLU activation: ReLU(1.5) = max(0, 1.5) = 1.5 (the neuron activates!).',
          'If study hours rose to x₂ = 4: z = 3.0 − 4.0 − 0.5 = −1.5 → ReLU(−1.5) = 0 (quiet).',
        ],
      },
    },
    video: {
      title: 'But what is a neural network? | Deep learning chapter 1',
      channel: '3Blue1Brown',
      youtubeId: 'aircAruvnKk',
      url: 'https://www.youtube.com/watch?v=aircAruvnKk',
      watchFor: [
        'Watch how pixels become numbers that flow through weighted connections into layers.',
        'Notice how each layer transforms simple pieces into recognizable patterns.',
      ],
    },
    visualizer: {
      type: 'neural-network',
      title: 'Interactive Single-Neuron Playground',
      instructions: 'Adjust inputs (x₁, x₂), weights (w₁, w₂), bias (b), and switch between ReLU and Sigmoid activation to watch the neuron compute z and output a live.',
    },
    quiz: [
      {
        id: 'nn-q1',
        kind: 'mcq',
        concept: 'Neuron Calculation',
        prompt: 'A neuron has inputs x₁ = 2, x₂ = 3, weights w₁ = 1, w₂ = −2, and bias b = 5. What is its weighted sum z before activation?',
        hint: 'Compute w₁x₁ + w₂x₂ + b.',
        options: [
          '1',
          '−1',
          '11',
          '4',
        ],
        correctIndex: 0,
        criteria: 'Computes 1(2) + (−2)(3) + 5 = 2 − 6 + 5 = 1.',
        feedback: {
          correct: 'Nice math! 2 − 6 + 5 = 1.',
          incorrect: 'Double-check each term: (1×2) + (−2×3) + 5 = 2 − 6 + 5 = 1.',
        },
      },
      {
        id: 'nn-q2',
        kind: 'mcq',
        concept: 'ReLU Activation',
        prompt: 'What does ReLU(z) = max(0, z) output when z = −4.2?',
        hint: 'Compare 0 and −4.2.',
        options: [
          '−4.2',
          '0',
          '4.2',
          '1',
        ],
        correctIndex: 1,
        criteria: 'Applies max(0, −4.2) = 0.',
        feedback: {
          correct: 'Yes! ReLU clips negative values cleanly to 0.',
          incorrect: 'ReLU outputs max(0, z). Since 0 is greater than −4.2, the output is 0.',
        },
      },
      {
        id: 'nn-q3',
        kind: 'mcq',
        concept: 'Why Non-Linearity Matters',
        prompt: 'What happens if you stack 5 neural network layers WITHOUT any non-linear activation functions?',
        hint: 'A linear combination of linear functions is still...',
        options: [
          'The entire 5-layer stack collapses mathematically into a single straight-line linear model.',
          'It trains 5× faster with higher accuracy on curved data.',
          'All weights become zero.',
          'It automatically prevents overfitting.',
        ],
        correctIndex: 0,
        criteria: 'Understands composition of linear maps remains linear without non-linear activations.',
        feedback: {
          correct: 'Spot on! Non-linear activations are what let deep networks bend and learn complex shapes.',
          incorrect: 'Without non-linear activations like ReLU or Sigmoid, stacking linear layers just equals one linear transformation.',
        },
      },
      {
        id: 'nn-q4',
        kind: 'mcq',
        concept: 'Role of Bias',
        prompt: 'What does changing the bias term (b) inside a neuron primarily control?',
        hint: 'Think of shifting the threshold at which the neuron turns on.',
        options: [
          'How easy or hard it is for the neuron to activate, independent of the input scales.',
          'How many hidden layers the network creates.',
          'The learning rate of gradient descent.',
          'The color of the visualizer.',
        ],
        correctIndex: 0,
        criteria: 'Knows bias shifts the activation threshold.',
        feedback: {
          correct: 'Exactly! Bias shifts the weighted sum up or down, making the neuron fire more or less readily.',
          incorrect: 'Bias acts like an intercept—it shifts the neuron’s activation threshold before applying the activation function.',
        },
      },
      {
        id: 'nn-q5',
        kind: 'short',
        concept: 'Weights vs. Activation',
        prompt: 'In 1–3 sentences, explain the difference between what a neuron’s weights do and what its activation function does.',
        hint: 'Weights scale/combine inputs; the activation function introduces non-linearity or squashes/clips the sum.',
        placeholder: 'Write your explanation here...',
        rubric: {
          summary: 'Distinguishes weights (scaling/combining inputs by importance) from activation functions (adding non-linearity or shaping output).',
          criteriaGroups: [
            {
              label: 'Explains weights (scale inputs / importance / weighted sum)',
              keywords: ['weight', 'importan', 'multipl', 'scale', 'input', 'combin', 'sum'],
            },
            {
              label: 'Explains activation (non-linear / threshold / ReLU / sigmoid / fire)',
              keywords: ['activat', 'non-linear', 'nonlinear', 'relu', 'sigmoid', 'curve', 'fire', 'squash', 'clip', 'threshold'],
            },
          ],
          sampleAnswer: 'Weights multiply each input to control how important it is in the weighted sum, while the activation function transforms that sum (for example with ReLU or Sigmoid) to add non-linearity so the network can learn curved patterns.',
        },
      },
    ],
    nextTopicId: 'linear-regression',
    teacherData: {
      cohortSize: 29,
      completionRate: 79,
      avgScorePct: 76,
      avgMinutes: 9.8,
      stickingPoints: [
        { concept: 'Why Non-Linearity Matters', missRate: 38, note: 'Learners often think more layers automatically create curves even without activations.' },
        { concept: 'Negative Weights', missRate: 24, note: 'Arithmetic slips when multiplying negative weights and negative biases.' },
      ],
    },
  },
];

export function findTopicById(id) {
  return TOPICS.find((t) => t.id === id) || null;
}

export function searchTopics(query) {
  const clean = (query || '').trim().toLowerCase();
  if (!clean) return { match: null, suggestions: TOPICS };

  const exact = TOPICS.find((t) => t.title.toLowerCase() === clean || t.id === clean);
  if (exact) return { match: exact, suggestions: [] };

  const partial = TOPICS.filter(
    (t) =>
      t.title.toLowerCase().includes(clean) ||
      t.keywords.some((kw) => clean.includes(kw) || kw.includes(clean))
  );

  if (partial.length === 1) {
    return { match: partial[0], suggestions: [] };
  }
  if (partial.length > 1) {
    return { match: null, suggestions: partial, ambiguous: true };
  }
  return { match: null, suggestions: TOPICS.slice(0, 3), unsupported: true };
}
