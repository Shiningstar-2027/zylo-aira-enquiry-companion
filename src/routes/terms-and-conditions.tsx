import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

const title = "Terms & Conditions | Zylo AI Lab";
const description = "Terms for using Zylo AI Lab’s website, enquiries, Ask Aira, recorded voice demonstrations and illustrative time and rupee estimates.";
export const Route = createFileRoute("/terms-and-conditions")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: TermsAndConditions,
});

function TermsAndConditions() {
  return (
    <LegalPage title="Terms & Conditions" intro="These terms cover use of Zylo AI Lab’s website and its enquiry, AI assistant and demonstration features. Please read them before using the site.">
      <section><h2>1. Website purpose</h2>
        <p>This website introduces Zylo AI Lab’s digital and AI solutions and lets you contact our team. It provides general information, not professional legal, financial or medical advice. If you do not agree with these terms, please do not use the website.</p>
      </section>
      <section><h2>2. Enquiries and service agreements</h2>
        <p>Submitting an enquiry or requesting a Free AI Growth Audit is a request for our team to review your requirements. It does not confirm a booking, create a paid service agreement or guarantee a response time or business outcome.</p>
        <p>Project scope, pricing, timelines, payment terms, deliverables, intellectual-property ownership and ongoing support must be agreed separately in writing. This website does not collect payments. Only an authorised Zylo representative can confirm a proposal or commitment.</p>
      </section>
      <section><h2>3. Ask Aira</h2>
        <p>Aira is an AI assistant, not a human representative. Replies may be incomplete or incorrect and do not constitute confirmed quotes, commitments or professional advice. Aira cannot itself send WhatsApp messages or emails, book calendar appointments or guarantee availability. Use the enquiry form to connect with our team and confirm important details.</p>
      </section>
      <section><h2>4. Recorded voice demonstrations</h2>
        <p>The clinic, real-estate and customer-service scenarios are illustrative, pre-generated recordings. They are not actual client calls, testimonials, live telephone agents or evidence of a completed appointment. Playback does not place a call or listen to your microphone. A working customer solution requires a separately agreed implementation and any necessary integrations.</p>
      </section>
      <section><h2>5. Diagnostic and financial estimates</h2>
        <p>The instant diagnostic uses editable example assumptions to estimate hours freed, potentially recovered enquiries, rupee capacity value and optional ROI. Results are illustrations, not verified savings, revenue forecasts, price quotations or guarantees.</p>
        <p>Capacity value represents estimated time multiplied by your assumed hourly cost; it is not cash profit or guaranteed cost reduction. Recovered enquiries are not confirmed sales. Actual results depend on your data, processes, adoption and implementation costs. Obtain a tailored assessment before making business decisions.</p>
      </section>
      <section><h2>6. Responsible use</h2>
        <p>Provide accurate information that you have permission to share. Do not submit sensitive personal records, passwords or payment details. Do not misuse the site, send unlawful content, attempt unauthorised access, interfere with its operation or use it to harm others.</p>
      </section>
      <section><h2>7. Content and third-party services</h2>
        <p>Zylo AI Lab’s branding and original website content belong to Zylo AI Lab or their respective rights holders. You may view and use the site to evaluate our services; other use must respect applicable intellectual-property rights.</p>
        <p>External websites and services have their own terms. Links do not imply that Zylo controls their availability or content. Information handling on this site is explained in our <Link to="/privacy-policy">Privacy Policy</Link>.</p>
      </section>
      <section><h2>8. Availability and responsibility</h2>
        <p>We aim to keep the website useful and accurate, but cannot promise uninterrupted availability or error-free content. Features may change or be temporarily unavailable. To the extent permitted by law, we are not responsible for losses arising solely from reliance on illustrative demos, estimates or unconfirmed AI output. Nothing in these terms excludes rights or liability that cannot lawfully be excluded.</p>
      </section>
      <section><h2>9. Governing law and contact</h2>
        <p>These website terms are governed by the laws of India. Subject to applicable law and any mandatory rights you have, disputes concerning these terms fall under the competent courts in Bengaluru, Karnataka.</p>
        <p>For questions, contact <a href="mailto:Info@Zyloailab.com">Info@Zyloailab.com</a> or <a href="tel:+917411085246">+91 74110 85246</a>. Our address is 46/5 10th Cross, Manjunatha Layout, Marathahalli, Bengaluru, India.</p>
        <p>We may revise these terms as the website changes. The date above identifies the latest version. Separate written client agreements govern the services covered by those agreements.</p>
      </section>
    </LegalPage>
  );
}