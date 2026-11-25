export const brand = {
  name: "Mimo Studio",
  wordmark: "mimo.",
  descriptor: "estúdio de personalização",
  description: "Canecas, presentes e outras ideias feitas do seu jeito.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || (
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"
  ),
  logo: { label: "Mimo Studio", icon: "/icon.svg" },
};
