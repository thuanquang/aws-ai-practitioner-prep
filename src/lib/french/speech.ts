/** The generated French voice, for course phrases with no human recording. */
export const SPEECH = {
  model: 'gpt-4o-mini-tts',
  voice: 'marin',
  response_format: 'mp3',
  instructions: 'You are a native speaker of standard metropolitan French from Paris. Read the text in French exactly as written, clearly and at a calm, natural pace for a beginner. Make the liaisons and elisions a native speaker makes. Say nothing else.',
} as const;
