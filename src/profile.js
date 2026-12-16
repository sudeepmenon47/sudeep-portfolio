// Everything personal on the page lives here. The facts come from the CV.
// Pictures: the originals are in public/, the page loads the smaller copies named below.
// /avatar/face.webp is a small round-marker crop of public/3D_character_for_round_marker.png.
const CUTOUT = '/contact.webp' // trimmed from public/contact_me.png, transparent background

export const profile = {
  greeting: "Hi, I'm",
  name: 'Sudeep Menon',
  bio: 'Software engineer building reliable, scalable web applications that solve real-world problems.',
  resumeUrl: '/Sudeep_Menon_Software_Engineer_CV.pdf',
  contactUrl: '#contact',
  email: 'sudeepmenon47@gmail.com',
  linkedin: 'https://www.linkedin.com/in/sudeep-menon/',
  github: 'https://github.com/sudeepmenon47',
  chatUrl: '#contact', // change this when the chat is ready
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Work', href: '#work' },
    { label: 'Journey', href: '#story' },
    { label: 'Toolbox', href: '#skills' },
    { label: 'Milestones', href: '#certificates' },
  ],
}

export const about = {
  paragraphs: [
    "I'm a software engineer who enjoys building things and solving problems.",
    "With 7+ years of experience in software development, I've worked across backend, frontend and test automation. I enjoy turning ideas into practical solutions and exploring new technologies, especially where AI meets software development.",
    "I'm naturally curious, love figuring out how things work, and believe there's always something new to learn.",
  ],
  // Career order: the first one is the card on top.
  roles: [
    { title: 'Internship Trainee', place: 'MEETCS', photo: '/roles/internship-trainee.webp' },
    { title: 'Product Developer', place: 'MEETCS', photo: '/roles/product-developer.webp' },
    { title: 'Web Application Developer', place: 'Roundr Realtor Technology', photo: '/roles/web-application-developer.webp' },
    { title: 'Software Engineer', place: 'Edgescan', photo: '/roles/software-engineer.webp' },
  ],
  facts: [
    { value: '7+', label: 'Years building web applications' },
    { value: 'Python', label: 'Automation and scripting' },
    { value: 'React', label: 'Interactive, user-friendly interfaces' },
    { value: 'Java', label: 'Backend development & API engineering' },
  ],
}

export const work = [
  {
    art: 'vault',
    kind: 'Cybersecurity Platform',
    title: 'Edgescan',
    text: 'Worked on core Java components of the Edgescan security platform, from backend features and API testing to customer integrations and production support.',
    tags: ['Java', 'REST APIs', 'AWS EC2', 'Cypress', 'SQL', 'SSO'],
    points: [
      'Built Java features for licensing, credentials and browser recording.',
      'Owned API regression testing for REST APIs documented in Swagger.',
      'Built Cypress end-to-end tests for user and administrator applications.',
      'Configured customer SSO integrations with Okta, Azure and OneLogin.',
      'Investigated and resolved production and pre-production issues.',
    ],
  },
  {
    art: 'windows',
    kind: 'Property Technology',
    title: 'Roundr Office & Enterprise',
    text: 'Developed web applications for the property industry, working across Java backend services, React frontends and UI design for web, Android and iOS.',
    tags: ['Java', 'REST APIs', 'React', 'Redux', 'Figma', 'WordPress'],
    points: [
      'Developed Java REST APIs for Roundr Office and Roundr Enterprise.',
      'Built and maintained React frontend applications.',
      'Moved frontend state to Redux, making the apps easier to maintain.',
      'Designed UI layouts and user flows for web, Android and iOS using Figma.',
      "Improved the company's WordPress website.",
    ],
  },
  {
    art: 'modules',
    kind: 'Education & HR Technology',
    title: 'Educational ERP & HRMS',
    text: 'Developed education and HR management solutions, including ERP modules, payroll and gamification features, a resume parser and a recruitment platform website.',
    tags: ['PHP', 'CodeIgniter', 'Python', 'MySQL', 'WordPress', 'JavaScript', 'HTML/CSS'],
    points: [
      'Developed and unit-tested PHP modules for an Educational ERP.',
      'Worked directly with customers to gather requirements and troubleshoot issues.',
      "Built payroll and gamification modules for the company's HRMS.",
      'Developed a Python-based resume parser and WordPress portals.',
      'Created a responsive single-page website for the Briskhire recruitment platform.',
    ],
  },
]

