import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import blog from '@generated/docusaurus-plugin-content-blog/default/blog-post-list-prop-default.json';
import {CAREER, TOOLS} from './career';
import styles from './styles.module.css';

const day = new Intl.DateTimeFormat('en', {dateStyle: 'long', timeZone: 'UTC'});
const posts = blog.items.filter((post) => !post.unlisted).slice(0, 5);

/** The part of the homepage below the game: everything as plain text. */
export default function DryLand(): ReactNode {
  const links = useBrokenLinks();
  for (const id of ['career', 'tools', 'journal']) links.collectAnchor(id);

  return (
    <>
      <div className={styles.beach}>
        <a className={styles.hurry} href="#career">In a hurry? Read my travel notes</a>
      </div>
      <div className={styles.land}>
        <section id="career" className={styles.section}>
          <h2>My travel notes</h2>
          <p className={styles.lead}>The same trip on dry land, newest island first.</p>
          {CAREER.map(({role, where, when, done}) => (
            <article key={role} className={styles.job}>
              <div>
                <h3>{role}</h3>
                <p>{where}<br />{when}</p>
              </div>
              <ul>{done.map((line) => <li key={line}>{line}</li>)}</ul>
            </article>
          ))}
        </section>
        <div className={styles.pair}>
          <section id="tools" className={styles.section}>
            <h2>In the toolbox</h2>
            <dl className={styles.tools}>
              {TOOLS.map(({area, names}) => <div key={area}><dt>{area}</dt><dd>{names}</dd></div>)}
            </dl>
          </section>
          <section id="journal" className={styles.section}>
            <h2>Journal</h2>
            <ul className={styles.posts}>
              {posts.map(({title, permalink, date}) => (
                <li key={permalink}><Link to={permalink}>{title}</Link><time dateTime={date}>{day.format(new Date(date))}</time></li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
