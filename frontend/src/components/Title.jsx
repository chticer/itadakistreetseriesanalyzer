import { useEffect } from "react";
import { useApp } from "../contexts/GlobalStateContext";
import { getFrontendRoutePathsCache } from "../utils/route-paths-cache.js";

const Title = ({ routeKey }) =>
{
    const FRONTEND_ROUTE_PATHS = getFrontendRoutePathsCache();

    const frontEndRoutePathsRecord = FRONTEND_ROUTE_PATHS.find((routePath) => routePath["key"] === "INDEX");

    const frontEndRoutePathsRouteRecord = frontEndRoutePathsRecord["routes"].find((routePathRoute) => routePathRoute["key"] === routeKey);

    const { appData } = useApp();

    useEffect(() =>
    {
        let tabTitlePrefix = "";

        if (frontEndRoutePathsRouteRecord["tab_title"])
            tabTitlePrefix = `${frontEndRoutePathsRouteRecord["tab_title"]} - `;

        document.title = `${tabTitlePrefix}${appData["websiteSettings"]["name"]}`;
    }, [ routeKey ]);

    return null;
};

export default Title;
