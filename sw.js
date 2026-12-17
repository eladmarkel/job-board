// Shows the notification for new jobs and puts the count on the home screen icon.
// The push itself is empty; the count is asked from the sheet, identified by this phone's push address.
const API = "https://script.google.com/macros/s/AKfycbzrt1yONresp7bPeyySEumcbFnpVKDWzdL9-lQgQaFLL8ZXD9OOhtbPWwGN1U7-1jAfug/exec";

async function announce() {
  let count = 0;
  try {
    const sub = await self.registration.pushManager.getSubscription();
    const res = await fetch(API, { method: "POST", body: JSON.stringify({ fn: "badge", endpoint: sub.endpoint }) });
    count = (await res.json()).data || 0;
  } catch (e) {}
  if (count && self.navigator.setAppBadge) await self.navigator.setAppBadge(count).catch(() => {});
  // iPhone requires a visible notification for every push.
  await self.registration.showNotification("משרות חדשות", {
    body: count ? (count === 1 ? "משרה אחת מחכה להחלטה" : count + " משרות מחכות להחלטה") : "נכנסו משרות חדשות ללוח",
    tag: "new-jobs", icon: "icon.png", dir: "rtl", lang: "he"
  });
}

self.addEventListener("push", e => e.waitUntil(announce()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(list => list.length ? list[0].focus() : self.clients.openWindow("./")));
});
