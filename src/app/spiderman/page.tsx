"use client";

import Link from "next/link";
import "./spiderman.css";
import CornerWebs from "@/components/spiderman/CornerWebs";
import WebCanvasFX from "@/components/spiderman/WebCanvasFX";
import CrawlSpider from "@/components/spiderman/CrawlSpider";
import { BugleTicker, SenseFlash } from "@/components/spiderman/Ticker";
import SpidermanHeader from "@/components/spiderman/SpidermanHeader";
import SpidermanHero from "@/components/spiderman/SpidermanHero";
import WantedPoster from "@/components/spiderman/WantedPoster";
import SwingSimulator from "@/components/spiderman/SwingSimulator";
import SenseCards from "@/components/spiderman/SenseCards";
import ReflexGame from "@/components/spiderman/ReflexGame";
import AuntMayToasts from "@/components/spiderman/AuntMayToasts";

export default function SpidermanPage() {
  return (
    <div className="sm-root">
      <div className="sm-bgpattern" />
      <SenseFlash />
      <CornerWebs />
      <AuntMayToasts />
      <WebCanvasFX />
      <CrawlSpider />
      <SpidermanHeader />
      <BugleTicker />
      <SpidermanHero />
      <WantedPoster />
      <SwingSimulator />
      <SenseCards />
      <ReflexGame />

      <div className="sm-footer">
        <p>Nothing to see here officially, just a developer having fun on a Sunday. Real projects live back on the portfolio.</p>
        <div className="signoff">with great code comes great responsibility</div>
        <p style={{ marginTop: 20 }}>
          <Link className="sm-back-link" href="/">
            &#8592; take me back
          </Link>
        </p>
      </div>
    </div>
  );
}
