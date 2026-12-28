# Shabbos in the Poconos — Booking Website

This is the booking website for **Shabbos in the Poconos**: the home page, the
room-booking flow with Stripe payment, and an admin panel for running the
event. This README is written for the organizer, not a developer — it walks
through getting the site running, connecting the three outside services it
needs, and going live.

If you get stuck on any step, you can hand this file to a developer (or back
to Claude) along with the specific step number you're on.

---

## What this site needs to work

The website itself is just code — it needs three outside services to
actually take bookings and payments:

| Service | What it's for | Cost |
|---|---|---|
| **Supabase** | The database: rooms, bookings, guests, prices | Free tier is enough to start |
| **Stripe** | Taking payments by card | Free to set up; small % fee per real transaction |
| **Resend** | Sending confirmation emails | Free tier is enough to start |

And one place to actually host the live site:

| Service | What it's for | Cost |
|---|---|---|
| **Vercel** | Hosts the website so people can visit it | Free tier is enough to start |

You'll create a free account with each of these. None of them require you to
write any code — you'll mostly be copying a few codes ("keys") from one
website into another.

---

## 1. Running it on your own computer first (optional, recommended)

This lets you look at the site before anyone else can see it.

1. Install [Node.js](https://nodejs.org) (the "LTS" version) if you don't have
   it already.
2. Open a terminal in this project's folder and run:
   ```bash
   npm install
   npm run dev
   ```
3. Open <http://localhost:3000> in your browser.

Right now, without the three services connected, you'll see the real home
page and booking flow working with **placeholder test data** (10 sample
rooms, no real payments), and the admin panel (`/admin`) will show a message
asking you to connect Supabase. That's expected — follow the steps below to
connect everything for real.

---

## 2. Set up Supabase (the database)

1. Go to [supabase.com](https://supabase.com) and create a free account and
   a new project. Pick any name (e.g. "shabbos-poconos") and a strong
   database password — save that password somewhere safe.
2. Once the project is created, open the **SQL Editor** (left sidebar).
3. In this project's folder, open `supabase/migrations/0001_init.sql`, copy
   its entire contents, paste it into the SQL Editor, and click **Run**.
4. Do the same, in order, for:
   - `supabase/migrations/0002_seed.sql` (adds 10 placeholder test rooms —
     see "Before you open to the public" below)
   - `supabase/migrations/0003_hold_room.sql`
   - `supabase/migrations/0004_manual_booking.sql`
   - `supabase/migrations/0005_fix_holds_and_lock_functions.sql`
   - `supabase/migrations/0006_room_limits.sql`
   - `supabase/migrations/0007_four_per_room_and_connecting_rooms.sql`
5. Go to **Settings → API** in the left sidebar. You'll need three values
   from this page in a minute:
   - **Project URL**
   - **anon public** key
   - **service_role** key (click "Reveal" — keep this one especially
     private, it has full access to your data)

### Create your own admin login

The admin panel needs a real login, not a shared password:

1. In Supabase, go to **Authentication → Users** and click **Add user**.
   Enter your own email and a password you'll remember. Click **Create
   user**, then copy the **User UID** it shows you.
2. Go back to the **SQL Editor** and run (replacing the two placeholders):
   ```sql
   insert into admin_users (id, display_name, role)
   values ('paste-the-user-uid-here', 'Your Name', 'owner');
   ```
3. You (and anyone else you add this way) can now sign in at `/admin/login`
   with that email and password. Repeat this for each other organizer who
   needs access — each one needs their own Supabase Auth user and their own
   `admin_users` row.

---

## 3. Set up Stripe (payments)

Start in **test mode** — you can take fake "test" payments with a special
card number, with no real money moving, until you're ready to go live.

1. Go to [stripe.com](https://stripe.com) and create an account.
2. Make sure the toggle in the top-right of the Stripe dashboard says **Test
   mode**.
3. Go to **Developers → API keys** and copy the **Secret key** (starts with
   `sk_test_...`).
4. Go to **Developers → Webhooks → Add endpoint**. For the endpoint URL,
   use `https://your-site-url.com/api/webhooks/stripe` (you'll come back and
   fix this URL once your site has a real address, in step 5 below — for now
   you can put in a placeholder and edit it later). Select the event
   `checkout.session.completed` and also `checkout.session.expired`, then
   save.
5. Click into the webhook you just created and copy the **Signing secret**
   (starts with `whsec_...`).

**Stripe's test card**, for trying out the booking flow before going live:
card number `4242 4242 4242 4242`, any future expiry date, any 3-digit CVC,
any ZIP code.

---

## 4. Set up Resend (confirmation emails)

1. Go to [resend.com](https://resend.com) and create an account.
2. Go to **Domains → Add Domain** and add a domain you own (for example, if
   you have `shabbosinthepoconos.com`, add that). Resend will show you some
   DNS records to add — this is usually done on whichever site you bought
   the domain from (GoDaddy, Namecheap, etc.) under "DNS settings." This step
   proves to email providers that you really own the domain, so confirmation
   emails don't get marked as spam.
   - **If you don't have a domain yet**, you can skip this for now — the
     site will work, but confirmation emails won't send until a domain is
     verified. See step 6 for buying a domain through Vercel.
3. Once the domain shows "Verified" in Resend, go to **API Keys → Create API
   Key** and copy it.
4. Decide on a "from" address on your verified domain, such as
   `bookings@shabbosinthepoconos.com`. This does **not** need to be a real
   inbox — guests will see emails come from this address, but any replies
   automatically go to your real Gmail address instead (this is already set
   up in the code).

---

## 5. Put all the keys into the website

Copy `.env.example` to a new file named `.env.local`, and fill in every
value you collected above:

```
NEXT_PUBLIC_SITE_URL=              (your site's address — see step 6)
NEXT_PUBLIC_SUPABASE_URL=          (from Supabase Settings → API)
NEXT_PUBLIC_SUPABASE_ANON_KEY=     (from Supabase Settings → API)
SUPABASE_SERVICE_ROLE_KEY=         (from Supabase Settings → API)
STRIPE_SECRET_KEY=                 (from Stripe Developers → API keys)
STRIPE_WEBHOOK_SECRET=             (from Stripe Developers → Webhooks)
RESEND_API_KEY=                    (from Resend API Keys)
RESEND_FROM_EMAIL=                 (e.g. "Shabbos in the Poconos <bookings@yourdomain.com>")
```

The other lines in `.env.example` (payment mode, tax, etc.) are just
starting defaults for before Supabase is connected — once it's connected,
change those from the **Settings** page inside `/admin` instead, not here.

---

## 6. Deploy to Vercel (put the site online)

1. Push this project to GitHub if it isn't already (it likely already is,
   since that's how you're reading this).
2. Go to [vercel.com](https://vercel.com), sign up, and click **Add New →
   Project**. Choose this GitHub repository.
3. Before clicking Deploy, open **Environment Variables** and paste in every
   value from your `.env.local` file (same names, same values).
4. Click **Deploy**. After a minute or two, Vercel gives you a web address
   like `shabbos-poconos.vercel.app` — that's your live site.
5. Go back and update `NEXT_PUBLIC_SITE_URL` in Vercel's environment
   variables to that real address, then redeploy (Vercel's "Redeploy"
   button) so the site knows its own address.
6. Go back to Stripe's webhook (step 3) and fix the endpoint URL to your
   real address: `https://shabbos-poconos.vercel.app/api/webhooks/stripe`
   (or your custom domain, once you've added one below).

### Connecting a custom domain (e.g. shabbosinthepoconos.com)

1. If you don't already own the domain, you can buy one directly in Vercel
   under **Settings → Domains → Buy a domain** — this is the simplest
   option and connects itself automatically.
2. If you already own it elsewhere, go to your Vercel project's **Settings →
   Domains**, type in your domain, and Vercel will show you one or two DNS
   records to add at wherever you bought the domain. This usually takes
   effect within a few minutes to a few hours.
3. Once your domain is connected, update `NEXT_PUBLIC_SITE_URL` to it, update
   the Stripe webhook URL to it, and redeploy.

---

## 7. Before you open to the public — things you still need to supply

The site is built and working, but a few things were deliberately left as
clearly-marked placeholders rather than guessed at, because the original
brief didn't provide them. Go to `/admin` to fix each of these:

- **Real room inventory.** The database currently has **10 placeholder
  "Double Queen" test rooms** so the booking flow has something to sell
  against. Go to **Admin → Rooms** and either confirm this is the real
  count, or add/remove rooms and room types to match reality, then click
  "Confirm real rooms are loaded" to clear the warning banner on the
  dashboard.
- **Terms & Cancellation Policy.** The `/terms` page currently says this
  policy hasn't been provided yet. Nothing was invented here — send the real
  cancellation policy and it can be added as real text instead of a
  placeholder.
- **A food/catering photo.** Every other photo on the home page is a real
  crop from your flyer; the "Gourmet Culinary Experience" section uses a
  labeled gray placeholder since no food photo was in the flyer. Send a
  real photo of the food/table setup to replace it.
- **Yom Tov dates**, if `CLOSE_ON_SHABBOS` is turned on in Settings — right
  now only the weekly Shabbos window is recognized; specific Yom Tov dates
  need to be added in `src/lib/shabbosClock.ts`.

None of these block the site from working — they're just the parts that
needed real information only you have.

---

## 8. Switching from Stripe test mode to live (real money)

Do this only once you're fully happy with how the site works in test mode.

1. In Stripe, toggle from **Test mode** to **Live mode** (top-right).
2. Go through **Developers → API keys** again — in live mode these are
   different keys. Copy the live **Secret key** (starts with `sk_live_...`).
3. Set up a webhook again, the same way as step 3 above, but this time while
   in Live mode — it needs its own signing secret.
4. In Vercel's environment variables, replace `STRIPE_SECRET_KEY` and
   `STRIPE_WEBHOOK_SECRET` with the new live values, then redeploy.
5. Add a variable named `ALLOW_LIVE_PAYMENTS` with the value `true`, then
   redeploy. Until you do, the site refuses to use a live key.
6. Make a small real booking yourself with a real card to confirm it works,
   then refund it from the Stripe dashboard (or from the booking's page in
   `/admin`).

From this point on, real cards are charged real money — Stripe's test card
number will simply be declined, which is the correct behavior.

---

## Day-to-day use (no developer needed)

Once set up, everything the organizer needs changes day-to-day lives in
`/admin`, with no code involved:

- **Rooms** — add/edit/block rooms, add new room types
- **New Booking** — take a booking over the phone or WhatsApp
- **Bookings** — the full spreadsheet, with Excel/CSV export
- **Downloads** — rooming list, meal count, guest list, ready to send to the
  hotel/caterer
- **Settings** — prices, taxes/fees, deposit vs. full payment, open/close
  bookings, the Shabbos-pause feature
- **Waitlist** — guests who signed up while bookings were closed/sold out

---

## If something looks broken

- **"Admin Not Available"** at `/admin` means the Supabase environment
  variables aren't set correctly — double check step 5.
- **Checkout says "This site isn't connected..."** means Supabase or Stripe
  isn't fully configured yet.
- **No confirmation emails** means Resend isn't configured, or the domain
  isn't verified yet (emails simply don't send, rather than failing loudly,
  so bookings still work while you finish setting this up).

For anything else, the code's automated tests (`npm test` and
`npm run test:e2e`) are a good way to check nothing broke after a change.
