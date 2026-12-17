import Hero from "@/components/home/Hero";
import JarScene from "@/components/home/JarScene";
import RangeRail from "@/components/home/RangeRail";
import Specialty from "@/components/home/Specialty";
import PromiseBand from "@/components/home/Promise";
import Journey from "@/components/home/Journey";
import Stockist from "@/components/home/Stockist";

export default function Home() {
  return (
    <>
      <Hero />
      <RangeRail range="atta" />
      <JarScene />
      <RangeRail range="dal" tone="dark" />
      <Specialty />
      <PromiseBand />
      <Journey />
      <Stockist />
    </>
  );
}
