"use client";

import Link from "next/link";
import {
  FileSpreadsheet,
  FileText,
  Download,
  Zap,
  ArrowRight,
} from "lucide-react";

export default function HomePage() {
  const features = [
    {
      title: "Upload Excel",
      desc: "Upload internship data sheet instantly",
      icon: FileSpreadsheet,
    },
    {
      title: "Generate Letters",
      desc: "Create bulk offer letters automatically",
      icon: FileText,
    },
    {
      title: "Download ZIP",
      desc: "Get all PDFs in one click",
      icon: Download,
    },
  ];

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      {/* Background blur */}
      <div className="absolute top-0 left-0 h-96 w-96 rounded-full bg-blue-500/20 blur-[120px]" />
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-purple-500/20 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">

        {/* Navbar */}
        <nav className="flex items-center justify-between mb-20">
          <h1 className="text-2xl font-bold">
            OfferForge
          </h1>

          <Link
            href="/upload"
            className="
            px-5
            py-2
            rounded-xl
            bg-white
            text-black
            font-medium
            hover:scale-105
            transition"
          >
            Get Started
          </Link>
        </nav>

        {/* Hero */}
        <section className="text-center max-w-4xl mx-auto">

          <div className="
          inline-flex
          items-center
          gap-2
          rounded-full
          border
          border-zinc-800
          bg-zinc-900
          px-4
          py-2
          text-sm
          mb-6">

            <Zap size={15} />
            Bulk Internship Letter Generator
          </div>

          <h1 className="
          text-5xl
          md:text-7xl
          font-bold
          leading-tight">

            Generate
            <span className="text-blue-400">
              {" "}1000+{" "}
            </span>

            Offer Letters
            <br />

            In Seconds
          </h1>

          <p className="
          mt-6
          text-zinc-400
          text-lg">

            Upload one Excel sheet and automatically
            create internship offer letters, PDFs,
            ZIP files and more.

          </p>

          <div className="
          mt-8
          flex
          gap-4
          justify-center
          flex-wrap">

            <Link
              href="/upload"
              className="
              bg-blue-600
              hover:bg-blue-500
              px-6
              py-3
              rounded-2xl
              font-semibold
              flex
              items-center
              gap-2">

              Start Now
              <ArrowRight size={18} />
            </Link>

            <button
              className="
              border
              border-zinc-700
              px-6
              py-3
              rounded-2xl">

              Preview Demo

            </button>

          </div>

        </section>

        {/* Feature cards */}

        <section className="
        mt-24
        grid
        md:grid-cols-3
        gap-6">

          {features.map((item, i) => {
            const Icon = item.icon;

            return (
              <div
                key={i}
                className="
                bg-zinc-900
                border
                border-zinc-800
                rounded-3xl
                p-6
                hover:border-blue-500
                transition">

                <div className="
                w-14
                h-14
                rounded-2xl
                bg-zinc-800
                flex
                items-center
                justify-center
                mb-5">

                  <Icon size={24} />
                </div>

                <h2 className="text-xl font-semibold">
                  {item.title}
                </h2>

                <p className="
                text-zinc-400
                mt-2">

                  {item.desc}

                </p>

              </div>
            );
          })}
        </section>

        {/* workflow */}

        <section className="mt-28">

          <h2 className="
          text-3xl
          font-bold
          text-center
          mb-10">

            Workflow

          </h2>

          <div className="
          grid
          md:grid-cols-4
          gap-4">

            {[
              "Upload Excel",
              "Read Sheet",
              "Generate PDFs",
              "Download ZIP"
            ].map((step, i) => (

              <div
                key={i}
                className="
                rounded-2xl
                border
                border-zinc-800
                bg-zinc-900
                p-6">

                <div className="
                text-blue-400
                text-2xl
                font-bold">

                  0{i + 1}

                </div>

                <div className="mt-4">
                  {step}
                </div>

              </div>

            ))}
          </div>

        </section>

      </div>
    </main>
  );
}