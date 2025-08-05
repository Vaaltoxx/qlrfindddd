import { fetchAgents, Agent } from "@/lib/agents"

export default async function SupportedAgents() {
  const agents = await fetchAgents()

  return (
    <section className="w-full py-12 px-4 md:px-16 lg:px-28 xl:px-[180px] bg-[#070B0F] flex flex-col items-center">
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-10 tracking-tight text-center">
        Supported Agents
      </h2>
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {agents.map((agent: Agent) => (
          <div
            key={agent.id}
            className="relative bg-[#171e29] border border-[#232832] shadow-2xl rounded-2xl flex flex-col items-center p-7 group transition-transform hover:-translate-y-2 overflow-hidden"
          >
            {/* SVG effet stylisé */}
            <svg
              className="absolute -top-8 -right-8 w-28 h-28 sm:w-36 sm:h-36 opacity-20 blur-sm pointer-events-none"
              viewBox="0 0 200 200"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill="#2176ff"
                d="M46.6,-60.7C62.7,-50.7,77.5,-37.4,80.6,-21.6C83.7,-5.8,75,12.5,63.1,27.7C51.3,42.8,36.4,55,19.1,62.6C1.9,70.2,-17.8,73.2,-33.8,65.3C-49.7,57.5,-61.8,38.8,-67.1,19.7C-72.4,0.6,-71,-18.9,-62.9,-32.1C-54.8,-45.3,-40,-52.2,-25.1,-62C-10.2,-71.7,4.6,-84.2,20.8,-84.5C37.1,-84.7,54.7,-72.7,46.6,-60.7Z"
                transform="translate(100 100)"
              />
            </svg>
            {agent.official && (
              <span className="absolute top-4 left-4 sm:top-5 sm:left-6 bg-[#2176ff] text-white text-xs font-bold px-2 py-1 sm:px-3 sm:py-1 rounded-full z-10 shadow">
                Recommended
              </span>
            )}
            <img
              src={agent.image}
              alt={agent.name}
              className="w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-xl bg-white p-2 mb-5 sm:mb-7 drop-shadow-xl transition group-hover:scale-105"
              style={{ boxShadow: "0 8px 40px #2176ff22" }}
              loading="lazy"
            />
            <div className="text-center w-full z-10">
              <div className="text-white text-lg sm:text-xl font-semibold mb-2 tracking-tight">{agent.name}</div>
              <div className="text-[#bfc3c8] text-sm sm:text-base mb-4 sm:mb-6">{agent.description}</div>
              <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
                <a
                  href={agent.visit_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-black border border-[#2b2c3a] text-white py-2 px-6 rounded-lg text-base font-semibold hover:bg-[#23293c] transition shadow group-hover:shadow-lg"
                >
                  Visit
                </a>
                <a
                  href={agent.register_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#3b42fa] hover:bg-[#6365fb] text-white py-2 px-7 rounded-lg text-base font-semibold transition shadow group-hover:shadow-lg"
                >
                  Register
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
