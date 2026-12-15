/* Drafts: pages that open only for the admin's account (the father,
   2026-12-14: a door "ONLY accessible when I log in ... NOT for anyone
   else"), checked with the auth server as the admin pages are
   (account.verifyAdmin); on localhost, the admin's own computer, they open
   freely. Anyone else is sent to the home page before the page shows or
   says anything. Loaded in the head of each draft page, after account.js.

   What this is and is not: the lock is on the page. The site has no server
   code, so the files of a draft are on the public server like every other
   file, and someone who knew a file's address could still read its code. */
document.documentElement.classList.add('drafts-wait');
(async () => {
  let allowed = false;
  try {
    allowed = await account.verifyAdmin();
  } catch {
    allowed = false;
  }
  if (allowed) document.documentElement.classList.remove('drafts-wait');
  else location.replace('/');
})();
