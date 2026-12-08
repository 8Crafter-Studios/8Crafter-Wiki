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
console.log("UAP result without client hints or feature check:", uap.getResult()); // DEBUG
async function getUapResult() {
    let uapResult = uap.getResult();
    const initialOs = uap.getResult().os;
    try {
        uapResult = await uapResult.withClientHints();
    } catch (e) {
        console.log("UAP result with client hints:", uapResult); // DEBUG
        console.error("Error getting UAP with client hints:", e);
    }
    try {
        uapResult = await uapResult.withFeatureCheck();
        console.log("UAP result with client hints and feature check:", uapResult); // DEBUG
    } catch (e) {
        console.error("Error getting UAP with feature check:", e);
    }
    if (initialOs.name && uapResult.os.name === "Linux" && initialOs.name !== "Linux") {
        uapResult.os = initialOs;
    }
    return uapResult;
}
const uapResult = await getUapResult();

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

// Works in Chromium-based browsers and a few others, but not in Safari, it will return null in Safari.
function detectMacArchFallback() {
    try {
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl") || canvas.getContext("webgl2");
        if (!gl) return null;

        const debugInfo =
            gl.getExtension("WEBGL_debug_renderer_info") ??
            /** @type {WEBGL_debug_renderer_info | null} */ (
                gl.getExtension("RENDERER") // Firefox
            );
        const renderer =
            debugInfo ?
                gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
            :   gl.getParameter(gl.RENDERER);

        if (typeof renderer === "string") {
            if (/Apple\sM\d+/i.test(renderer)) return "arm64";
            if (/Intel|AMD|Radeon|NVIDIA/i.test(renderer)) return "x64";
        }
    } catch {
        // Ignore WebGL blocked/disabled errors
    }
    return null;
}

const macOSArchDetectionFallback =
    !uapResult.cpu.architecture && uapResult.os.name === "macOS" && detectMacArchFallback();

function getDetectedDeviceDownloadInfo() {
    if (!uapResult.os.name || !(uapResult.cpu.architecture ?? macOSArchDetectionFallback)) {
        return { platform: null, arch: null, linuxBaseDistro: null };
    }

    /**
     * @type {"win32" | "darwin" | "linux" | null}
     */
    let platform = null;
    /**
     * @type {"x64" | "arm64" | "ia32" | "arm" | null}
     */
    let arch = null;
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
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "SUSE":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Amiga OS":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "Android":
        case "Android-x86":
            return { platform: null, arch: null, linuxBaseDistro: null }; // TEMP: Just until Android is supported.
        case "ArcaOS":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "Arch":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Bada":
        case "BeOS":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "BlackBerry":
            return { platform: null, arch: null, linuxBaseDistro: null }; // TEMP: Just until Android is supported.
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
            return { platform: null, arch: null, linuxBaseDistro: null }; // TEMP: Just until Android is supported.
        case "Chromecast Fuchsia":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "Chromecast Linux":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Chromecast SmartSpeaker":
        case "Contiki":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "Debian":
        case "Deepin":
            platform = "linux";
            linuxBaseDistro = "deb";
            break;
        case "DragonFly":
            return { platform: null, arch: null, linuxBaseDistro: null };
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
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "Gentoo":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "GhostBSD":
        case "Haiku":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "HarmonyOS":
            return { platform: null, arch: null, linuxBaseDistro: null }; // TEMP: Just until Android is supported.
        case "HP-UX":
        case "Hurd":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "iOS":
            return { platform: null, arch: null, linuxBaseDistro: null }; // TEMP: Just until iOS is supported.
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
            // if (
            //     uapResult.os.version &&
            //     uapResult.cpu.architecture &&
            //     /^\d+(?:\.\d+)?$/.test(uapResult.os.version.split(".")[0]) &&
            //     Number(uapResult.os.version.split(".")[0]) < 12
            // )
            //     return { platform: null, arch: null, linuxBaseDistro: null }; // Too old.
            // REVIEW: Maybe uncomment this version check.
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
            return { platform: null, arch: null, linuxBaseDistro: null };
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
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "PCLinuxOS":
            platform = "linux";
            linuxBaseDistro = "rpm";
            break;
        case "Pico":
        case "Plan9":
        case "PlayStation":
            return { platform: null, arch: null, linuxBaseDistro: null };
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
            return { platform: null, arch: null, linuxBaseDistro: null };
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
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "Slackware":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Solaris":
        case "Symbian":
            return { platform: null, arch: null, linuxBaseDistro: null };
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
            return { platform: null, arch: null, linuxBaseDistro: null }; // REVIEW
        case "VectorLinux":
        case "Vega OS":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "watchOS":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "WebOS":
            platform = "linux";
            linuxBaseDistro = "other";
            break;
        case "Windows":
            if (
                uapResult.os.version &&
                /^\d+(?:\.\d+)?$/.test(uapResult.os.version) &&
                Number(uapResult.os.version) < 10
            )
                return { platform: null, arch: null, linuxBaseDistro: null }; // Too old.
            platform = "win32";
            break;
        case "Windows CE":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "Windows IoT":
            if (
                uapResult.os.version &&
                /^\d+(?:\.\d+)?$/.test(uapResult.os.version) &&
                Number(uapResult.os.version) < 10
            )
                return { platform: null, arch: null, linuxBaseDistro: null }; // Too old.
            platform = "win32";
            break;
        case "Windows Mobile":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "Windows Phone":
            if (
                uapResult.os.version &&
                /^\d+(?:\.\d+)?$/.test(uapResult.os.version) &&
                Number(uapResult.os.version) < 10
            )
                return { platform: null, arch: null, linuxBaseDistro: null }; // Too old.
            platform = "win32";
            break;
        case "Windows RT":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "Xbox":
            return { platform: null, arch: null, linuxBaseDistro: null }; // Can run Windows apps, but only UWP.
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
            return { platform: null, arch: null, linuxBaseDistro: null };
    }
    switch (uapResult.cpu.architecture ?? macOSArchDetectionFallback) {
        case "68k":
        case "alpha":
            return { platform: null, arch: null, linuxBaseDistro: null };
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
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "mips":
            return { platform: null, arch: null, linuxBaseDistro: null }; // Supported by NodeJS, but not the app.
        case "mips64":
        case "pa-risc":
        case "ppc":
        case "sparc":
        case "sparc64":
            return { platform: null, arch: null, linuxBaseDistro: null };
        case "ia32":
            arch = "ia32";
            break;
        case "amd64":
        case "x64": // From macOS fallback arch.
            arch = "x64";
            break;
        default:
            console.warn("Unhandled architecture:", uapResult.cpu.architecture);
            return { platform: null, arch: null, linuxBaseDistro: null };
    }

    return { platform, arch, linuxBaseDistro };
}

