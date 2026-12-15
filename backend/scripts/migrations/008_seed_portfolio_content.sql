USE portfolio_db;

UPDATE portfolio_content
SET data_json = JSON_OBJECT(
  'fullName', 'JAGRITI MANDAL',
  'monogram', 'JM',
  'roleTitle', 'Full Stack Developer · AI/ML Developer',
  'heroEyebrow', 'SOFTWARE ENGINEER · INDIA',
  'heroTitle', 'Building thoughtful',
  'heroTitleAccent', 'digital systems.',
  'availabilityLabel', 'OPEN TO',
  'availability', 'Full-time roles · Freelance work',
  'heroSummary', 'I build backend APIs, database-driven applications, and business workflows, while collaborating across frontend experiences.',
  'heroExperienceLabel', 'Explore my experience',
  'heroContactLabel', 'Get in touch',
  'heroNote', 'Python and machine learning fundamentals · B.Tech CSE (Data Science)',
  'toolkitLabel', 'CURRENT TOOLKIT',
  'toolkitOne', 'JavaScript', 'toolkitOneMeta', 'UI / API',
  'toolkitTwo', 'Vue + Node', 'toolkitTwoMeta', 'Full stack',
  'toolkitThree', 'MySQL', 'toolkitThreeMeta', 'Data layer',
  'aboutEyebrow', '01 / A LITTLE ABOUT ME',
  'aboutHeading', 'Curious by nature.', 'aboutHeadingAccent', 'Practical by design.',
  'aboutParagraphOne', 'I’m Jagriti, a software engineer focused on full-stack development and applied AI/ML. My work includes backend APIs, database-driven applications, authentication, and business workflows.',
  'aboutParagraphTwo', 'At DevFloww, I’ve contributed to full-stack development and backend work on an HRMS project. During my internship at CollegeTips, I worked on AI-driven content and automation tasks and gained exposure to data processing and model evaluation.',
  'educationLabel', 'EDUCATION', 'degree', 'B.Tech CSE (Data Science)',
  'institution', 'Future Institute of Engineering and Management', 'academicResult', 'CGPA 8.75',
  'skillsEyebrow', '02 / TOOLKIT', 'skillsHeading', 'Skills with',
  'skillsHeadingAccent', 'real-world context.',
  'skillsAside', 'Technologies I’ve used in development work and practical learning. No arbitrary proficiency scores.',
  'skillsHint', 'SELECT A NODE TO EXPLORE',
  'skillsCaption', 'A snapshot of tools and areas reflected in my current work and learning.',
  'skillsFootnote', 'Specific tools and cloud experience can be added once confirmed.',
  'experienceEyebrow', '03 / EXPERIENCE', 'experienceHeading', 'Learning through',
  'experienceHeadingAccent', 'shipping real work.', 'experienceConsoleLabel', 'CAREER TRACE',
  'experienceFileLabel', 'PROFESSIONAL_PROFILE.LOG', 'experienceFocus', 'Full Stack · Applied AI / ML',
  'experienceStatus', 'Open to opportunities', 'experienceSignal', 'EXPERIENCE INDEX READY',
  'experienceRecordLabel', 'CAREER RECORD',
  'projectsEyebrow', '04 / SELECTED WORK', 'projectsHeading', 'Ideas made',
  'projectsHeadingAccent', 'useful.', 'servicesEyebrow', '05 / WHAT I CAN DO',
  'servicesHeading', 'Ways to', 'servicesHeadingAccent', 'work together.',
  'contactEyebrow', '06 / NEXT STEPS', 'contactHeading', 'Have a good',
  'contactHeadingAccent', 'problem to solve?',
  'contactDescription', 'I’m open to conversations about software roles, freelance projects, and technical collaboration.',
  'contactEmail', 'jagritimandal484@gmail.com', 'contactActionLabel', 'Email me',
  'resumeLabel', 'Download resume', 'footerRole', 'Full Stack Developer · AI/ML Developer',
  'footerBackLabel', 'Back to home ↑', 'visitorCountLabel', 'ALL-TIME VISITORS'
)
WHERE content_type = 'profile' AND JSON_TYPE(data_json) = 'NULL';

UPDATE portfolio_content
SET data_json = JSON_ARRAY(
  JSON_OBJECT('title', 'Backend Development', 'description', 'Server-side applications, APIs, and authentication.', 'items', JSON_ARRAY('Node.js', 'Express.js', '.NET', 'REST API', 'JWT Authentication')),
  JSON_OBJECT('title', 'Frontend Development', 'description', 'Web interface development with modern frontend technologies.', 'items', JSON_ARRAY('JavaScript', 'React.js', 'Vue.js', 'HTML5', 'CSS3')),
  JSON_OBJECT('title', 'Database Management', 'description', 'Relational and document database technologies.', 'items', JSON_ARRAY('MongoDB', 'MySQL', 'PostgreSQL')),
  JSON_OBJECT('title', 'Programming', 'description', 'Programming languages used across application development.', 'items', JSON_ARRAY('Python', 'JavaScript', 'C#')),
  JSON_OBJECT('title', 'AI & Machine Learning', 'description', 'Machine learning, deep learning, language models, and computer vision.', 'items', JSON_ARRAY('Machine Learning', 'Deep Learning', 'LLMs', 'OpenCV', 'CNN')),
  JSON_OBJECT('title', 'Cloud & DevOps', 'description', 'Cloud infrastructure, delivery automation, and developer tooling.', 'items', JSON_ARRAY('AWS', 'CI/CD', 'Git', 'GitHub', 'Linux')),
  JSON_OBJECT('title', 'Tools & Design', 'description', 'Tools used for development, API work, interface design, and data grids.', 'items', JSON_ARRAY('VS Code', 'Postman', 'Figma', 'AG Grid'))
)
WHERE content_type = 'skills' AND JSON_LENGTH(data_json) = 0;

UPDATE portfolio_content
SET data_json = JSON_ARRAY(
  JSON_OBJECT('date', '2025 — PRESENT', 'role', 'Full Stack Developer', 'organization', 'HRMS Project · DevFloww', 'description', 'Led backend architecture and API development, defined database schemas and validation strategies, and implemented role-based authentication and authorization.'),
  JSON_OBJECT('date', 'JUL 2024 — AUG 2024', 'role', 'AI Intern', 'organization', 'CollegeTips', 'description', 'Worked on AI-driven content and automation tasks, with exposure to data processing and model evaluation workflows.')
)
WHERE content_type = 'experience' AND JSON_LENGTH(data_json) = 0;

UPDATE portfolio_content
SET data_json = JSON_OBJECT(
  'title', 'Jagriti Mandal Resume',
  'url', '/resume.pdf',
  'fileName', 'Jagriti-Mandal-Resume.pdf',
  'description', 'Full Stack Developer · AI/ML Developer'
)
WHERE content_type = 'resume' AND JSON_TYPE(data_json) = 'NULL';
