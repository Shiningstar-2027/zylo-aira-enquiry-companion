import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

const title = "Privacy Policy | Zylo AI Lab";
const description = "How Zylo AI Lab handles enquiries, Aira conversations, website analytics and browser storage, and how to contact us about your information.";
export const Route = createFileRoute("/privacy-policy")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy" intro="This policy explains how Zylo AI Lab, Bengaluru, handles information when you visit our website, request an audit, submit an enquiry or use Ask Aira.">
      <section><h2>1. Information you provide</h2>
        <p>Our Contact, Free AI Growth Audit and Aira enquiry forms collect your name, business name, email address and phone/WhatsApp number. They may also collect your industry, selected service, business goals, website/social link and the description you choose to share.</p>
        <p>Aira conversations, replies and enquiry summaries are stored, even if you do not submit an enquiry form. The instant diagnostic calculates estimates in your browser. If you include an estimate in an audit request, its inputs and results are saved with that request.</p>
        <p>Please do not enter passwords, payment details, patient records or other sensitive or confidential information in forms or Aira chat.</p>
      </section>
      <section><h2>2. Why we use this information</h2>
        <p>We use it to understand your requirements, respond to your enquiry, prepare an audit or proposal, continue your Aira conversation and manage follow-ups. Submitting contact details lets our representative contact you about your request; it is not a newsletter subscription.</p>
      </section>
      <section><h2>3. Storage and AI processing</h2>
        <p>Enquiries and Aira conversations are stored in Lovable Cloud and reviewed through our owner dashboard. Lovable provides our website hosting and supporting services. Aira sends your message and recent conversation context through Lovable’s AI Gateway to an AI model provider (currently Anthropic) to generate replies. AI output can be inaccurate; a Zylo representative should confirm important details.</p>
        <p>Service providers process information needed to deliver these features. See <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">Lovable’s privacy policy</a> and <a href="https://www.anthropic.com/legal/privacy" target="_blank" rel="noopener noreferrer">Anthropic’s privacy information</a> for information about those providers. Provider handling of business-service data may also be governed by their service agreements.</p>
      </section>
      <section><h2>4. Website analytics</h2>
        <p>Lovable’s analytics uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify visitors. Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">Lovable’s privacy policy</a> explains how it handles it.</p>
        <p>It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and clicks on buttons and links. Detailed data is kept for 90 days and daily summaries for a year.</p>
        <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal.</p>
        <p>We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and does not identify you.</p>
      </section>
      <section><h2>5. Cookies and browser storage</h2>
        <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
        <p>Aira stores a conversation identifier in your browser’s local storage so it can retrieve your conversation when you return. “New conversation” starts a new identifier; it does not delete the previous stored conversation. Owner sign-in also stores session information in the owner’s browser to keep them signed in. These are separate from Lovable’s cookie-free visitor analytics.</p>
        <p>You can clear local storage and cookies using your browser settings. Doing so may remove access to your previous Aira conversation or sign you out.</p>
      </section>
      <section><h2>6. Fonts, media and external links</h2>
        <p>The website loads Google Fonts. Google receives the IP address, requested font URL and request headers, including browser information and the referring page, to serve these fonts. The Fonts API does not set or log cookies. See <a href="https://developers.google.com/fonts/faq/privacy" target="_blank" rel="noopener noreferrer">Google Fonts’ privacy information</a>.</p>
        <p>Images and recorded voice demos are delivered from Lovable’s content delivery service. Playing a voice demo plays a recording; it does not activate your microphone or make a telephone call.</p>
        <p>WhatsApp and social-media buttons are external links, not embedded feeds. If you follow them, you leave our website and the destination’s own privacy policy applies. Information you send through WhatsApp is separate from a website enquiry.</p>
      </section>
      <section><h2>7. Retention, security and your choices</h2>
        <p>We use enquiry and conversation information for handling requests and related follow-up. This policy does not set a fixed retention period for those records. Contact us if you want us to review whether your information should be retained or removed. Some information may need to be retained where applicable law requires it.</p>
        <p>Access to the owner dashboard requires sign-in and owner authorisation. No internet service can guarantee absolute security. Depending on applicable law, you may request access, correction or deletion of your information, or ask us to stop contacting you. We may need to verify your identity before acting on a request.</p>
      </section>
      <section><h2>8. Contact and updates</h2>
        <p>For privacy questions or requests, email <a href="mailto:Info@Zyloailab.com">Info@Zyloailab.com</a> or call <a href="tel:+917411085246">+91 74110 85246</a>. Zylo AI Lab is located at 46/5 10th Cross, Manjunatha Layout, Marathahalli, Bengaluru, India.</p>
        <p>We may update this policy when our website or practices change. The date above identifies the latest version.</p>
      </section>
    </LegalPage>
  );
}