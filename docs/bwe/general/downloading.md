---
title: Downloading
page_title: Downloading
description: How to download the application.
nav_order: 2
mentions:
    - 8Crafter
---

<!-- <script setup>
import { onMounted } from "vue";

onMounted(() => {
    if (typeof window.markDeviceSpecificDownloadButtons === "function") {
        window.markDeviceSpecificDownloadButtons();
    }
});

async function downloadBWERelease(options) {
    const releaseInfo = await findReleaseAsset({owner: "8Crafter-Studios", repo: "Bedrock-World-Editor", ...options});
    if (!releaseInfo) {
        console.warn("No release info found.");
        return;
    };
    triggerDownload(releaseInfo.asset.url, releaseInfo.asset.name);
}
</script> -->

<script setup>
import { ref, computed, onMounted } from "vue";

// Active tab selections (static defaults for SSR hydration safety)
const winArch = ref("x64");
const linuxArch = ref("x64");
const linuxDistro = ref("deb");
const macArch = ref("arm64");

// Detected device state
const detectedPlatform = ref(null);
const detectedArch = ref(null);
const detectedDistro = ref(null);

// Device matching helpers (mirrors your exact data-download-* rules)
const isWinArchMatch = (tabArch) => {
    if (detectedPlatform.value !== "win32" || !detectedArch.value) return false;
    if (tabArch === "x64") return ["x64", "arm64"].includes(detectedArch.value);
    if (tabArch === "ia32") return ["ia32", "arm"].includes(detectedArch.value);
    return false;
};

const isLinuxArchMatch = (tabArch) => {
    return detectedPlatform.value === "linux" && detectedArch.value === tabArch;
};

const isLinuxDistroMatch = (tabDistro) => {
    return detectedPlatform.value === "linux" && (detectedDistro.value ?? "other") === tabDistro;
};

const isMacArchMatch = (tabArch) => {
    if (detectedPlatform.value !== "darwin" || !detectedArch.value) return false;
    if (tabArch === "x64") return ["x64", "arm64"].includes(detectedArch.value);
    if (tabArch === "arm64") return detectedArch.value === "arm64";
    return false;
};

const linuxArchLabel = computed(() => {
    if (linuxArch.value === "arm64") return "ARM64";
    if (linuxArch.value === "arm") return "ARM32";
    return "x64";
});

const applyDetectedDevice = () => {
    if (typeof window.getDetectedDeviceDownloadInfo !== "function") return false;
    const info = window.getDetectedDeviceDownloadInfo();
    if (!info.platform || !info.arch) return true;

    detectedPlatform.value = info.platform;
    detectedArch.value = info.arch;
    detectedDistro.value = info.linuxBaseDistro;

    // Default selectors to detected device options
    if (info.platform === "win32") {
        winArch.value = ["ia32", "arm"].includes(info.arch) ? "ia32" : "x64";
    } else if (info.platform === "linux") {
        if (["x64", "arm64", "arm"].includes(info.arch)) {
            linuxArch.value = info.arch;
        }
        linuxDistro.value = info.linuxBaseDistro ?? "other";
    } else if (info.platform === "darwin") {
        macArch.value = info.arch === "arm64" ? "arm64" : "x64";
    }
    return true;
};

const downloadRelease = async (options) => {
    if (typeof window.findReleaseAsset !== "function") return;
    const releaseInfo = await window.findReleaseAsset({
        owner: "8Crafter-Studios",
        repo: "Bedrock-World-Editor",
        ...options,
    });
    if (!releaseInfo) {
        console.warn("No release info found.");
        return;
    }
    window.triggerDownload(releaseInfo.asset.url, releaseInfo.asset.name);
};

onMounted(() => {
    if (!applyDetectedDevice()) {
        // Fallback if wiki_page_functions.js loads slightly after onMounted
        const interval = setInterval(() => {
            if (applyDetectedDevice()) clearInterval(interval);
        }, 20);
        setTimeout(() => clearInterval(interval), 5000);
    }
});
</script>

