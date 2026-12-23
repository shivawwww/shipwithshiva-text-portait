// Adapted from DeskCharm (api/subscribe.js): email signup -> Resend notification.
// Env vars required in Vercel: RESEND_API_KEY (same as DeskCharm project),
// NOTIFY_EMAIL (where signup notifications go; kept in env, not in this public repo).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  if (!email || !EMAIL_RE.test(email) || email.length > 254) {
    return res.status(400).json({ error: "Invalid email" });
  }
  if (!process.env.RESEND_API_KEY || !process.env.NOTIFY_EMAIL) {
    console.error("Missing RESEND_API_KEY or NOTIFY_EMAIL env var");
    return res.status(503).json({ error: "Email capture not configured" });
  }
  try {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Ship with Shiva <onboarding@resend.dev>",
        to: process.env.NOTIFY_EMAIL,
        subject: "New Love Letter Portrait user",
        text: `New Love Letter Portrait user: ${email}\nTime: ${new Date().toISOString()}`,
      }),
    });
    if (!resendRes.ok) {
      console.error("Resend error:", await resendRes.text());
      return res.status(502).json({ error: "Notification failed" });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Subscribe handler error:", err);
    return res.status(500).json({ error: "Server error" });
  }
}
