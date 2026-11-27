self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
// V80: Open the app on the tapped notification (Android, computers, iPhone Home Screen app).
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const id = event.notification.data && event.notification.data.id;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const client of list) {
      if ("focus" in client) { client.postMessage({ type: "mpa-open-notification", id }); return client.focus(); }
    }
    return self.clients.openWindow("./");
  }));
});

// V84: Push notifications - zinakuja juu ya skrini na lock screen hata app ikiwa imefungwa.
self.addEventListener("push", event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: event.data && event.data.text() }; }
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    // iPhone inahitaji kila push ionyeshe arifa; Android/kompyuta: app ikiwa wazi inaonyesha bango lake.
    const visible = list.some(c => c.visibilityState === "visible" && c.focused);
    if (visible && !/iPhone|iPad/.test(self.navigator.userAgent || "")) return;
    return self.registration.showNotification(d.title || "M-P-A", {
      body: d.body || "Gusa kuona", icon: "./logo.png", badge: "./logo.png",
      tag: "mpa-" + (d.id || Date.now()), renotify: true, silent: false,
      vibrate: [220, 80, 220, 80, 320], data: { id: d.id }
    });
  }));
});
