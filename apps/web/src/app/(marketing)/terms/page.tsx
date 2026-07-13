export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 prose prose-invert">
      <h1>Terms of Service</h1>
      <p>Last updated: {new Date().toISOString().slice(0, 10)}</p>
      <p>
        Modulon for Roblox provides AI-assisted coaching for Roblox game development. By using
        this service you agree to use it responsibly and not to abuse API limits.
      </p>
      <p>
        Modulon for Roblox is not affiliated with Roblox Corporation. Roblox is a trademark of
        Roblox Corporation.
      </p>
      <p>AI responses may be inaccurate. Always verify code before publishing games.</p>
    </div>
  );
}
