import { SERVICES, type Service } from "@/data/services"

import ServiceCard from "./ServiceCard"

const Services = () => {
    return (
        <section className="py-16 bg-[#F3E7EE80] px-5">
            <div className="container m-auto ">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-serif font-semibold mb-2">Nossos serviços</h2>
                    <p className="max-w-2xl mx-auto">
                        Descubra nossa variedade de serviços de beleza premium, criados para fazer você se sentir e parecer o seu melhor.
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {SERVICES.map((service: Service) => (
                        <ServiceCard key={service.id} {...service} />
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Services