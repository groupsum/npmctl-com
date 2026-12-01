import { renderToString } from "react-dom/server";
import App from "./App";
export { routes, routeMetadata } from "./components/SEOHandler";
export function render(path: string) { return renderToString(<App initialPath={path} />); }