export const story = [
  {
    year: '2023',
    title: 'Software Engineer',
    place: 'Edgescan, Dublin',
    dates: 'Aug 2023 to present',
    text: 'Building core Java features, owning API regression testing, writing Cypress tests, setting up customer SSO and resolving L2 and L3 incidents.',
    caption: 'into security',
    photo: '/story/into_security.webp', // cropped square from public/into_security.png
  },
  {
    year: '2022',
    title: 'Postgraduate Diploma in Cybersecurity',
    place: 'Dublin Business School, Ireland',
    dates: '2022 to 2023',
    text: 'Moved to Ireland and studied cybersecurity while working remotely for Roundr.',
    caption: 'hello, Dublin',
    photo: '/story/hello_dublin.webp', // cropped square from public/hello_dublin.png
  },
  {
    year: '2020',
    title: 'Web Application Developer',
    place: 'Roundr Realtor Technology, India',
    dates: 'Jun 2020 to Jun 2023, working remotely from Ireland from Jan 2022',
    text: 'Built Java REST APIs and React frontends for Roundr Office and Enterprise, moved state to Redux and designed UI flows in Figma.',
    caption: 'going full stack',
    photo: '/story/going_full_stack.webp', // cropped square from public/going_full_stack.png
  },
  {
    year: '2019',
    title: 'Product Developer',
    place: 'MEETCS, Navi Mumbai',
    dates: 'Jul 2019 to May 2020',
    text: 'Built PHP modules for an educational ERP, WordPress portals and a Python resume parser, working directly with customers.',
    caption: 'shipping products',
    photo: '/story/shipping_products.webp', // cropped square from public/shipping_products.png
  },
  {
    year: '2019',
    title: 'Internship Trainee',
    place: 'MEETCS, Navi Mumbai',
    dates: 'Jan 2019 to Jun 2019',
    text: 'Payroll and gamification modules for the company HRMS, and the Briskhire website.',
    caption: 'where it started',
    photo: '/story/where_it_started.webp', // cropped square from public/where_it_started.png
  },
]

// tone: red, ink, white or peach
export const skills = [
  ['Java', 'red'], ['Python', 'white'], ['JavaScript', 'ink'], ['REST APIs', 'peach'], ['React', 'white'],
  ['SQL', 'peach'], ['Redux', 'red'], ['Cypress', 'white'], ['AWS EC2', 'ink'], ['PHP', 'peach'],
  ['HTML', 'white'], ['OOP', 'ink'], ['Swagger', 'peach'], ['MySQL', 'red'], ['Agile', 'white'],
  ['Figma', 'peach'], ['API testing', 'white'], ['CSS', 'red'], ['Allure', 'peach'], ['Rollbar', 'ink'],
  ['Unit testing', 'white'], ['WordPress', 'peach'], ['E2E testing', 'red'], ['CodeIgniter', 'white'], ['DevTools', 'peach'],
].map(([name, tone]) => ({ name, tone }))

export const certificates = [
  { title: 'Postgraduate Diploma in Cybersecurity', school: 'Dublin Business School, Ireland', years: '2022 to 2023' },
  { title: 'Master of Computer Application (MCA)', school: "NCRD's Sterling Institute of Management Studies, University of Mumbai", years: '2016 to 2019' },
  { title: "Bachelor's Degree in Computer Science", school: 'Smt. Chandibai Himathmal Mansukhani College, India', years: '2013 to 2016' },
]

export const numbers = [
  { value: 7, suffix: '+', label: 'years of experience' },
  { value: 3, label: 'companies' },
  { value: 5, label: 'programming languages' },
  { value: 3, label: 'degrees and diplomas' },
]

export const contact = {
  text: "Hiring, collaborating or just want to say hi? I'm based in Dublin and my inbox is open.",
  photo: CUTOUT,
}

export const avatar = '/avatar/face.webp' // rides along the timeline
