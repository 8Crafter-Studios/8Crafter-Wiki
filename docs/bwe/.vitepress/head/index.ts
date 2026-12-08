import { HeadConfig } from "vitepress";
export { transformHead, transformPageData } from "./transform";

export default <HeadConfig[]>[
    [
        "link",
        {
            rel: "icon",
            type: "image/png",
            sizes: "1024x1024",
            href: "/bwe/favicon.png",
        },
    ],
    [
        "link",
        {
            rel: "icon",
            type: "image/x-icon",
            sizes: "256x256",
            href: "/bwe/favicon.ico",
        },
    ],
    [
        "link",
        {
            rel: "apple-touch-icon",
            sizes: "512x512",
            href: "/bwe/apple-touch-icon.png",
        },
    ],
    [
        "link",
        {
            rel: "apple-touch-icon",
            sizes: "256x256",
            href: "/bwe/apple-touch-icon-256x.png",
        },
    ],
    [
        "meta",
        {
            name: "theme-color",
            content: "#60c3fa",
        },
    ],
    ["script", { src: "/bwe/assets/js/jquery.min.js" }],
    ["script", { src: "/bwe/assets/js/jquery-ui-1.14.1.custom/jquery-ui.min.js" }],
    ["script", { src: "/bwe/assets/js/ua-parser.min.js" }],
    ["script", { src: "/bwe/assets/js/tabber.js" }],
    ["script", { src: "/bwe/assets/js/minetip.js" }],
    ["script", { src: "/bwe/assets/js/cached_animated_pack_icon_image_loader.js" }],
    ["script", { src: "/bwe/assets/js/wiki_page_functions.js", type: "module" }],
    [
        "script",
        {},
        `if(window.location.href.startsWith("https://wiki.8crafter.com/bwe/404?")){
const sourceURL = new URLSearchParams(window.location.search).get('404_source_url');
if(!!sourceURL){
  window.history.replaceState({}, '404 | Bedrock World Editor Wiki', sourceURL);
}
}`,
    ],
];
