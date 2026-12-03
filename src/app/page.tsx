import GameApp from "@/components/game/GameApp";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Santa GPT",
  applicationCategory: "LifestyleApplication",
  url: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  inLanguage: "en-IN",
  description: "A pixel-art Christmas adventure that uses AI to recommend personalized gifts within a budget in INR.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
};

export default function Page() {
  return (
    <>
      <h1 className="sr-only">Santa GPT: AI gift recommendations in a pixel-art Christmas adventure</h1>
      <p className="sr-only">
        Answer a few quests about the person you are shopping for, set a budget in rupees, and Santa&apos;s AI workshop suggests personalized gift ideas with reasons and
        price estimates.
      </p>
      <GameApp />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
