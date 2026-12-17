"use client";
import dynamic from "next/dynamic";

const ProductPouch = dynamic(() => import("./ProductPouch"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 animate-pulse rounded-[28px] bg-white/20" />,
});

export default function ProductPouchLazy(props: { file: string; name: string }) {
  return <ProductPouch {...props} />;
}
