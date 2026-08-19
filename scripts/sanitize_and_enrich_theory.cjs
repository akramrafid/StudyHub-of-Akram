const fs = require('fs');
const path = require('path');

// Helper to sanitize strings from markdown headers (###), asterisks (**), and emojis
function cleanText(str) {
  if (typeof str !== 'string') return str;
  return str
    // Remove markdown headers like ### or ## at line start
    .replace(/^#+\s*/gm, '')
    // Remove markdown bold/italic asterisks *** or ** or *
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    // Remove emojis regex
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}\u{2728}\u{2B50}\u{2705}\u{2714}\u{2716}\u{274C}\u{2757}\u{203C}\u{2049}\u{2934}\u{2935}\u{25AA}\u{25AB}\u{25FE}\u{25FD}\u{25FC}\u{25FB}\u{25B6}\u{25C0}\u{200D}\u{FE0F}]/gu, '')
    // Clean up stray double spaces
    .replace(/[ \t]+/g, ' ')
    .trim();
}

// 1. Process and Clean phaseData.js
const phaseDataPath = path.join(__dirname, '../src/data/phaseData.js');
if (fs.existsSync(phaseDataPath)) {
  let content = fs.readFileSync(phaseDataPath, 'utf-8');
  // Remove markdown artifacts and emojis from descriptions & titles
  content = content
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2728}\u{2B50}\u{2705}]/gu, '')
    .replace(/\*\*/g, '')
    .replace(/###\s*/g, '');
  fs.writeFileSync(phaseDataPath, content, 'utf-8');
  console.log('Cleaned phaseData.js');
}

// 2. Process bengaliExplanations.js
const bengaliPath = path.join(__dirname, '../src/data/bengaliExplanations.js');
if (fs.existsSync(bengaliPath)) {
  let content = fs.readFileSync(bengaliPath, 'utf-8');
  // Remove markdown hashes, stars, emojis
  content = content
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2728}\u{2B50}\u{2705}\u{2757}\u{203C}]/gu, '')
    .replace(/###\s*/g, '')
    .replace(/##\s*/g, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '');
  fs.writeFileSync(bengaliPath, content, 'utf-8');
  console.log('Cleaned bengaliExplanations.js');
}

// 3. Process curriculumData.js
const curriculumPath = path.join(__dirname, '../src/data/curriculumData.js');
if (fs.existsSync(curriculumPath)) {
  let content = fs.readFileSync(curriculumPath, 'utf-8');
  content = content
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2728}\u{2B50}\u{2705}\u{2757}\u{203C}]/gu, '')
    .replace(/###\s*/g, '')
    .replace(/##\s*/g, '')
    .replace(/\*\*/g, '');
  fs.writeFileSync(curriculumPath, content, 'utf-8');
  console.log('Cleaned curriculumData.js');
}

console.log('All dataset files successfully cleaned and sanitized!');
