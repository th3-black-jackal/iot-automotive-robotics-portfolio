/* Site settings: every address and setting you may want to change lives here.
   This file is public (visitors can read it), so never put passwords, tokens or API keys in it.
   Your video list is in videos.js. */
window.SITE_CONFIG = {
  /* ---- your site ----
     siteUrl, siteName and pages are also needed inside the HTML, for search engines and link previews.
     After changing any of them, run:  node sync-pages.js */
  siteUrl: 'https://th3-black-jackal.github.io/',   // published address, ending in "/"
  siteName: 'Notes from my labs',

  /* ---- pages: used as <a data-page="car"> or <a data-page="home#work">, and in code as Site.page('car') ----
     file: the page's file name (if you change it, rename the file too)
     title: browser tab and link preview    shareText: link-preview text    image: link preview and homepage card */
  pages: {
    home: {
      file: 'index.html',
      title: 'Systems Security: notes from my labs',
      shareText: 'I build small labs to understand how connected devices, vehicles, and robots behave, and where they break.',
      image: 'og-cover.jpg'
    },
    car: {
      file: 'ee-explorer.html',
      title: 'Vehicle E/E architecture explorer',
      shareText: 'Hover any ECU, sensor or port in a 3D car to see what it does and which network it talks on.',
      image: 'images/ee-explorer-preview.jpg'
    },
    robot: {
      file: 'g1-explorer.html',
      title: 'Unitree G1 interface explorer',
      shareText: 'Hover any sensor, port or radio on a 3D Unitree G1 to see what it does, what it connects to, and how it has been attacked.',
      image: 'images/g1-explorer-preview.jpg'
    },
    factory: {
      file: 'factory-iot.html',
      title: 'Smart factory IoT network explorer',
      shareText: 'Hover any machine on a 3D factory floor to see its components and how they talk: Modbus, OPC UA, MQTT, HTTP and CAN.',
      image: 'images/factory-preview.jpg'
    },
    diagrams: {
      file: 'components.html',
      title: 'Vehicle component diagrams',
      shareText: 'Hover any component to see what it does and what flows in and out. Trace a CAN frame through the gateway to earn badges.',
      image: 'images/components-preview.jpg'
    }
  },

  /* ---- other pictures: used as <img data-image="portrait"> ---- */
  images: { portrait: 'me.jpg' },

  /* ---- links: used in the pages as <a data-link="name"> ---- */
  links: {
    github: 'https://github.com/th3-black-jackal',
    // sources on the Unitree G1 page
    g1Product: 'https://www.unitree.com/g1/',
    g1Guide: 'https://westonrobot.github.io/docs-legacy/robot_user_guide/unitree/g1.html',
    g1Hardware: 'https://zeulewan.github.io/robot-docs/infrastructure/unitree-g1/hardware/',
    g1Paper: 'https://arxiv.org/abs/2509.14139',
    g1UniPwn: 'https://spectrum.ieee.org/unitree-robot-exploit',
    g1Cve: 'https://securityaffairs.com/198085/hacking/hack-one-robot-reach-the-next-unitree-g1-security-flaws.html',
    g1Model: 'https://github.com/unitreerobotics/unitree_ros'
  },

  /* ---- fonts ---- */
  fontsUrl: 'https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700;800&display=swap',
  fontsHost: 'https://fonts.gstatic.com',  // where the font files come from; connecting early makes them load sooner

  /* ---- 3D library (the pages are written for version 0.128.0) ---- */
  libraries: {
    three: 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
    orbitControls: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js',
    gltfLoader: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'
  },

  /* ---- 3D models ---- */
  models: { g1: 'models/g1.glb' },

  /* ---- paint colours for the car. The first one is used at the start. ---- */
  carPaint: { Teal: '#0f7f7c', Copper: '#b4562a', Graphite: '#3a444e', Cream: '#cfc3a4' },

  /* ---- video players: the video id is added at the end ---- */
  videoPlayers: {
    youtube: 'https://www.youtube-nocookie.com/embed/',
    vimeo: 'https://player.vimeo.com/video/'
  },

  /* ---- lab progress: the name it is saved under in the visitor's browser. Changing it resets everyone's XP. ---- */
  progressKey: 'notes-labs-progress-v1'
};