Downloads can be found [here](https://github.com/8Crafter-Studios/Bedrock-World-Editor/releases/latest).

The privacy policy and code signing policy can be found [here](./general-information#privacy-policy).

You want to find the download for your OS and CPU architecture.

Downloads with a `.zip` file extension are portable versions and can be run without installing.

NOTE: If you have a Mac with an Apple Silicon CPU, make sure you download the arm64 build. Otherwise if you have an older Mac with an Intel CPU, download the x86_64 build.

## Quick Downloads

<!-- TEMP: This needs to be redone to use tabbed selectors to choose architecture (and for linux, distro). -->
<!-- TEST -->
<CardGrid>
  <!-- WINDOWS -->
  <Card title="Windows" class="release-card" :class="{ 'matches-device-card': detectedPlatform === 'win32' }">
    <div class="download-tabs" role="tablist" aria-label="Windows Architecture">
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="winArch === 'x64'"
        :class="{ active: winArch === 'x64', 'matches-device': isWinArchMatch('x64') }"
        @click="winArch = 'x64'"
      >
        x64 <span v-if="isWinArchMatch('x64')" class="device-tag">(For your device)</span>
      </button>
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="winArch === 'ia32'"
        :class="{ active: winArch === 'ia32', 'matches-device': isWinArchMatch('ia32') }"
        @click="winArch = 'ia32'"
      >
        ia32 <span v-if="isWinArchMatch('ia32')" class="device-tag">(For your device)</span>
      </button>
    </div>
    <div class="download-actions">
      <button
        class="button platform-specific-download-button"
        :class="{ 'matches-device': isWinArchMatch(winArch) }"
        type="button"
        :title="`Download latest Windows ${winArch} build`"
        @click="downloadRelease({ platform: 'win32', arch: winArch })"
      >
        {{ winArch }} (installer) (.exe)
        <span v-if="isWinArchMatch(winArch)" class="show-on-matching-device">(For your device)</span>
      </button>
      <button
        class="button platform-specific-download-button"
        type="button"
        :title="`Download latest portable Windows ${winArch} build`"
        @click="downloadRelease({ platform: 'win32', arch: winArch, portable: true })"
      >
        {{ winArch }} (portable) (.zip)
      </button>
    </div>
  </Card>

  <!-- LINUX -->
  <Card title="Linux" class="release-card" :class="{ 'matches-device-card': detectedPlatform === 'linux' }">
    <!-- Architecture Tabs -->
    <div class="download-tabs" role="tablist" aria-label="Linux Architecture">
      <!-- <button
        type="button"
        role="tab"
        class="download-tabs-sizer download-tab"
        style="visibility: hidden; pointer-events: none; width: 0; padding-left: 0; padding-right: 0; border-color: transparent; border-left-width: 0; border-right-width: 0; flex: 0; margin-left: 0; margin-right: round(nearest, calc(-1em / 0.85), 1px);"
      >
        <span>&nbsp;</span>
        <span class="device-tag">&nbsp;</span>
      </button> -->
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="linuxArch === 'x64'"
        :class="{ active: linuxArch === 'x64', 'matches-device': isLinuxArchMatch('x64') }"
        @click="linuxArch = 'x64'"
      >
        x64 <span v-if="isLinuxArchMatch('x64')" class="device-tag">(For your device)</span>
      </button>
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="linuxArch === 'arm64'"
        :class="{ active: linuxArch === 'arm64', 'matches-device': isLinuxArchMatch('arm64') }"
        @click="linuxArch = 'arm64'"
      >
        ARM64 <span v-if="isLinuxArchMatch('arm64')" class="device-tag">(For your device)</span>
      </button>
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="linuxArch === 'arm'"
        :class="{ active: linuxArch === 'arm', 'matches-device': isLinuxArchMatch('arm') }"
        @click="linuxArch = 'arm'"
      >
        ARM32 <span v-if="isLinuxArchMatch('arm')" class="device-tag">(For your device)</span>
      </button>
    </div>
    <!-- Distro Tabs -->
    <div class="download-tabs" role="tablist" aria-label="Linux Distribution">
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="linuxDistro === 'deb'"
        :class="{ active: linuxDistro === 'deb', 'matches-device': isLinuxDistroMatch('deb') }"
        @click="linuxDistro = 'deb'"
      >
        Debian / Ubuntu (.deb) <span v-if="isLinuxDistroMatch('deb')" class="device-tag">(For your device)</span>
      </button>
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="linuxDistro === 'rpm'"
        :class="{ active: linuxDistro === 'rpm', 'matches-device': isLinuxDistroMatch('rpm') }"
        @click="linuxDistro = 'rpm'"
      >
        Red Hat / SUSE (.rpm) <span v-if="isLinuxDistroMatch('rpm')" class="device-tag">(For your device)</span>
      </button>
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="linuxDistro === 'other'"
        :class="{ active: linuxDistro === 'other', 'matches-device': isLinuxDistroMatch('other') }"
        @click="linuxDistro = 'other'"
      >
        Other (.zip) <span v-if="isLinuxDistroMatch('other')" class="device-tag">(For your device)</span>
      </button>
    </div>
    <!-- Download Button -->
    <div class="download-actions">
      <button
        v-if="linuxDistro === 'deb'"
        class="button platform-specific-download-button"
        :class="{ 'matches-device': isLinuxArchMatch(linuxArch) && isLinuxDistroMatch('deb') }"
        type="button"
        :title="`Download latest Debian ${linuxArchLabel} build`"
        @click="downloadRelease({ platform: 'linux', arch: linuxArch, linuxBaseDistro: 'deb' })"
      >
        {{ linuxArchLabel }} (installer) (.deb)
        <span v-if="isLinuxArchMatch(linuxArch) && isLinuxDistroMatch('deb')" class="show-on-matching-device">(For your device)</span>
      </button>
      <button
        v-else-if="linuxDistro === 'rpm'"
        class="button platform-specific-download-button"
        :class="{ 'matches-device': isLinuxArchMatch(linuxArch) && isLinuxDistroMatch('rpm') }"
        type="button"
        :title="`Download latest Red Hat/SUSE ${linuxArchLabel} build`"
        @click="downloadRelease({ platform: 'linux', arch: linuxArch, linuxBaseDistro: 'rpm' })"
      >
        {{ linuxArchLabel }} (installer) (.rpm)
        <span v-if="isLinuxArchMatch(linuxArch) && isLinuxDistroMatch('rpm')" class="show-on-matching-device">(For your device)</span>
      </button>
      <button
        class="button platform-specific-download-button"
        :class="{ 'matches-device': isLinuxArchMatch(linuxArch) && isLinuxDistroMatch('other') }"
        type="button"
        :title="`Download latest portable Linux ${linuxArchLabel} build`"
        @click="downloadRelease({ platform: 'linux', arch: linuxArch, linuxBaseDistro: 'other', portable: true })"
      >
        {{ linuxArchLabel }} (portable) (.zip) (all distros)
        <span v-if="isLinuxArchMatch(linuxArch) && isLinuxDistroMatch('other')" class="show-on-matching-device">(For your device)</span>
      </button>
    </div>
  </Card>

  <!-- MACOS -->
  <Card title="macOS" class="release-card" :class="{ 'matches-device-card': detectedPlatform === 'darwin' }">
    <div class="download-tabs" role="tablist" aria-label="macOS Architecture">
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="macArch === 'x64'"
        :class="{ active: macArch === 'x64', 'matches-device': isMacArchMatch('x64') }"
        @click="macArch = 'x64'"
      >
        x64 (Intel) <span v-if="isMacArchMatch('x64')" class="device-tag">(For your device)</span>
      </button>
      <button
        type="button"
        role="tab"
        class="download-tab"
        :aria-selected="macArch === 'arm64'"
        :class="{ active: macArch === 'arm64', 'matches-device': isMacArchMatch('arm64') }"
        @click="macArch = 'arm64'"
      >
        ARM64 (Apple Silicon) <span v-if="isMacArchMatch('arm64')" class="device-tag">(For your device)</span>
      </button>
    </div>
    <div class="download-actions">
      <button
        class="button platform-specific-download-button"
        :class="{ 'matches-device': isMacArchMatch(macArch) }"
        type="button"
        :title="`Download latest macOS ${macArch} build`"
        @click="downloadRelease({ platform: 'darwin', arch: macArch })"
      >
        {{ macArch === 'arm64' ? 'ARM64 (Apple Silicon)' : 'x64 (Intel)' }} (installer) (.dmg)
        <span v-if="isMacArchMatch(macArch)" class="show-on-matching-device">(For your device)</span>
      </button>
      <button
        class="button platform-specific-download-button"
        type="button"
        :title="`Download latest portable macOS ${macArch} build`"
        @click="downloadRelease({ platform: 'darwin', arch: macArch, portable: true })"
      >
        {{ macArch === 'arm64' ? 'ARM64 (Apple Silicon)' : 'x64 (Intel)' }} (portable) (.zip)
      </button>
    </div>
  </Card>
</CardGrid>

## Finding the Download

> [!TIP]
> If you are on Windows 11, use the `Bedrock.World.Editor-win32-x64-<version>.Setup.exe` build (unless you want to use the portable version), even if you are using Windows 11 ARM, as all Windows 11 versions are 64-bit.

1. Figure out the architecture and OS of your device, and the correct file extension. Use the [Supported Operating Systems](#supported-operating-systems), [Architectures](#architectures), and [File Extension Guide](#file-extension-guide) sections below.
2. Go to [this page](https://github.com/8Crafter-Studios/Bedrock-World-Editor/releases/latest).
3. Scroll to the bottom of the page. You should see a list of assets like you can see here:
   ![BWE release page assets list](/assets/images/general/downloading/image.png)
4. Find the one with a matching architecture and file extension.

## Supported Operating Systems

> [!TIP]
> Support for mobile platforms is in development. **Your** contribution can help it arrive sooner, visit [this page](https://github.com/8Crafter-Studios/Bedrock-World-Editor/milestone/1) for more information.

The following operating systems are currently supported:

-   Windows 10/11
-   Linux
-   macOS 12+

Even though iOS is not supported yet, you can still edit worlds from your iPhone/iPad without needing to transfer them to your computer. You can edit your iPhone/iPad's worlds directly from the app on your computer, you don't even need a cable, you can edit them over Wi-Fi. This does not require jailbreaking either, you can do it on any iPhone/iPad. More information can be found [here](https://wiki.8crafter.com/bwe/advanced/editing-ios-worlds).

> [!NOTE]
> For some Linux releases there is no OS name in it, but the OS can be determined from the file extension, checking the OS name is only necessary if you are downloading a ZIP build (all the ZIP builds have the OS name in them so it isn't a problem).

This lists all the names for different operating systems that are used in the release file names:

-   Windows
    -   win32
-   Linux
    -   linux
-   macOS
    -   darwin

## Architectures

> [!IMPORTANT] IMPORTANT (Windows)
> For Windows, there are no ARM builds of the app, so if you are using an ARM CPU and running Windows, use the corresponding non-ARM build, so for 64-bit ARM use the x64 build, and for 32-bit ARM use the ia32 build. Also, note that performance of the app on Windows ARM may be impacted due to the translation layer.

This lists all the names for different CPU architectures that are used in the release file names.

-   64-bit CPU:
    -   x64
    -   x86_64
    -   amd64
-   32-bit CPU:
    -   ia32
-   64-bit ARM CPU
    -   arm64
-   32-bit ARM CPU:
    -   armv7l
    -   armv7hl
    -   armhf

<!-- TODO: Add a note about how users can help add native Windows ARM support by helping fix the issues with the leveldb-zlib module. -->

This lists all the supported architectures for each operating system:

-   Windows
    -   64-bit (native)
    -   32-bit (native)
    -   64-bit ARM (64-bit build via translation layer)
    -   32-bit ARM (32-bit build via translation layer)
-   Linux
    -   64-bit (native)
    -   64-bit ARM (native)
    -   32-bit ARM (native)
-   macOS
    -   64-bit (Intel) (native)
    -   64-bit ARM (Apple Silicon) (native)

## File Extension Guide

This lists the different file extensions of the releases and what platforms they are for.

-   `.zip`: Portable build.
    -   All supported OSes have a zip build.
    -   If you are using Linux and your Linux distro is not Debian-based, Red Hat-based, or SUSE-based then you must use the portable version.
-   `.exe`: Windows installer.
    -   This is for Windows 10 and Windows 11 (Windows ARM is supported<!-- , but make sure you get the arm build if it is available -->).
-   `.dmg`: macOS installer.
    -   This is for macOS.
-   `.deb`: Debian Linux installer.
    -   Use this if you install software with `apt`
    -   This is for Debian-based Linux distros. Some common Debian-based distros include:
        -   Ubuntu/Xubuntu/Kubuntu
        -   Debian
        -   Mint
-   `.rpm`: Red Hat/SUSE Linux installer.
    -   Package managers include `yum` and `dnf`
    -   This is for Red Hat-based and SUSE-based Linux distros. Some common Redhat-based and SUSE-based Linux distros include:
        -   Fedora
        -   Red Hat Enterprise Linux
        -   AlmaLinux
        -   Rocky Linux
        -   CentOS Stream
        -   Oracle Linux
        -   openSUSE
        -   SUSE Linux Enterprise Server
    -   The following distros also support `.rpm` installers (this list is non-exhaustive):
        -   Mageia
        -   OpenMandriva
        -   PCLinuxOS

## Next

<Button link="./installing">Next: Installing</Button>

<style scoped>
.download-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 4px;
    margin-bottom: 10px;
    background-color: var(--bg-color);
    border: 1px solid var(--border-color);
    border-radius: 8px;
}

.download-tab {
    flex: 1 1 auto;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 6px 10px;
    font-size: 0.85rem;
    /* min-height: calc((0.85rem * 1.32) + (0.72rem * 1.3) + 14px); */
    font-weight: 500;
    color: var(--text-color);
    opacity: 0.8;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    cursor: pointer;
    transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        opacity 0.15s ease;
}

.download-tab:hover {
    opacity: 1;
    background-color: var(--light-bg-color);
    border-color: var(--border-hover-color);
}

.download-tab.active {
    opacity: 1;
    background-color: var(--light-bg-color);
    border-color: var(--border-hover-color);
}

/* Highlight matching device tabs using your green theme tokens */
.download-tab.matches-device {
    opacity: 1;
    border-color: var(--green-border-color);
}

.download-tab.matches-device.active {
    background-color: var(--green-bg-color);
    border-color: var(--green-border-color);
}

.device-tag,
.show-on-matching-device {
    display: block;
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--text-color);
}

.download-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 12px;
}

.download-actions .button {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

/* Highlight matching device download button */
.download-actions .button.matches-device {
    background-color: var(--green-bg-color);
    border-color: var(--green-border-color);
}
</style>
