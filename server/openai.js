import OpenAI from 'openai'
import dotenv from 'dotenv'

dotenv.config()

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export async function evaluateInitialAssessment(assessmentData) {
  const prompt = `You are an AI tutor evaluating a student's comprehensive initial skill assessment.

Assessment responses:

BACKGROUND:
- Experience: ${assessmentData.experience}
- DSA Knowledge: ${assessmentData.dsaKnowledge}
- Coding Frequency: ${assessmentData.codingFrequency}
- Preferred Language: ${assessmentData.preferredLanguage}
- Goals: ${assessmentData.goals}

DSA QUESTIONS:
Q1: How would you find duplicate elements in an array?
A: ${assessmentData.arrayQuestion}

Q2: What is the time complexity of binary search and why?
A: ${assessmentData.complexityQuestion}

COMMUNICATION/ENGLISH:
Q3: Explain what an API is to a non-technical person.
A: ${assessmentData.technicalExplanation}

Q4: Grammar question - Complete: "If I _____ (know) about this earlier, I _____ (prepare) better."
A: ${assessmentData.grammarAnswer}

Evaluate the student across three dimensions:
1. DSA UNDERSTANDING: Based on background + DSA question answers, assess their algorithmic thinking and problem-solving
2. TECHNICAL KNOWLEDGE: Overall programming knowledge and experience
3. COMMUNICATION: Clarity in technical explanation and English grammar

Based on ALL factors, categorize the student's OVERALL skill level as:
- Beginner: Limited DSA knowledge, basic programming, needs fundamental improvement
- Intermediate: Decent understanding, can solve medium problems, good communication
- Advanced: Strong DSA knowledge, excellent problem-solving, clear communication

Return your response as a JSON object with this exact format:
{
  "skillLevel": "Beginner" or "Intermediate" or "Advanced",
  "reasoning": "Brief explanation of why you chose this level",
  "dsaScore": number from 0-10,
  "communicationScore": number from 0-10,
  "strengths": ["array of 2-3 specific strengths"],
  "weaknesses": ["array of 2-3 specific areas to improve"]
}`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a programming education expert evaluating student skills.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' }
  })

  return JSON.parse(response.choices[0].message.content)
}

export async function evaluateProgrammingAssessment(submissionData) {
  const prompt = `You are an AI interviewer evaluating a candidate's programming solution.

PROBLEM: ${submissionData.problem}

CANDIDATE'S SUBMISSION:

Pseudo-Code:
${submissionData.pseudoCode}

Code (${submissionData.language}):
${submissionData.code}

Explanation:
${submissionData.explanation}

Evaluate this submission on three dimensions with scores from 0-10:

1. LOGIC SCORE (0-10): Correctness of approach, algorithm choice, handling edge cases
2. CODE SCORE (0-10): Code quality, readability, efficiency, proper syntax
3. COMMUNICATION SCORE (0-10): Clarity of explanation, articulation of thought process

Return your response as a JSON object with this EXACT format:
{
  "logic_score": number,
  "code_score": number,
  "communication_score": number,
  "strengths": [array of 2-3 specific strengths],
  "improvements": [array of 2-3 specific areas to improve],
  "suggestions": [array of 2-3 actionable next steps]
}

Be constructive, specific, and encouraging in your feedback.`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are an expert programming interviewer and educator.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' }
  })

  return JSON.parse(response.choices[0].message.content)
}

export default openai
