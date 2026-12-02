import { notFound } from "next/navigation";
import AtelierDevClient from "./AtelierDevClient";

export const metadata = {
  title: "Atelier 3D Dev Preview",
  robots: { index: false, follow: false },
};

export default function AtelierDevPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return <AtelierDevClient />;
}
