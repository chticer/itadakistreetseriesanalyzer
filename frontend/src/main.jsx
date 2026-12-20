import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./global.css";

import React, { lazy, Suspense, useMemo } from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { GlobalStateProvider } from "./contexts/GlobalStateContext";
import { getFrontendRoutePathsCache } from "./utils/route-paths-cache.js";

const lazyComponentCache = {};

const getLazyComponent = (directoryName, routeComponentName) =>
{
    const lazyComponentCacheKey = `${directoryName}-${routeComponentName}`;

    if (!lazyComponentCache[lazyComponentCacheKey])
    {
        if (directoryName === "pages")
            lazyComponentCache[lazyComponentCacheKey] = lazy(() => import(`./pages/${routeComponentName}.jsx`));

        if (directoryName === "layouts")
            lazyComponentCache[lazyComponentCacheKey] = lazy(() => import(`./layouts/${routeComponentName}.jsx`));
    }

    return lazyComponentCache[lazyComponentCacheKey];
};

const getRouteComponent = (routePath, pageState) =>
{
    if (pageState && !routePath["active"])
        return;

    const routeComponent = {};

    if (routePath["path"])
        routeComponent["path"] = routePath["path"];
    else if (routePath["base_path"])
        routeComponent["path"] = routePath["base_path"];
    else
        routeComponent["index"] = true;

    let directoryName = "layouts";

    if (pageState)
        directoryName = "pages";

    const FrontendComponent = getLazyComponent(directoryName, routePath["component_name"]);

    const ElementComponent = <FrontendComponent routeKey={routePath["key"]} />;

    routeComponent["element"] = <Suspense>{ElementComponent}</Suspense>;

    return routeComponent;
};

const DynamicRouterComponent = () =>
{
    const FRONTEND_ROUTE_PATHS = getFrontendRoutePathsCache();

    const router = useMemo(() => createBrowserRouter(FRONTEND_ROUTE_PATHS.map((routePath) =>
    {
        const mainRouteComponent = getRouteComponent(routePath, false);

        return {
            ...mainRouteComponent,
            children: routePath["routes"].map((routePathRoute) => getRouteComponent(routePathRoute, true))
        };
    })), []);

    return <RouterProvider router={router} />
};

ReactDOM.createRoot(document.getElementById("root")).render
(
    <React.StrictMode>
        <GlobalStateProvider>
            <DynamicRouterComponent />
        </GlobalStateProvider>
    </React.StrictMode>
);
