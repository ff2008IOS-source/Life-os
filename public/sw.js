/* Push only. Private pages and API responses are never cached. */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data?.json() ?? {};
  } catch {}
  event.waitUntil(
    self.registration.showNotification(String(data.title || "Life OS"), {
      body: String(data.body || "You have an update in Life OS."),
      tag: String(data.tag ?? "lifeos"),
      data: { url: "/notifications" },
      icon: "/icon-192.png",
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const wanted = event.notification.data?.url;
  const target =
    typeof wanted === "string" &&
    wanted.startsWith("/") &&
    !wanted.startsWith("//")
      ? wanted
      : "/notifications";
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(async (windows) => {
        const current = windows.find(
          (w) => new URL(w.url).origin === self.location.origin,
        );
        if (current) {
          await current.navigate(target);
          return current.focus();
        }
        return clients.openWindow(target);
      }),
  );
});
