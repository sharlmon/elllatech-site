<script setup lang="ts">
// Flat illustrations in the brand colours and shapes (rounded tiles, quarter circles). They are
// drawn for this site; real photos of the owners' work can replace them later.
// Decorative: the page text says everything the picture does.
defineProps<{ name: 'laundry' | 'fintech' | 'ict' | 'digital' }>()
</script>

<template>
  <svg viewBox="0 0 480 360" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" class="h-auto w-full">
    <defs>
      <clipPath :id="`bg-${name}`"><rect x="20" y="20" width="440" height="320" rx="56" /></clipPath>
    </defs>

    <!-- backdrop: a soft tile with two quarter circles, like the logo -->
    <rect x="20" y="20" width="440" height="320" rx="56" fill="#ece7fc" />
    <g :clip-path="`url(#bg-${name})`">
      <path d="M460,20 L460,160 A140,140 0 0 1 320,20 Z" fill="#f4b26b" />
      <path d="M20,340 L20,210 A130,130 0 0 1 150,340 Z" fill="#3e2f78" />
    </g>

    <!-- LAUNDRY: washing machine, towels, rolled carpet -->
    <g v-if="name === 'laundry'">
      <rect x="150" y="62" width="180" height="248" rx="26" fill="#fff" stroke="#2a2060" stroke-width="6" />
      <path d="M150,118 H330" stroke="#2a2060" stroke-width="6" />
      <circle cx="184" cy="90" r="9" fill="#9783e6" />
      <rect x="214" y="82" width="80" height="16" rx="8" fill="#cfc5f7" />
      <circle cx="240" cy="214" r="64" fill="#3e2f78" />
      <circle cx="240" cy="214" r="50" fill="#9783e6" />
      <path d="M192,220 q12,-14 24,0 t24,0 t24,0 t24,0 v28 a50,50 0 0 1 -96,0 z" fill="#cfc5f7" opacity=".9" />
      <circle cx="222" cy="196" r="6" fill="#fff" opacity=".9" />
      <circle cx="258" cy="190" r="4" fill="#fff" opacity=".9" />
      <circle cx="268" cy="206" r="3" fill="#fff" opacity=".9" />
      <rect x="42" y="272" width="96" height="26" rx="10" fill="#f4b26b" stroke="#2a2060" stroke-width="4" />
      <rect x="50" y="246" width="82" height="26" rx="10" fill="#9783e6" stroke="#2a2060" stroke-width="4" />
      <rect x="58" y="220" width="68" height="26" rx="10" fill="#fff" stroke="#2a2060" stroke-width="4" />
      <rect x="346" y="232" width="92" height="66" rx="14" fill="#6a58b0" stroke="#2a2060" stroke-width="4" />
      <ellipse cx="346" cy="265" rx="16" ry="33" fill="#f4b26b" stroke="#2a2060" stroke-width="4" />
      <ellipse cx="346" cy="265" rx="7" ry="16" fill="none" stroke="#2a2060" stroke-width="4" />
      <path d="M366,246 H430 M366,262 H430 M366,278 H430" stroke="#cfc5f7" stroke-width="4" stroke-linecap="round" />
      <circle cx="356" cy="86" r="14" fill="#fff" stroke="#2a2060" stroke-width="4" />
      <circle cx="384" cy="124" r="9" fill="#fff" stroke="#2a2060" stroke-width="4" />
      <circle cx="112" cy="150" r="10" fill="#fff" stroke="#2a2060" stroke-width="4" />
    </g>

    <!-- FINTECH: phone with a confirmation, coins, a card -->
    <g v-else-if="name === 'fintech'">
      <rect x="170" y="38" width="140" height="284" rx="30" fill="#2a2060" />
      <rect x="181" y="60" width="118" height="240" rx="18" fill="#fff" />
      <rect x="222" y="46" width="36" height="6" rx="3" fill="#3e2f78" />
      <circle cx="240" cy="122" r="32" fill="#9783e6" />
      <path d="M224,122 l11,11 l22,-24" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="200" y="176" width="80" height="10" rx="5" fill="#cfc5f7" />
      <rect x="212" y="196" width="56" height="8" rx="4" fill="#ece7fc" />
      <rect x="199" y="238" width="82" height="34" rx="17" fill="#3e2f78" />
      <circle cx="104" cy="222" r="36" fill="#f4b26b" stroke="#2a2060" stroke-width="5" />
      <circle cx="104" cy="222" r="22" fill="none" stroke="#2a2060" stroke-width="4" opacity=".55" />
      <circle cx="74" cy="284" r="24" fill="#f4b26b" stroke="#2a2060" stroke-width="5" />
      <circle cx="388" cy="100" r="30" fill="#f4b26b" stroke="#2a2060" stroke-width="5" />
      <circle cx="388" cy="100" r="18" fill="none" stroke="#2a2060" stroke-width="4" opacity=".55" />
      <g transform="rotate(-12 380 236)">
        <rect x="336" y="206" width="104" height="66" rx="12" fill="#9783e6" stroke="#2a2060" stroke-width="5" />
        <rect x="336" y="224" width="104" height="14" fill="#2a2060" />
        <rect x="348" y="250" width="40" height="8" rx="4" fill="#fff" />
      </g>
      <path d="M140,196 C150,150 160,130 170,118 M312,120 C340,110 352,108 356,104" fill="none" stroke="#2a2060" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" />
    </g>

    <!-- ICT: laptop, chip, screwdriver, cable -->
    <g v-else-if="name === 'ict'">
      <rect x="112" y="64" width="256" height="176" rx="18" fill="#2a2060" />
      <rect x="124" y="76" width="232" height="152" rx="8" fill="#3e2f78" />
      <path d="M204,118 l-26,26 l26,26 M276,118 l26,26 l-26,26" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M254,112 l-28,64" stroke="#f4b26b" stroke-width="10" stroke-linecap="round" />
      <path d="M84,240 H396 a10,10 0 0 1 10,10 v4 a14,14 0 0 1 -14,14 H88 a14,14 0 0 1 -14,-14 v-4 a10,10 0 0 1 10,-10 z" fill="#9783e6" stroke="#2a2060" stroke-width="5" />
      <rect x="214" y="246" width="52" height="8" rx="4" fill="#2a2060" opacity=".35" />
      <g>
        <rect x="42" y="262" width="62" height="62" rx="12" fill="#fff" stroke="#2a2060" stroke-width="5" />
        <rect x="58" y="278" width="30" height="30" rx="6" fill="#f4b26b" />
        <path d="M54,262 v-10 M73,262 v-10 M92,262 v-10 M54,324 v10 M73,324 v10 M92,324 v10 M42,278 h-10 M42,298 h-10 M104,278 h10 M104,298 h10" stroke="#2a2060" stroke-width="5" stroke-linecap="round" />
      </g>
      <g transform="rotate(38 410 262)">
        <rect x="392" y="196" width="36" height="74" rx="14" fill="#f4b26b" stroke="#2a2060" stroke-width="5" />
        <rect x="404" y="270" width="12" height="60" rx="4" fill="#2a2060" />
        <path d="M404,330 l6,12 l6,-12 z" fill="#2a2060" />
      </g>
      <path d="M368,150 C410,140 420,110 400,80" fill="none" stroke="#6a58b0" stroke-width="8" stroke-linecap="round" />
      <rect x="388" y="52" width="26" height="34" rx="8" fill="#6a58b0" stroke="#2a2060" stroke-width="4" />
    </g>

    <!-- DIGITAL: browser window, chart, connected nodes -->
    <g v-else>
      <path d="M120,94 L72,70 M360,94 L420,112 M240,296 L398,300" stroke="#6a58b0" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9" fill="none" />
      <circle cx="62" cy="64" r="18" fill="#fff" stroke="#2a2060" stroke-width="5" />
      <circle cx="426" cy="116" r="22" fill="#f4b26b" stroke="#2a2060" stroke-width="5" />
      <circle cx="404" cy="302" r="16" fill="#9783e6" stroke="#2a2060" stroke-width="5" />
      <rect x="92" y="62" width="296" height="236" rx="22" fill="#fff" stroke="#2a2060" stroke-width="6" />
      <path d="M92,84 a22,22 0 0 1 22,-22 h252 a22,22 0 0 1 22,22 v22 H92 z" fill="#2a2060" />
      <circle cx="116" cy="84" r="6" fill="#f4b26b" />
      <circle cx="136" cy="84" r="6" fill="#9783e6" />
      <circle cx="156" cy="84" r="6" fill="#cfc5f7" />
      <rect x="116" y="128" width="130" height="16" rx="8" fill="#3e2f78" />
      <rect x="116" y="154" width="100" height="10" rx="5" fill="#cfc5f7" />
      <rect x="116" y="172" width="118" height="10" rx="5" fill="#ece7fc" />
      <rect x="116" y="204" width="70" height="30" rx="15" fill="#f4b26b" />
      <rect x="266" y="126" width="100" height="108" rx="14" fill="#ece7fc" />
      <rect x="280" y="190" width="14" height="30" rx="4" fill="#9783e6" />
      <rect x="304" y="168" width="14" height="52" rx="4" fill="#6a58b0" />
      <rect x="328" y="144" width="14" height="76" rx="4" fill="#3e2f78" />
      <rect x="116" y="254" width="250" height="14" rx="7" fill="#ece7fc" />
    </g>
  </svg>
</template>
