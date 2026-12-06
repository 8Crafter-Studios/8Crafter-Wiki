/**
 * @import {} from "./ua-parser.min.d.ts"
 * @import {} from "./redirectScriptGlobalDefs.d.ts"
 */
// eslint-disable-next-line no-undef -- False positive.
const uap = new UAParser();
// TEST: This needs testing, here are the tested browsers per device:
// Windows 10 ARM32 (tested browsers: none)
// Windows 10 ARM64 (tested browsers: none)
// Windows 10 ia32 (tested browsers: none)
// Windows 10 x64 (tested browsers: none)
// Windows 11 ARM64 (tested browsers: none)
// Windows 11 x64 (tested browsers: Edge)
// iOS ARM32 (tested browsers: none)
// iOS ARM64 (tested browsers: none)
// Android ARM32 (tested browsers: none)
// Android ARM64 (tested browsers: none)
// Android x86 (tested browsers: none)
// Android x64 (tested browsers: none)
const uapResult = uap.getResult();
// uapResult.withClientHints // TODO
console.log(uapResult); // DEBUG

/**
 * Finds the most recent GitHub release asset matching the requested platform, arch, and options.
 *
 * @param {Object} options
 * @param {string} options.owner - GitHub repository owner
 * @param {string} options.repo - GitHub repository name
 * @param {"win32" | "darwin" | "linux"} options.platform - Target OS
 * @param {"x64" | "arm64" | "ia32" | "arm"} options.arch - Target architecture
 * @param {boolean} [options.includePrerelease=false] - Whether to include pre-releases
 * @param {boolean} [options.portable=false] - Force fetching the portable .zip build
 * @param {"deb" | "rpm" | "other" | null} [options.linuxBaseDistro=null] - Linux package type (falls back to .zip if 'other'/null)
 */
