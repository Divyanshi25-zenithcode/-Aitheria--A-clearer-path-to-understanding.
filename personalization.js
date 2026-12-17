/**
 * Rule-based personalization and transparent short-answer grading utilities.
 * Never claims an external AI API is active; uses deterministic rules grounded
 * in the reviewed topic content.
 */

export function buildPersonalizationProfile(topic, diagnosticAnswers = {}) {
  let level = 'intermediate';
  const misconceptions = [];
  const summaryNotes = [];

  for (const q of topic.diagnostic.questions) {
    const selectedId = diagnosticAnswers[q.id];
    if (!selectedId) continue;

    const chosen = q.options.find((opt) => opt.id === selectedId);
    if (!chosen) continue;

    if (q.type === 'confidence' && chosen.level) {
      level = chosen.level;
    }

    if (q.type === 'concept' && chosen.flag) {
      misconceptions.push(chosen.flag);
    }
  }

  const uniqueMisconceptions = [...new Set(misconceptions)];

  if (level === 'beginner') {
    summaryNotes.push('Paced with extra plain-language intuition and concrete definitions.');
  } else if (level === 'advanced') {
    summaryNotes.push('Streamlined basics so you can focus on error mechanics and edge cases.');
  } else {
    summaryNotes.push('Balanced explanations linking formulas to intuition.');
  }

  if (uniqueMisconceptions.length > 0) {
    summaryNotes.push('Added a targeted clarifier card based on your check-in answers.');
  } else if (Object.keys(diagnosticAnswers).length > 0) {
    summaryNotes.push('Your check-in answers look solid—use the worked example to lock them in.');
  }

  return {
    level,
    misconceptions: uniqueMisconceptions,
    summaryNotes,
  };
}

export function gradeShortAnswer(text, rubric) {
  const clean = (text || '').trim().toLowerCase();
  if (!clean) {
    return {
      isCorrect: false,
      scoreFraction: 0,
      matchedCount: 0,
      totalCriteria: rubric.criteriaGroups.length,
      criteriaResults: rubric.criteriaGroups.map((g) => ({ label: g.label, met: false })),
      feedbackText: 'No answer was entered yet. Review the grading criteria and sample response below.',
    };
  }

  const criteriaResults = rubric.criteriaGroups.map((group) => {
    const met = group.keywords.some((kw) => clean.includes(kw.toLowerCase()));
    return { label: group.label, met };
  });

  const matchedCount = criteriaResults.filter((r) => r.met).length;
  const totalCriteria = criteriaResults.length;
  const isCorrect = matchedCount === totalCriteria || (totalCriteria >= 2 && matchedCount >= totalCriteria - 0.5);
  const fullPass = matchedCount === totalCriteria;

  let feedbackText = '';
  if (fullPass) {
    feedbackText = 'Strong explanation! Your response addresses every criterion in the rubric.';
  } else if (matchedCount > 0) {
    feedbackText = `Good start—you hit ${matchedCount} of ${totalCriteria} criteria. Check the missing criterion below to make your explanation complete.`;
  } else {
    feedbackText = 'Not quite there yet—compare your wording against the explicit criteria and sample answer below.';
  }

  return {
    isCorrect: fullPass,
    partialCredit: !fullPass && matchedCount > 0,
    scoreFraction: matchedCount / totalCriteria,
    matchedCount,
    totalCriteria,
    criteriaResults,
    feedbackText,
  };
}

export function buildResultsReview(topic, quizResponses, personalization) {
  const total = topic.quiz.length;
  let score = 0;
  const understood = [];
  const toReview = [];

  for (const q of topic.quiz) {
    const resp = quizResponses[q.id];
    if (resp && resp.isCorrect) {
      score += 1;
      understood.push({
        concept: q.concept,
        detail: q.kind === 'short' ? 'Explained clearly in your own words.' : 'Answered accurately on the quiz.',
      });
    } else if (resp && resp.partialCredit) {
      score += 0.5;
      toReview.push({
        concept: q.concept,
        detail: 'Partially addressed—review the missing rubric criterion in your explanation.',
      });
    } else {
      toReview.push({
        concept: q.concept,
        detail: q.kind === 'short' ? q.rubric.summary : q.criteria,
      });
    }
  }

  const pct = Math.round((score / total) * 100);

  let overallReview = '';
  if (pct >= 90) {
    overallReview = `Excellent work on ${topic.title}! You demonstrated clear command of both the core intuition and how the pieces fit together.`;
  } else if (pct >= 70) {
    overallReview = `Solid progress on ${topic.title}. You have the main ideas down, with just one or two specific areas worth tightening up.`;
  } else if (pct >= 50) {
    overallReview = `Good effort! You are building familiarity with ${topic.title}, and revisiting the visualizer alongside the missed concepts below will help everything click.`;
  } else {
    overallReview = `Thank you for working through ${topic.title}. This topic takes practice—focus on one concept at a time using the concrete tips below.`;
  }

  const studyTips = [];
  if (toReview.length > 0) {
    studyTips.push(`Re-test "${toReview[0].concept}" inside the Mint Interactive Visualizer by changing one control at a time and predicting what will happen before looking.`);
  }
  if (personalization.misconceptions.length > 0) {
    studyTips.push('Revisit the Targeted Clarifier box from your Lavender lesson and try explaining the difference aloud in one sentence.');
  }
  studyTips.push('Write down the worked example with new numbers on paper without peeking, then check each step.');
  if (topic.id === 'linear-regression') {
    studyTips.push('Practice spotting the slope vs. intercept in everyday phrases (e.g., "$15 per hour + $20 flat fee").');
  } else if (topic.id === 'gradient-descent') {
    studyTips.push('Remember the sign rule: always step in the opposite direction of the slope (w − α · slope).');
  }

  const nextTopic = topic.nextTopicId;

  return {
    score,
    total,
    pct,
    overallReview,
    understood,
    toReview,
    studyTips: studyTips.slice(0, 4),
    nextTopicId: nextTopic,
  };
}
