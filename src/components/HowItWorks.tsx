import React from "react";
import { FaSearch, FaRegImages, FaUserTie, FaBoxOpen, FaChevronRight } from "react-icons/fa";

const steps = [
  {
    label: "Find your product",
    icon: <FaSearch className="text-base sm:text-xl md:text-2xl" />,
  },
  {
    label: "QC Photos",
    icon: <FaRegImages className="text-base sm:text-xl md:text-2xl" />,
  },
  {
    label: "Choose Agent",
    icon: <FaUserTie className="text-base sm:text-xl md:text-2xl" />,
  },
  {
    label: "Receive",
    icon: <FaBoxOpen className="text-base sm:text-xl md:text-2xl" />,
  },
];

const HowItWorks = () => (
  <div className="w-full flex justify-center bg-gradient-to-r from-[#3b42fa] via-[#4656e9] to-[#2b338b]">
    <div className="w-full max-w-7xl px-1.5 sm:px-6 md:px-[180px] py-3">
      <div className="flex items-center justify-between w-full">
        {steps.map((step, i) => (
          <React.Fragment key={i}>
            {/* Step icon + label */}
            <div className="flex flex-col items-center min-w-0 flex-1 px-1 sm:px-2">
              <div
                className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-white/95 flex items-center justify-center text-[#3b42fa]
                  shadow-md border-2 border-[#e7eafd] mb-0.5
                  transition-all duration-200 hover:scale-110 hover:shadow-blue-300/40"
              >
                {step.icon}
              </div>
              <span className="text-white text-[10px] sm:text-xs md:text-sm font-semibold text-center tracking-tight drop-shadow-sm leading-none mt-1">
                {step.label}
              </span>
            </div>
            {/* Arrow except after last step */}
            {i < steps.length - 1 && (
              <div className="flex items-center min-w-0 flex-[0.4] sm:flex-1 px-0.5 sm:px-2">
                <div className="w-full h-[2px] bg-white/25 rounded-full relative flex items-center">
                  <FaChevronRight className="absolute -right-2 sm:-right-3 top-1/2 -translate-y-1/2 text-white/80 text-xs sm:text-base animate-pulse" />
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  </div>
);

export default HowItWorks;
