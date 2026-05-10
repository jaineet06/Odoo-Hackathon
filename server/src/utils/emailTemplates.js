const appUrl = () => (process.env.APP_URL || "http://localhost:5173").replace(/\/$/, "");

function layout(innerHtml, preheader = "") {
  const base = appUrl();
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Traveloop</title>
</head>
<body style="margin:0;background:#f8f6f1;font-family:Arial,Helvetica,sans-serif;color:#1a1a2e;">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${preheader}</div>` : ""}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8f6f1;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:#1b4332;padding:20px 32px;text-align:center;">
              <span style="font-size:22px;color:#ffffff;">✈️ Traveloop</span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${innerHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#f8f6f1;padding:24px 32px;text-align:center;font-size:12px;color:#6b7280;">
              <p style="margin:0 0 8px;">Traveloop — Plan less. Explore more.</p>
              <a href="${base}" style="color:#2d6a4f;">Visit Traveloop</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function welcomeEmail(name) {
  const base = appUrl();
  const subject = `Welcome to Traveloop, ${name}! ✈️`;
  const html = layout(
    `
    <h1 style="margin:0 0 16px;font-size:24px;color:#1b4332;">Start your journey</h1>
    <p style="margin:0 0 24px;font-size:16px;line-height:1.6;">Hey ${name}, welcome aboard! You can plan trips, discover cities, and share stories with travelers worldwide.</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:24px;">
      <tr>
        <td width="33%" style="padding:8px;vertical-align:top;">
          <div style="border:1px solid #e5e7eb;border-radius:12px;padding:12px;text-align:center;">
            <strong>Plan Trips</strong><br/><span style="font-size:12px;color:#6b7280;">Itineraries & stops</span>
          </div>
        </td>
        <td width="33%" style="padding:8px;vertical-align:top;">
          <div style="border:1px solid #e5e7eb;border-radius:12px;padding:12px;text-align:center;">
            <strong>Discover Cities</strong><br/><span style="font-size:12px;color:#6b7280;">Guides & activities</span>
          </div>
        </td>
        <td width="33%" style="padding:8px;vertical-align:top;">
          <div style="border:1px solid #e5e7eb;border-radius:12px;padding:12px;text-align:center;">
            <strong>Community</strong><br/><span style="font-size:12px;color:#6b7280;">Tips & inspiration</span>
          </div>
        </td>
      </tr>
    </table>
    <p style="text-align:center;margin:0;">
      <a href="${base}/trips/create" style="display:inline-block;background:#2d6a4f;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:12px;font-weight:bold;">Plan Your First Trip</a>
    </p>
    <p style="margin:24px 0 0;font-size:14px;color:#6b7280;">Warmly,<br/>The Traveloop Team</p>
    `,
    subject,
  );
  return { subject, html };
}

export function tripCreatedEmail(name, tripName, startDate, cities) {
  const base = appUrl();
  const subject = `Your trip '${tripName}' is all set! 🗺️`;
  const cityLine = (cities && cities.length ? cities.join(" → ") : "Your destinations") || "—";
  const html = layout(
    `
    <h1 style="margin:0 0 16px;font-size:22px;color:#1b4332;">Your adventure awaits</h1>
    <div style="border:2px solid #2d6a4f;border-radius:12px;padding:20px;margin-bottom:24px;">
      <p style="margin:0 0 8px;font-size:18px;font-weight:bold;">${tripName}</p>
      <p style="margin:0;color:#6b7280;">${new Date(startDate).toLocaleDateString()} · ${cityLine}</p>
    </div>
    <p style="text-align:center;margin:0;">
      <a href="${base}/trips" style="display:inline-block;background:#2d6a4f;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:12px;font-weight:bold;">View Your Itinerary</a>
    </p>
    `,
    subject,
  );
  return { subject, html };
}

export function commentOnPostEmail(postAuthorName, commenterName, postTitle, commentPreview, postId) {
  const base = appUrl();
  const subject = `${commenterName} commented on your post`;
  const safePreview = String(commentPreview || "").slice(0, 280);
  const html = layout(
    `
    <p style="margin:0 0 12px;">Hi ${postAuthorName},</p>
    <p style="margin:0 0 16px;"><strong>${commenterName}</strong> commented on <strong>${postTitle}</strong>.</p>
    <div style="background:#f9fafb;border-left:4px solid #2d6a4f;padding:12px 16px;border-radius:8px;margin-bottom:24px;">
      ${safePreview.replace(/\n/g, "<br/>")}
    </div>
    <p style="text-align:center;margin:0;">
      <a href="${base}/community/posts/${postId}" style="display:inline-block;background:#2d6a4f;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:12px;font-weight:bold;">View Comment</a>
    </p>
    `,
    subject,
  );
  return { subject, html };
}

export function replyOnCommentEmail(commentAuthorName, replierName, postTitle, replyPreview, postId) {
  const base = appUrl();
  const subject = `${replierName} replied to your comment`;
  const safePreview = String(replyPreview || "").slice(0, 280);
  const html = layout(
    `
    <p style="margin:0 0 12px;">Hi ${commentAuthorName},</p>
    <p style="margin:0 0 16px;"><strong>${replierName}</strong> replied on <strong>${postTitle}</strong>.</p>
    <div style="background:#f9fafb;border-left:4px solid #2d6a4f;padding:12px 16px;border-radius:8px;margin-bottom:24px;">
      ${safePreview.replace(/\n/g, "<br/>")}
    </div>
    <p style="text-align:center;margin:0;">
      <a href="${base}/community/posts/${postId}" style="display:inline-block;background:#2d6a4f;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:12px;font-weight:bold;">View Thread</a>
    </p>
    `,
    subject,
  );
  return { subject, html };
}

export function newFollowerEmail(userName, followerName) {
  const base = appUrl();
  const subject = `${followerName} started following you`;
  const html = layout(
    `
    <p style="margin:0 0 12px;">Hi ${userName},</p>
    <p style="margin:0 0 24px;"><strong>${followerName}</strong> started following you on Traveloop.</p>
    <p style="text-align:center;margin:0;">
      <a href="${base}/community" style="display:inline-block;background:#2d6a4f;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:12px;font-weight:bold;">Open Community</a>
    </p>
    `,
    subject,
  );
  return { subject, html };
}

export function tripSharedEmail(recipientName, sharerName, tripName, shareUrl) {
  const subject = `${sharerName} shared a trip with you!`;
  const html = layout(
    `
    <p style="margin:0 0 12px;">Hi ${recipientName},</p>
    <p style="margin:0 0 16px;"><strong>${sharerName}</strong> shared <strong>${tripName}</strong> with you.</p>
    <p style="text-align:center;margin:0;">
      <a href="${shareUrl}" style="display:inline-block;background:#2d6a4f;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:12px;font-weight:bold;">View Itinerary</a>
    </p>
    `,
    subject,
  );
  return { subject, html };
}

export function passwordChangedEmail(name) {
  const subject = "Your Traveloop password was changed";
  const html = layout(
    `
    <p style="margin:0 0 12px;">Hi ${name},</p>
    <p style="margin:0;">Your Traveloop password was just changed. If this wasn’t you, please reset your password and contact support immediately.</p>
    `,
    subject,
  );
  return { subject, html };
}

export function weeklyDigestEmail(name, upcomingTrips, popularPosts, trendingCities) {
  const base = appUrl();
  const subject = "Your weekly travel digest ✈️";
  const tripsHtml = (upcomingTrips || [])
    .slice(0, 5)
    .map((t) => `<li>${t.name} — ${new Date(t.startDate).toLocaleDateString()}</li>`)
    .join("");
  const postsHtml = (popularPosts || [])
    .slice(0, 5)
    .map((p) => `<li>${p.title}</li>`)
    .join("");
  const citiesHtml = (trendingCities || [])
    .slice(0, 5)
    .map((c) => `<li>${c.name}, ${c.country}</li>`)
    .join("");
  const html = layout(
    `
    <h1 style="margin:0 0 16px;">Hi ${name}, here’s your week in travel</h1>
    <h2 style="font-size:16px;color:#2d6a4f;">Upcoming trips</h2>
    <ul>${tripsHtml || "<li>No upcoming trips</li>"}</ul>
    <h2 style="font-size:16px;color:#2d6a4f;">Hot community posts</h2>
    <ul>${postsHtml || "<li>Check the community feed</li>"}</ul>
    <h2 style="font-size:16px;color:#2d6a4f;">Trending destinations</h2>
    <ul>${citiesHtml || "<li>Explore cities on Traveloop</li>"}</ul>
    <p style="text-align:center;margin-top:24px;">
      <a href="${base}/dashboard" style="color:#2d6a4f;font-weight:bold;">Open Traveloop</a>
    </p>
    `,
    subject,
  );
  return { subject, html };
}
