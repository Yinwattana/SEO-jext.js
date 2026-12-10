import { permanentRedirect } from "next/navigation";

/** Keep old catalog links working without duplicate indexable content. */
export default function ProductsRedirect() { permanentRedirect("/"); }
