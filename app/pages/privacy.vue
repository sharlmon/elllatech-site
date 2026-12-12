<script setup lang="ts">
// What this says must match what the code does. Change the two together: accounts and jobs
// (server/db/migrations.ts), cookies (server/utils/customers.ts), device storage (useCart,
// scan-source, LagoonScene, InstallHint), web logs and backups (deploy/).
usePageSeo('Privacy', 'What ELLLATECH Horizon Limited collects when you book, order or contact us, why, how long it is kept, and your rights.')
const contact = useContact()
// Only the server build has accounts, bookings and orders; the static copy of the site has none.
const config = useRuntimeConfig().public
const online = config.bookingApi
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap py-12 sm:py-16">
        <h1 class="mt-2 text-4xl sm:text-5xl">Your information</h1>
        <p class="mt-4 max-w-2xl text-lg text-ink-soft">What we collect, why, who else sees it, how long it is kept, and what you can ask us to do.</p>
      </div>
    </section>

    <section class="wrap max-w-3xl space-y-8 py-12 text-lg sm:py-16">
      <p class="text-ink-soft">ELLLATECH Horizon Limited, in Nairobi, Kenya, is responsible for your information.</p>

      <template v-if="online">
        <div>
          <h2 class="text-2xl">What you give us</h2>
          <ul class="mt-2 list-disc space-y-2 pl-6 text-ink-soft">
            <li><strong>Your account:</strong> name, email address, phone number if you add it, and your password. The password is stored scrambled, so we cannot read it.</li>
            <li v-if="config.googleClientId"><strong>Signing in with Google:</strong> Google tells us your name, email address and an account number. We never see your Google password.</li>
            <li><strong>Carpet washing:</strong> name, phone number, carpet sizes, the day and time you prefer, where to collect from, and any note you write.</li>
            <li><strong>Repairs:</strong> name, phone number, the device and what is wrong with it, and when you will bring it. Do not send us a passcode or password.</li>
            <li><strong>Shop orders:</strong> name, phone number and what you ordered.</li>
            <li><strong>Payments:</strong> the amount, how you paid and the M-Pesa receipt number. If you pay with a prompt on your phone, Safaricom gets your number and the amount, and sends us the result.</li>
          </ul>
          <p class="mt-3 text-ink-soft">Our staff add the history of each job, such as its price and progress, and notes about the work. If you came from one of our QR codes, we note which one on your booking or order.</p>
        </div>

        <div>
          <h2 class="text-2xl">Why we use it</h2>
          <p class="mt-2 text-ink-soft">To do the work you asked for, contact you about it, take payment, keep our business records and protect the site from misuse. We do not sell your information or use it for advertising.</p>
        </div>

        <div>
          <h2 class="text-2xl">Who else handles it</h2>
          <ul class="mt-2 list-disc space-y-2 pl-6 text-ink-soft">
            <li>Our staff, to do your job.</li>
            <li>Contabo, the company we rent our server from. The server is in Germany, so your information is kept outside Kenya.</li>
            <li>Safaricom, when you pay by M-Pesa.</li>
            <li v-if="config.googleClientId">Google, only if you choose to sign in with it.</li>
          </ul>
        </div>

        <div>
          <h2 class="text-2xl">Your tracking link</h2>
          <p class="mt-2 text-ink-soft">Anyone who has the link for a job can see its progress and answer a repair quote. Share it only with people you trust.</p>
        </div>

        <div>
          <h2 class="text-2xl">What stays on your phone or computer</h2>
          <p class="mt-2 text-ink-soft">A cookie that keeps you signed in for up to 30 days, your shopping list and the QR code you came from while you visit, and small settings such as pausing the water animation. We use no advertising or tracking cookies.</p>
        </div>

        <div>
          <h2 class="text-2xl">Server records and backups</h2>
          <p class="mt-2 text-ink-soft">Our server records the address your device connects from and the pages it asks for, for about 14 days. Tracking and account pages are left out of that record. We also note security events, such as too many sign-in tries, with that address. We copy our database every night and keep the copies for 30 days.</p>
        </div>

        <div>
          <h2 class="text-2xl">How long we keep it</h2>
          <p class="mt-2 text-ink-soft">We keep your account until you ask us to close it. We keep records of jobs and payments as business records. When you ask us to delete your information, we remove what we do not have to keep, and it leaves the backup copies within 30 days.</p>
        </div>
      </template>

      <div v-else>
        <h2 class="text-2xl">This website</h2>
        <p class="mt-2 text-ink-soft">This copy of the website has no accounts or forms that send your details to us, and we do not use advertising or tracking cookies. The quote page only writes a message on your own device; nothing leaves it until you choose to send it yourself.</p>
        <p class="mt-2 text-ink-soft">It is hosted by GitHub Pages, which may keep basic technical logs, such as the address your device connects from, as any web host does.</p>
      </div>

      <div>
        <h2 class="text-2xl">When you message or call us</h2>
        <p class="mt-2 text-ink-soft">We receive what you choose to share, such as your phone number, your name and what you need. We use it to reply and to do the work you ask for.</p>
      </div>
      <div>
        <h2 class="text-2xl">Your PIN and passwords</h2>
        <p class="mt-2 text-ink-soft">Never share your M-Pesa or bank PIN with anyone, including us. We will never ask for your PIN or your password.</p>
      </div>
      <div>
        <h2 class="text-2xl">Your rights</h2>
        <p class="mt-2 text-ink-soft">Under Kenya’s Data Protection Act, 2019, you can ask to see what we hold about you, to have it corrected or deleted, and to object to how we use it. You can also complain to the <a href="https://www.odpc.go.ke" target="_blank" rel="noopener" class="font-semibold text-deep underline">Office of the Data Protection Commissioner</a>.</p>
        <p class="mt-2 text-ink-soft">
          To ask us,
          <template v-if="contact.hasWhatsapp || contact.hasPhone || contact.hasEmail">use the details on the <NuxtLink to="/contact/" class="font-semibold text-deep underline">contact page</NuxtLink>.</template>
          <template v-else>visit our counter. Our other contact details will be on the <NuxtLink to="/contact/" class="font-semibold text-deep underline">contact page</NuxtLink> once published.</template>
        </p>
      </div>
      <p class="text-base text-ink-soft">ELLLATECH HORIZON LIMITED. Last updated December 2026.</p>
    </section>
  </div>
</template>
