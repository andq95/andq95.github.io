import {useEffect, type ReactNode} from 'react';
import Layout from '@theme/Layout';
import ReactGA from 'react-ga4';
import DryLand from '@site/src/components/DryLand';
import Voyage from '@site/src/components/Voyage';

export default function Home(): ReactNode {
  useEffect(() => ReactGA.initialize('G-YS7V4J17HJ'), []);

  return (
    <Layout description="An Dang is a Technical Lead at Blockpass in Ho Chi Minh City. Steer a sleepy turtle between the islands of this career, or read the travel notes.">
      <main>
        <h1 className="sr-only">An Dang, Technical Lead at Blockpass in Ho Chi Minh City</h1>
        <Voyage />
        <DryLand />
      </main>
    </Layout>
  );
}
