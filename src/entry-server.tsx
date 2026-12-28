// Used only while building: writes the page's HTML into index.html so it shows before the script loads.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

export const render = () => renderToString(<StrictMode><App /></StrictMode>);
