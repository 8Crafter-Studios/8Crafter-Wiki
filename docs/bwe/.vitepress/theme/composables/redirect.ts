import { onBeforeMount, onMounted } from "vue";
import { useRouter } from "vitepress";
import useData from "./data";
import * as uapEnums from "ua-parser-js/enums";

// This is defined globally for use in non-vitepress scripts, like wiki_page_functions.js.
Object.defineProperty(globalThis, "uapEnums", {
    value: uapEnums,
    writable: false,
    configurable: true,
    enumerable: true,
});

export default function useRedirect(): void {
    const { theme } = useData();

    const router = useRouter();

    function redirect(from?: string | undefined): void | false {
        from ??= router.route.path;
        from = from.replace(/\.(html|md)$/i, "");

        const to: string = theme.value.redirects[from];
        if (to === undefined) {
            return;
        }

        history.replaceState({}, "", to);
        router.go(to);
        return false;
    }

    onBeforeMount(redirect);
    router.onBeforeRouteChange = redirect;
    globalThis.vitepressInitialRoutePath = router.route.path;
    onMounted((): void => {
        globalThis.__downloadingPageHydrated = true;
    });
    if (!import.meta.env.SSR) {
        window.dispatchEvent(
            new CustomEvent("vitepressRedirectInitialized", {
                detail: { to: router.route.path },
            })
        );
        router.onAfterRouteChange = (to: string): void => {
            window.dispatchEvent(
                new CustomEvent("vitepressOnAfterRouteChange", { detail: { to } })
            );
        };
    }
}
