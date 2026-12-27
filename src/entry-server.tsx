import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { App } from "./App";
import { metaFor } from "./components/Layout";
import * as content from "./data/content";
export { content, metaFor };
export const render = (url: string) => renderToString(<StrictMode><StaticRouter location={url}><App /></StaticRouter></StrictMode>);