function markDeviceSpecificDownloadButtons() {
    if (!uapResult.os.name) {
        console.warn("Missing OS name.");
        return;
    }
    if (!(uapResult.cpu.architecture ?? macOSArchDetectionFallback)) {
        console.warn("Missing CPU architecture.");
        return;
    }

    const downloadInfo = getDetectedDeviceDownloadInfo();

    for (const button of /** @type {NodeListOf<HTMLButtonElement>} */ (
        document.querySelectorAll("button.platform-specific-download-button")
    )) {
        try {
            if (!button.dataset.downloadPlatform && !button.dataset.downloadArch) continue;
            if (button.dataset.downloadPlatform) {
                const downloadPlatform = /** @type {string[]} */ (
                    JSON.parse(button.dataset.downloadPlatform)
                );
                if (!downloadPlatform.includes(downloadInfo.platform)) continue;
            }
            if (button.dataset.downloadArch) {
                const downloadArch = /** @type {string[]} */ (
                    JSON.parse(button.dataset.downloadArch)
                );
                if (!downloadArch.includes(downloadInfo.arch)) continue;
            }
            if (button.dataset.downloadLinuxBaseDistro) {
                const downloadLinuxBaseDistro = /** @type {string[]} */ (
                    JSON.parse(button.dataset.downloadLinuxBaseDistro)
                );
                if (!downloadLinuxBaseDistro.includes(downloadInfo.linuxBaseDistro ?? "other")) {
                    continue;
                }
            }
            button.classList.add("matches-device");
        } catch (e) {
            reportError(e);
        }
    }
}

// if (window.__downloadingPageHydrated) {
//     if (typeof window.vitepressInitialRoutePath === "string") {
//         if (window.vitepressInitialRoutePath === "/bwe/general/downloading") {
//             markDeviceSpecificDownloadButtons();
//         }
//     } else {
//         window.addEventListener(
//             "vitepressRedirectInitialized",
//             (/** @type {CustomEvent<{ to: string }>} */ event) => {
//                 if (event.detail.to === "/bwe/general/downloading") {
//                     markDeviceSpecificDownloadButtons();
//                 }
//             }
//         );
//     }
// }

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
    markDeviceSpecificDownloadButtons: {
        value: markDeviceSpecificDownloadButtons,
        writable: false,
        configurable: false,
        enumerable: true,
    },
    getDetectedDeviceDownloadInfo: {
        value: getDetectedDeviceDownloadInfo,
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
