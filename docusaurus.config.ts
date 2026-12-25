import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: "Voyaging... (But Probably Taking a Nap)",
  tagline: "Don't worry, the bugs are napping too.",
  favicon: 'img/favicon.ico',

  // Set the production url of your site here
  url: 'https://andq95.github.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'andq95', // Usually your GitHub org/user name.
  projectName: 'andq95.github.io', // Usually your repo name.
  trailingSlash: false,

  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  stylesheets: [
    'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap',
  ],

  presets: [
    [
      'classic',
      {
        docs: false,
        blog: {showReadingTime: true},
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    colorMode: {respectPrefersColorScheme: true},
    navbar: {
      title: 'An Dang',
      logo: {
        alt: '',
        src: 'img/logo.png',
        width: 32,
        height: 32,
      },
      // The sections are on one page, so none of them is the active one.
      items: [
        {to: '/#career', label: 'Career', position: 'right', activeBaseRegex: '^$'},
        {to: '/#tools', label: 'Tools', position: 'right', activeBaseRegex: '^$'},
        {to: '/blog', label: 'Blog', position: 'right'},
      ],
    },
    footer: {
      links: [
        {label: 'GitHub', href: 'https://github.com/andq95'},
        {label: 'LinkedIn', href: 'https://www.linkedin.com/in/an-đặng-quốc-764a90173'},
      ],
      copyright: 'Keep moving forward. Naps allowed.',
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
