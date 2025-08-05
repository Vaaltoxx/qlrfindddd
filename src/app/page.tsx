
import AnimatedBackground from '../components/AnimatedBackground'
import HeroSearch from '../components/HeroSearch'
import HowItWorks from '../components/HowItWorks'
import ProductCatalogBar from '../components/ProductCatalogBar'
import SupportedAgents from '../components/SupportedAgents'
import ReferralPromoModalWrapper from '../components/ReferralPromoModalWrapper'



// Metadata natif Next.js pour SEO (remplace Helmet)
export const metadata = {
  title: 'QLRFind.me - QC Photos, Agent Comparison, and Alternative to Finds.ly',
  description:
    'QLRFind.me is the ultimate free alternative to Finds.ly for viewing all QC Photos, tracking reps, and comparing all agents for Taobao, 1688, Weidian. Find the best price, weight, and your own affiliate links!',
  keywords:
    'qc photos, findsly alternative, agent comparison, reps, taobao, 1688, weidian, superbuy, sugargoo, lovegobuy, cssbuy, mulebuy, cnfans, resell, sneakers, streetwear, qlrfind',
  openGraph: {
    title: 'QLRFind.me — The Finds.ly Alternative for Reps, QC, Agent Comparison',
    description:
      'Lost Finds.ly? QLRFind.me is your new home for all agent links, QC photo galleries, rep info, and buying with your OWN codes. Everything for Taobao, 1688, and Weidian.',
    url: 'https://qlrfind.me',
    type: 'website',
    images: [
      {
        url: 'https://qlrfind.me/og-image.png',
        width: 1200,
        height: 630,
        alt: 'QLRFind.me',
      },
    ],
  },
  alternates: {
    canonical: 'https://qlrfind.me',
  },
}

export default function HomePage() {
  return (
    <div className="relative bg-[#0E161D] min-h-screen">
      <AnimatedBackground />
      <HeroSearch />
      <HowItWorks />
      <ProductCatalogBar />
      <SupportedAgents />
      <ReferralPromoModalWrapper />
    </div>
  )
}