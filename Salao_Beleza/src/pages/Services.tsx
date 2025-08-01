import ServiceCard from "@/components/sections/ServiceCard"
import type { Service } from "@/data/services"
import { SERVICES } from "@/data/servicesComplete"

const Services = () => {
  return (
    <div className="flex flex-col min-h-screen bg-[#F3E7EE80]">
      <main className="flex-1">
        <div className="py-20">
          <div className="container m-auto text-center max-w-3xl">
            <h1 className="text-4xl font-serif font-bold mb-4">
              Nossos serviços:
            </h1>
            <p className="text-lg">
              Descubra nossa vasta gama de tratamentos de beleza, desenhados cuidadosamente pela nossa equipe para aprimorar sua beleza natural e prover uma experiência incrivel.
            </p>
          </div>
        </div>

        <section className="py-16 bg-[#F3E7EE80] mx-5">
          <div className="container m-auto ">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {SERVICES.map((service: Service) => (
                <ServiceCard key={service.id} {...service} />
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default Services