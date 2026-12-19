import Link from "next/link";
import { Flagship, I, Icon } from "@/components/ui";
export default function NotFound() {
  return (
    <>
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <span className="w-20 h-20 mx-auto rounded-full bg-mist grid place-items-center text-forest"><Icon d={I.leaf} size={36} /></span>
        <p className="eyebrow mt-6">404</p>
        <h1 className="text-4xl font-extrabold text-forest mt-2">This shelf is empty</h1>
        <p className="text-gray-500 mt-3">The page may have sold through its lot. The rest of the pantry is very much open.</p>
        <Link href="/collections" className="btn inline-block bg-cta text-white px-8 py-3.5 mt-7">Continue shopping</Link>
      </div>
      <Flagship />
    </>
  );
}
