// The trip again as a list, newest first. The game tells the same story in src/components/Voyage/story.ts.
export interface Job { role: string; where: string; when: string; done: string[] }

export const CAREER: Job[] = [
  {
    role: 'Technical Lead',
    where: 'Blockpass',
    when: 'January 2023 to now',
    done: [
      'Lead a back-end and a front-end developer from planning to release, reviewing work and mentoring along the way.',
      'Own the service architecture, including key technology choices and where to split or merge services.',
      'Turn business requirements into feature and technical designs.',
      'Improve security, reliability and cost, and handle production incidents.',
    ],
  },
  {
    role: 'Back-end Lead',
    where: 'Blockpass',
    when: 'April to December 2022',
    done: [
      'Introduced code reviews, coding standards and a shared project structure.',
      'Made automated tests part of deployment, and documented APIs so front end and back end could work in parallel.',
      'Split large tasks into smaller, more frequent releases, cleaned up old code and fixed slow queries.',
    ],
  },
  {
    role: 'DevOps Developer',
    where: 'Blockpass',
    when: 'January 2019 to April 2022',
    done: [
      'Automated how projects are built and deployed.',
      'Deployed and maintained the in-house databases.',
    ],
  },
  {
    role: 'Back-end Developer',
    where: 'Blockpass',
    when: 'July 2017 to January 2019',
    done: [
      'Shipped the user registration flow.',
      "Built an OAuth flow that lets third-party services verify a user's session.",
      'Joined after a one-month trial at Infinity Blockchain Labs, where Blockpass began as a project before becoming its own company.',
    ],
  },
  {
    role: 'Computer Science',
    where: 'Ho Chi Minh University of Technology',
    when: '2013 to 2022',
    done: [
      "Master's degree, 2018 to 2022, while working at Blockpass.",
      "Bachelor's degree, 2013 to 2018, with an internship at Gameloft in 2016.",
    ],
  },
];

export const TOOLS = [
  { area: 'Back end', names: 'Node.js, TypeScript' },
  { area: 'Databases', names: 'MongoDB, Redis' },
  { area: 'Cloud', names: 'Google Cloud, Cloudflare' },
  { area: 'Deployment', names: 'Docker, Jenkins, GitHub Actions' },
];
