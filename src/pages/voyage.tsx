import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import Voyage from '@site/src/components/Voyage';

export default function VoyagePage(): ReactNode {
  return (
    <Layout title="Voyage" description="Steer a sleepy turtle between the islands of An Dang's career." noFooter>
      <Head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&family=Be+Vietnam+Pro:wght@400;500;600&display=swap" />
      </Head>
      <main>
        <Voyage />
      </main>
    </Layout>
  );
}
