export interface HelpArticle {
  slug: string;
  category:
    | "Getting started"
    | "Sign-in and passkeys"
    | "Evermora Portal"
    | "Admin Dashboard"
    | "Program Kiosk"
    | "Privacy and security";
  title: string;
  summary: string;
  content: string[];
}

export const articles: HelpArticle[] = [
  {
    slug: "sign-in-with-a-passkey",
    category: "Sign-in and passkeys",
    title: "Sign in with a passkey",
    summary:
      "Use your device’s secure passkey to access Evermora without a reusable password.",
    content: [
      "Open the Evermora Portal and select Continue with a passkey.",
      "Follow your browser or device prompt. Depending on your device, you may use a fingerprint, face recognition, device PIN, or security key.",
      "Evermora receives only the public credential needed to verify the sign-in. Your biometric information remains on your device.",
    ],
  },
  {
    slug: "open-an-evermora-application",
    category: "Evermora Portal",
    title: "Open an Evermora application",
    summary:
      "Use Evermora.one as the secure starting point for applications and support.",
    content: [
      "Sign in at evermora.one and select the application you need.",
      "Each application performs its own authorization check. Seeing an application in the portal does not automatically grant access to its protected information.",
      "If an application says you do not have permission, contact your organization administrator.",
    ],
  },
  {
    slug: "admin-dashboard-access",
    category: "Admin Dashboard",
    title: "Access the Admin Dashboard",
    summary:
      "Administrator access requires both an authorized identity and an active administrative role.",
    content: [
      "Open the Admin Dashboard from the Evermora Portal.",
      "Complete the application’s passkey sign-in when prompted.",
      "Your organization controls administrative roles. A successful Evermora Portal sign-in does not by itself grant administrator access.",
    ],
  },
  {
    slug: "program-kiosk-basics",
    category: "Program Kiosk",
    title: "Program Kiosk basics",
    summary:
      "Learn how the approved shared-device experience differs from a personal portal session.",
    content: [
      "The Program Kiosk is intended for an approved tablet assigned to a care program.",
      "Caregivers scan or enter their badge and verify with the configured passcode.",
      "End your session when finished. Never leave private program information visible for the next user.",
    ],
  },
  {
    slug: "troubleshoot-passkey-sign-in",
    category: "Sign-in and passkeys",
    title: "Troubleshoot passkey sign-in",
    summary:
      "Resolve common browser, device, and passkey prompt issues.",
    content: [
      "Confirm that you are using the correct Evermora address and that your device has an internet connection.",
      "If the passkey prompt does not appear, retry the sign-in and confirm that your browser permits passkey prompts.",
      "If your passkey is unavailable or your device was replaced, contact support for a controlled account-recovery process.",
    ],
  },
  {
    slug: "protect-private-information",
    category: "Privacy and security",
    title: "Protect private information when requesting help",
    summary:
      "Know what information should not be sent through ordinary support email.",
    content: [
      "Do not include health information, care records, diagnoses, medication details, Social Security numbers, payment-card information, passcodes, tokens, or private keys in ordinary email.",
      "You may include your name, organization, application name, a general description of the problem, and a request identifier shown by Evermora.",
      "Evermora Support will direct you to an appropriate secure channel if additional sensitive context is required.",
    ],
  },
];
