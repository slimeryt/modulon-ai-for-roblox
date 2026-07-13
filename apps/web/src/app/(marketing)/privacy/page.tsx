export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 prose prose-invert">
      <h1>Privacy Policy</h1>
      <p>Last updated: {new Date().toISOString().slice(0, 10)}</p>
      <p>
        We collect account information via Clerk (email, name) and store project data you
        submit (scripts, descriptions) to provide coaching.
      </p>
      <p>
        We do not sell your data. We do not use your code to train AI models. You can delete
        projects at any time.
      </p>
      <p>Payment processing is handled by Stripe. We do not store card numbers.</p>
    </div>
  );
}
