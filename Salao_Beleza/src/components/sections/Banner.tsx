import { Link } from "react-router-dom"
import { Button } from "../ui/button"

import salao from "../../assets/salao.jpg"

const Banner = () => {
    return (
        <div className="relative">
            <div
                className="h-[500px] bg-cover bg-center"
                style={{backgroundImage: `url(${salao})`}}
            />
            <div className="absolute inset-0 flex items-center z-20">
                <div className="container m-auto">
                    <div className="max-w-xl ml-15 text-[#412537]">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-4 tracking-tighter text-[#b70076]">
                            Descubra sua beleza natural
                        </h1>
                        <p className="text-lg md:text-xl opacity-90 mb-8 text-[#FFF]">
                            Experimente um salão com serviços de alta qualidade para aprimorar sua beleza natural.
                            Agende um horario hoje!
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link to="/agendamento">
                                <Button size="lg" className="w-full sm:w-auto bg-[#C85691] text-[#FFF] hover:bg-[#C85691]/90">
                                    Agendar
                                </Button>
                            </Link>
                            <Link to="/servicos">
                                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-[#FFF] hover:bg-[#f5d6e6] border-[#f5d6e6] text-[#412537]">
                                    Nossos Serviços
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
          
        </div>
    )
}

export default Banner