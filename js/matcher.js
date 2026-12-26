// Job description ke skills ko resume mein dhoondhta hai
const SKILLS = [
  "HTML", "CSS", "JavaScript", "TypeScript", "React", "Angular", "Vue",
  "Node", "Express", "Python", "Django", "Flask", "Java", "PHP", "C++",
  "SQL", "MySQL", "PostgreSQL", "MongoDB", "REST API", "Git", "GitHub",
  "Bootstrap", "Tailwind", "Responsive Design", "Docker", "AWS",
  "Data Structures", "Problem Solving", "Communication", "Teamwork"
];

// Ek hi skill ke alag naam
const PATTERNS = {
  "HTML": "html5?",
  "CSS": "css3?",
  "React": "react(\\.?js)?",
  "Node": "node(\\.?js)?",
  "Express": "express(\\.?js)?",
  "Vue": "vue(\\.?js)?",
  "REST API": "rest(ful)?\\s*apis?",
  "Responsive Design": "responsive",
  "C++": "c\\+\\+"
};

function hasSkill(text, skill) {
  const pattern = PATTERNS[skill] || skill.toLowerCase();
  // Aage-peechhe letter na ho, taaki "Java" "JavaScript" se match na ho
  return new RegExp(`(^|[^a-z0-9])(${pattern})(?![a-z0-9+])`, "i").test(text);
}

function matchKeywords(jd, resume) {
  const needed = SKILLS.filter(skill => hasSkill(jd, skill));
  const matched = needed.filter(skill => hasSkill(resume, skill));
  const missing = needed.filter(skill => !matched.includes(skill));
  const score = needed.length ? Math.round(matched.length / needed.length * 100) : 0;
  return { needed, matched, missing, score };
}