async function findReleaseAsset({
    owner,
    repo,
    platform,
    arch,
    includePrerelease = false,
    portable = false,
    linuxBaseDistro = null,
}) {
    let page = 1;
    const perPage = 30; // Fetch 30 releases per API call to minimize rate-limit usage

    while (true) {
        const response = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/releases?per_page=${perPage}&page=${page}`
        );

        if (!response.ok) {
            throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
        }

        const releases = await response.json();
        if (!releases.length) break; // Reached the end of all releases

        for (const release of releases) {
            // Skip drafts always; skip pre-releases unless explicitly allowed
            if (release.draft) continue;
            if (release.prerelease && !includePrerelease) continue;

            const matchedAsset = release.assets.find((asset) =>
                matchesTarget(asset.name.toLowerCase(), {
                    platform,
                    arch,
                    portable,
                    linuxBaseDistro,
                })
            );

            if (matchedAsset) {
                return {
                    version: release.tag_name,
                    releaseName: release.name,
                    isPrerelease: release.prerelease,
                    publishedAt: release.published_at,
                    notes: release.body,
                    asset: {
                        name: matchedAsset.name,
                        url: matchedAsset.browser_download_url,
                        size: matchedAsset.size,
                    },
                };
            }
        }

        page++;
    }

    return null; // No matching asset found in any release
}

function markDeviceSpecificDownloadButtons() {
    if (!uapResult.os.name) {
        console.warn("Missing OS name.");
        return;
    }
    if (!uapResult.cpu.architecture) {
        console.warn("Missing CPU architecture.");
        return;
    }
    /**
     * @type {"win32" | "darwin" | "linux"}
     */
    let platform;
    /**
     * @type {"x64" | "arm64" | "ia32" | "arm"}
     */
    let arch;
    /**
     * @type {"deb" | "rpm" | "other" | null}
     */
    let linuxBaseDistro = null;
    switch (
        /** @type {typeof uapEnums.OSName[keyof typeof uapEnums.OSName]} */ (uapResult.os.name)
    ) {
        case "AIX":
        case "GNU":
        case "QNX":
            return;
        case "SUSE":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Amiga OS":
            return;
        case "Android":
        case "Android-x86":
            return; // TEMP: Just until Android is supported.
        case "ArcaOS":
            return;
        case "Arch":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Bada":
        case "BeOS":
            return;
        case "BlackBerry":
            return; // TEMP: Just until Android is supported.
        case "CentOS":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Chrome OS":
            platform = "linux";
            linuxBaseDistro = "deb" /* and other */;
            break;
        case "Chromecast":
        case "Chromecast Android":
            return; // TEMP: Just until Android is supported.
        case "Chromecast Fuchsia":
            return;
        case "Chromecast Linux":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Chromecast SmartSpeaker":
        case "Contiki":
            return;
        case "Debian":
        case "Deepin":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "DragonFly":
            return;
        case "elementary OS":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "Fedora":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Firefox OS":
        case "FreeBSD":
        case "Fuchsia":
            return;
        case "Gentoo":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "GhostBSD":
        case "Haiku":
            return;
        case "HarmonyOS":
            return; // TEMP: Just until Android is supported.
        case "HP-UX":
        case "Hurd":
            return;
        case "iOS":
            return; // TEMP: Just until iOS is supported.
        case "Joli":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "KaiOS":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Knoppix":
        case "Kubuntu":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "Linpus":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Linspire":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "Linux":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "macOS":
            // TODO: Add a version check.
            platform = "darwin";
            break;
        case "Maemo":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "Mageia":
        case "Mandriva":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Manjaro":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "MeeGo":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Minix":
            return;
        case "Mint":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "Morph OS":
        case "NetBSD":
        case "NetRange":
        case "NetTV":
        case "Nintendo":
        case "OpenHarmony":
        case "OpenBSD":
        case "OpenVMS":
        case "OS/2":
        case "Palm":
        case "PC-BSD":
            return;
        case "PCLinuxOS":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Pico":
        case "Plan9":
        case "PlayStation":
            return;
        case "Raspbian":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "RedHat":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "RIM Tablet OS":
        case "RISC OS":
            return;
        case "Sabayon":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Sailfish":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "SerenityOS":
        case "Series40":
            return;
        case "Slackware":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Solaris":
        case "Symbian":
            return;
        case "Tizen":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Ubuntu":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "Ubuntu Touch":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Unix":
            return; // REVIEW
        case "VectorLinux":
        case "Vega OS":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "watchOS":
            return;
        case "WebOS":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Windows":
            if (uapResult.os.version && /^\d+(?:\.\d+)?$/.test(uapResult) && Number(uapResult) < 10)
                return; // Too old.
            platform = "win32";
            break;
        case "Windows CE":
            return;
        case "Windows IoT":
            if (uapResult.os.version && /^\d+(?:\.\d+)?$/.test(uapResult) && Number(uapResult) < 10)
                return; // Too old.
            platform = "win32";
            break;
        case "Windows Mobile":
            return;
        case "Windows Phone":
            if (uapResult.os.version && /^\d+(?:\.\d+)?$/.test(uapResult) && Number(uapResult) < 10)
                return; // Too old.
            platform = "win32";
            break;
        case "Windows RT":
            return;
        case "Xbox":
            return; // Can run Windows apps, but only UWP.
        case "Xubuntu":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "Zenwalk":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        default:
            console.warn("Unhandled OS:", uapResult.os.name);
            return;
    }
    switch (uapResult.cpu.architecture) {
        case "68k":
        case "alpha":
            return;
        case "arm":
            arch = "arm";
            break;
        case "arm64":
            arch = "arm64";
            break;
        case "armhf":
            arch = "arm";
            break;
        case "avr":
        case "avr32":
        case "ia64":
        case "irix":
        case "irix64":
            return;
        case "mips":
            return; // Supported by NodeJS, but not the app.
        case "mips64":
        case "pa-risc":
        case "ppc":
        case "sparc":
        case "sparc64":
            return;
        case "ia32":
            arch = "ia32";
            break;
        case "amd64":
            arch = "x64";
            break;
        default:
            console.warn("Unhandled architecture:", uapResult.cpu.architecture);
            return;
    }
    for (const button of /** @type {NodeListOf<HTMLButtonElement>} */ (
        document.querySelectorAll("button.platform-specific-download-button")
    )) {
        try {
            if (!button.dataset.downloadPlatform && !button.dataset.downloadArch) continue;
            if (button.dataset.downloadPlatform) {
                const downloadPlatform = /** @type {string[]} */ (
                    JSON.parse(button.dataset.downloadPlatform)
                );
                if (!downloadPlatform.includes(platform)) continue;
            }
            if (button.dataset.downloadArch) {
                const downloadArch = /** @type {string[]} */ (
                    JSON.parse(button.dataset.downloadArch)
                );
                if (!downloadArch.includes(arch)) continue;
            }
            if (button.dataset.downloadLinuxBaseDistro) {
                const downloadLinuxBaseDistro = /** @type {string[]} */ (
                    JSON.parse(button.dataset.downloadLinuxBaseDistro)
                );
                if (!downloadLinuxBaseDistro.includes(linuxBaseDistro ?? "other")) continue;
            }
            button.classList.add("matches-device");
        } catch (e) {
            reportError(e);
        }
    }
}

async function waitForDownloadButtonsInitialRender() {
    const initialURI = location.href;
    for (let i = 0; i < 1000; i++) {
        if (document.querySelector("button.platform-specific-download-button")) return true;
        await new Promise((resolve) => setTimeout(resolve, 5));
        if (location.href !== initialURI) return false;
    }
    return false;
}

if (typeof window.vitepressInitialRoutePath === "string") {
    if (window.vitepressInitialRoutePath === "/bwe/general/downloading") {
        if (document.querySelector("button.platform-specific-download-button")) {
            markDeviceSpecificDownloadButtons();
        } else {
            void waitForDownloadButtonsInitialRender().then(
                (buttonsRendered) => void (buttonsRendered && markDeviceSpecificDownloadButtons())
            );
        }
    }
} else {
    window.addEventListener(
        "vitepressRedirectInitialized",
        (/** @type {CustomEvent<{ to: string }>} */ event) => {
            if (event.detail.to === "/bwe/general/downloading") {
                if (document.querySelector("button.platform-specific-download-button")) {
                    markDeviceSpecificDownloadButtons();
                } else {
                    void waitForDownloadButtonsInitialRender().then(
                        (buttonsRendered) =>
                            void (buttonsRendered && markDeviceSpecificDownloadButtons())
                    );
                }
            }
        }
    );
}
window.addEventListener(
    "vitepressOnAfterRouteChange",
    (/** @type {CustomEvent<{ to: string }>} */ event) => {
        if (event.detail.to === "/bwe/general/downloading") {
            if (document.querySelector("button.platform-specific-download-button")) {
                markDeviceSpecificDownloadButtons();
            } else {
                void waitForDownloadButtonsInitialRender().then(
                    (buttonsRendered) =>
                        void (buttonsRendered && markDeviceSpecificDownloadButtons())
                );
            }
        }
    }
);

/**
 *
 * @param {string} filename
 * @param {{
 *     platform: "win32" | "darwin" | "linux"; // NodeJS.Platform
 *     arch: "arm64" | "x64" | "ia32" | "arm"; // NodeJS.Architecture
 *     portable: boolean;
 *     linuxBaseDistro: "deb" | "rpm" | "other" | null;
 * }} options
 * @returns {boolean}
 */
function matchesTarget(filename, { platform, arch, portable, linuxBaseDistro }) {
    // 1. Check Architecture
    const archPatterns = {
        arm64: /(-|_|\.)(arm64|aarch64)/,
        x64: /(-|_|\.)(x64|x86_64|amd64)/,
        ia32: /(-|_|\.)(ia32|x86(?!_64)|i386|i686)/,
        arm: /(-|_|\.)(arm(![a-z0-9])|armv7l|armv7hl|armhf)/,
    };

    // Note: If your filenames omit x64 when it's the default, adjust this check accordingly
    if (arch && archPatterns[arch] && !archPatterns[arch].test(filename)) {
        return false;
    }

    // 2. Check Platform & Extension
    if (platform === "win32") {
        const isWin = /(-|_|\.)(win32|win|windows)/.test(filename) || filename.endsWith(".exe");
        if (!isWin) return false;
        return portable ?
                filename.endsWith(".zip")
            :   filename.endsWith(".exe") || filename.endsWith(".msix");
    }

    if (platform === "darwin") {
        const isMac = /(-|_|\.)(darwin|mac|macos|osx)/.test(filename);
        if (!isMac) return false;
        // Standard macOS installers are .dmg; portable/auto-update builds are .zip
        return portable ?
                filename.endsWith(".zip")
            :   filename.endsWith(".dmg") || filename.endsWith(".zip");
    }

    if (platform === "linux") {
        const isLinux =
            /(-|_|\.)linux/.test(filename) ||
            filename.endsWith(".deb") ||
            filename.endsWith(".rpm");
        if (!isLinux) return false;

        // Force portable .zip if requested, or if distro is unsupported ('other' / null)
        if (portable || (linuxBaseDistro !== "deb" && linuxBaseDistro !== "rpm")) {
            return filename.endsWith(".zip");
        }

        return filename.endsWith(`.${linuxBaseDistro}`);
    }

    return false;
}

/**
 * Downloads the file at the specified URL, optionally with a custom filename.
 *
 * @param {string} url The URL of the file to download.
 * @param {string} [filename] The custom filename.
 */
function triggerDownload(url, filename) {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || ""; // Suggests filename and tells browser to download rather than navigate
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

Object.defineProperties(window, {
    findReleaseAsset: {
        value: findReleaseAsset,
        writable: false,
        configurable: false,
        enumerable: true,
    },
    triggerDownload: {
        value: triggerDownload,
        writable: false,
        configurable: false,
        enumerable: true,
    },
    // getLatestReleaseInfoForPlatformAndArch: {
    //     /**
    //      * Fetches the info for the latest release for the specified platform and architecture.
    //      *
    //      * @param {NodeJS.Platform} platform The platform to get the latest release for.
    //      * @param {NodeJS.Architecture} arch The architecture to get the latest release for.
    //      * @returns {Promise<{
    //      *     name: string;
    //      *     notes?: string | null; // TODO: Figure out if this actually could be a null type or not, or whether it is just not present (see BWE repo in src/preload.ts).
    //      *     url: string;
    //      * } | null>} `null` if there is no version available, and the details of the latest version otherwise.
    //      *
    //      * @throws {Error} If there is a non-200/204 status returned from the update server.
    //      */
    //     value: async function getLatestReleaseInfoForPlatformAndArch(platform, arch) {
    //         const feedURL = `https://update.electronjs.org/8Crafter-Studios/Bedrock-World-Editor/${platform}-${arch}/0.0.0`;
    //         const feedInfo = await fetch(feedURL);
    //         if (feedInfo.status === 204) {
    //             // Up to date
    //             return null;
    //         } else if (feedInfo.status !== 200) {
    //             throw new Error(
    //                 `Error fetching release data (status ${feedInfo.status}): ${feedInfo.statusText}`,
    //                 { cause: feedInfo }
    //             );
    //         }
    //         const releaseInfo = /**
    //          * @type {{
    //          *     name: string;
    //          *     notes?: string | null; // TODO: Figure out if this actually could be a null type or not, or whether it is just not present (see BWE repo in src/preload.ts).
    //          *     url: string;
    //          * }}
    //          */ (await feedInfo.json());
    //         return releaseInfo;
    //     },
    //     writable: false,
    //     configurable: false,
    //     enumerable: true,
    // },
});
