import nextVitals from "eslint-config-next/core-web-vitals";

export default [
  ...nextVitals,
  // Preserve the pre-upgrade lint baseline for existing effect synchronisation.
  // React Compiler is not enabled; changing these journeys is outside SEC01.
  { files: ["app/auth/page.tsx", "app/check/ui/CheckForm.tsx", "app/components/MobileMenu.tsx", "app/success/page.tsx"],
    rules: { "react-hooks/set-state-in-effect": "off" } },
  // Lazy initialisation of a stable request controller, not rendered state.
  { files: ["components/conversion/useRequestTask.ts"], rules: { "react-hooks/refs": "off" } },
  { files: ["components/seo/HeroCtaTextPanel.tsx"], linterOptions: { reportUnusedDisableDirectives: "off" } },
];
