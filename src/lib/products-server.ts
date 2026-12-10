import "server-only";
import { cache } from "react";
import { createProductDataSource, type DataMode } from "./products-data";

const configuredMode = process.env.PRODUCTS_DATA_MODE || "auto";
if (!["auto", "live", "demo"].includes(configuredMode)) throw new Error("PRODUCTS_DATA_MODE must be auto, live, or demo.");
const source = createProductDataSource({
  baseURL: process.env.PRODUCTS_API_BASE_URL || "https://ishop.cheat.casa/api/v1/",
  mode: configuredMode as DataMode,
});

// One product read is shared by generateMetadata and the page within a render.
export const getProduct = cache(source.getProduct);
export const getCatalog = cache(source.getCatalog);
