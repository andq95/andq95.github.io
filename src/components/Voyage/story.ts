// The texts of the game. Islands are in the order of the trip. The ids are the names of
// the places in art/ocean.map.json: an island is a buoy, and a bit can be a treasure.

export interface Bit {
  /** Only for a bit that lies on the map as a treasure. */
  id?: string;
  name: string;
  when: string;
  text: string;
}
export interface Island {
  id: string;
  title: string;
  when: string;
  text: string;
  bits: Bit[];
  links?: { label: string; href: string }[];
}

export const INTRO = {
  title: 'Hi there. I am An.',
  when: 'Technical Lead at Blockpass, Ho Chi Minh City',
  text: 'I am a sleepy turtle exploring the ocean. These are the islands I have found so far.',
};

export const ISLANDS: Island[] = [
  {
    id: 'university',
    title: 'Ho Chi Minh University of Technology',
    when: '2013 to 2018',
    text: "My first island. I slid into the water here, studying for a Bachelor's degree in Computer Science.",
    bits: [
      { id: 'gameloft', name: 'Gameloft internship', when: 'June to September 2016', text: 'A four-month internship at Gameloft while I was still studying.' },
    ],
  },
  {
    id: 'infinity',
    title: 'Infinity Blockchain Labs',
    when: 'June 2017',
    text: 'A short stop: a one-month trial as a back-end developer. Then I was assigned to a project called Blockpass, which later became a company of its own.',
    bits: [],
  },
  {
    id: 'backend',
    title: 'Back-end Developer at Blockpass',
    when: 'Jul 2017 to Jan 2019',
    text: 'I liked this stretch of ocean, so I stayed. I worked on how people sign up and sign in.',
    bits: [
      { name: 'User registration', when: 'Back-end Developer', text: 'I shipped the user registration flow.' },
      { id: 'oauth', name: 'OAuth sessions', when: 'Back-end Developer', text: "I built an OAuth flow that lets third-party services verify a user's session." },
      { id: 'bachelor', name: "Bachelor's degree", when: '2018', text: 'Graduated in Computer Science, already working at Blockpass.' },
    ],
  },
  {
    id: 'devops',
    title: 'DevOps Developer at Blockpass',
    when: 'Jan 2019 to Apr 2022',
    text: 'I got curious about what happens after the code is written, so I swam over to building, deploying and keeping things running.',
    bits: [
      { name: 'Automatic deployments', when: 'DevOps Developer', text: 'I automated how our projects are built and deployed.' },
      { id: 'databases', name: 'In-house databases', when: 'DevOps Developer', text: 'I deployed our in-house databases and kept them maintained.' },
      { id: 'master', name: "Master's degree", when: '2018 to 2022', text: "A Master's in Computer Science from Ho Chi Minh University of Technology, studied alongside the day job." },
    ],
  },
  {
    id: 'backend-lead',
    title: 'Back-end Lead at Blockpass',
    when: 'Apr to Dec 2022',
    text: 'The first time others followed my route. My job was to make back-end work smoother for everyone.',
    bits: [
      { name: 'Reviews and standards', when: 'Back-end Lead', text: 'I introduced code reviews, coding standards and a shared project structure.' },
      { id: 'tests-and-docs', name: 'Tests and API docs', when: 'Back-end Lead', text: 'Automated tests became part of deployment, and documented APIs let front end and back end work in parallel.' },
      { name: 'Smaller releases', when: 'Back-end Lead', text: 'We split big tasks into smaller, more frequent releases, cleaned up old code and fixed slow queries.' },
    ],
  },
  {
    id: 'tech-lead',
    title: 'Technical Lead at Blockpass',
    when: 'Jan 2023 to now',
    text: 'I no longer explore alone. Two developers travel with me, one back-end and one front-end.',
    bits: [
      { name: 'A team of two', when: 'Technical Lead', text: 'I lead two developers from planning to release, reviewing their work and mentoring along the way.' },
      { name: 'Service architecture', when: 'Technical Lead', text: 'I own how our services fit together: key technology choices, and where to split or merge.' },
      { name: 'Feature design', when: 'Technical Lead', text: 'I turn business requirements into feature and technical designs.' },
      { id: 'safe-and-steady', name: 'Safe and steady', when: 'Technical Lead', text: 'I improve security, reliability and cost, and handle production incidents when they happen.' },
    ],
  },
  {
    id: 'not-explored',
    title: 'Open water',
    when: 'Next',
    text: 'I have not explored this part yet. If you know a good island, come and say hello.',
    bits: [],
    links: [
      { label: 'GitHub', href: 'https://github.com/andq95' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/an-đặng-quốc-764a90173' },
    ],
  },
];

export const TREASURES = ISLANDS.flatMap((island) => island.bits).filter((bit) => bit.id);
export const BUG_COUNT = 5;

export const bugNote = (found: number) =>
  found === BUG_COUNT
    ? { title: 'All five, still sleepy', when: 'Bug hunt complete', text: 'You found every bug on the map, and they all went back to sleep. Ready for production.' }
    : { title: 'Shh.', when: 'Napping bug', text: `This one went straight back to sleep. ${BUG_COUNT - found} more somewhere on the map.` };
