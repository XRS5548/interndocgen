"use client";

import {
  Building2,
  Calendar,
  Briefcase,
  MapPin,
  User,
  Download,
} from "lucide-react";

export default function PreviewPage() {
  const data = {
    name: "Rohit Verma",
    position: "Web Developer Intern",
    duration: "3 Months",
    doj: "20 June 2026",
    location: "Jaipur",
    company: "SQROCK IT Solutions",
    hr: "Aman Sharma",
    offerId: "SQ001",
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-8">

      <div className="max-w-6xl mx-auto">

        {/* top */}

        <div className="
        flex
        items-center
        justify-between
        mb-8">

          <div>

            <h1 className="
            text-4xl
            font-bold">

              Letter Preview

            </h1>

            <p className="text-zinc-400 mt-2">
              Preview before generating PDF
            </p>

          </div>

          <button
            className="
            flex
            gap-2
            items-center
            bg-blue-600
            px-5
            py-3
            rounded-xl
            hover:bg-blue-500">

            <Download size={18} />
            Generate PDF

          </button>

        </div>


        {/* paper */}

        <div className="
        bg-white
        text-black
        rounded-3xl
        p-14
        shadow-2xl">

          {/* Header */}

          <div className="
          flex
          justify-between
          items-start
          mb-12">

            <div>

              <h1 className="
              text-3xl
              font-bold">

                SQROCK

              </h1>

              <p className="text-gray-500">
                IT Solutions
              </p>

            </div>

            <div className="text-right">

              <div className="
              text-sm
              text-gray-500">

                Offer ID

              </div>

              <div className="font-semibold">
                {data.offerId}
              </div>

            </div>

          </div>

          {/* title */}

          <h2 className="
          text-center
          text-2xl
          font-bold
          mb-10">

            INTERNSHIP OFFER LETTER

          </h2>


          <p className="leading-8">
            Dear{" "}
            <span className="font-bold">
              {data.name}
            </span>,
          </p>

          <p className="
          mt-6
          leading-8">

            We are pleased to offer you
            the role of{" "}

            <span className="font-bold">
              {data.position}
            </span>

            {" "}at{" "}

            <span className="font-bold">
              {data.company}
            </span>.

          </p>

          <p className="
          mt-5
          leading-8">

            Your internship duration
            will be{" "}

            <span className="font-bold">
              {data.duration}
            </span>

            . Your joining date is{" "}

            <span className="font-bold">
              {data.doj}
            </span>.

          </p>


          {/* details */}

          <div className="
          mt-12
          grid
          md:grid-cols-2
          gap-6">

            <div className="
            border
            rounded-2xl
            p-5">

              <div className="
              flex
              gap-3">

                <User />
                {data.name}

              </div>

            </div>

            <div className="
            border
            rounded-2xl
            p-5">

              <div className="
              flex
              gap-3">

                <Briefcase />

                {data.position}

              </div>

            </div>

            <div className="
            border
            rounded-2xl
            p-5">

              <div className="
              flex
              gap-3">

                <Calendar />

                {data.doj}

              </div>

            </div>

            <div className="
            border
            rounded-2xl
            p-5">

              <div className="
              flex
              gap-3">

                <MapPin />

                {data.location}

              </div>

            </div>

          </div>


          {/* footer */}

          <div className="
          mt-20
          flex
          justify-between">

            <div>

              <p className="text-gray-500">
                HR Manager
              </p>

              <div className="
              mt-8
              font-semibold">

                {data.hr}

              </div>

            </div>

            <div className="text-right">

              <Building2 />

              <div className="font-bold">
                SQROCK
              </div>

            </div>

          </div>

        </div>

      </div>

    </main>
  );
}